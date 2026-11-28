<?php

namespace App\Http\Controllers;

use App\Models\Atividade;
use App\Models\CategoriaConteudo;
use App\Models\Destaque;
use App\Models\MaterialDestaque;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;

class DestaqueController extends Controller
{
    // ---------- LISTA ----------

    public function index()
    {
        // Se a tabela ainda não existe, a tela abre vazia em vez de dar erro
        $destaques = Schema::hasTable((new Destaque)->getTable())
            ? Destaque::with('categoria')->orderByDesc('dataPublicacao')->orderByDesc('codDestaque')->get()
            : collect();

        return view('destaques.index', compact('destaques'));
    }

    // ---------- FORMULÁRIO: criar ----------

    public function create()
    {
        $categorias = CategoriaConteudo::orderBy('nomeTipoCategoria')->get();

        return view('destaques.criar', [
            'categorias' => $categorias,
            'destaque' => null,
            'config' => [
                'modo' => 'criar',
                'url' => route('destaques.store'),
                'lista' => route('destaques.index'),
            ],
        ]);
    }

    // ---------- FORMULÁRIO: editar ----------

    public function edit(int $destaque)
    {
        $item = Destaque::with('materiais')->findOrFail($destaque);
        $categorias = CategoriaConteudo::orderBy('nomeTipoCategoria')->get();

        return view('destaques.criar', [
            'categorias' => $categorias,
            'destaque' => $item,
            'config' => [
                'modo' => 'editar',
                'url' => route('destaques.update', $item->codDestaque),
                'lista' => route('destaques.index'),
                'dados' => [
                    'titulo' => $item->tituloDestaque,
                    'objetivo' => $item->objetivoDestaque,
                    'publico' => $item->publicoAlvoDestaque,
                    'faixa' => $item->faixaEtariaDestaque,
                    'categoria' => (string) $item->codTipoCategoria,
                    'duracao' => (string) $item->duracaoDias,
                    'mensagem' => $item->mensagemPrincipalDestaque,
                    'texto' => $item->textoDestaque,
                    'cta' => $item->chamadaAcaoDestaque,
                    'fontes' => $item->fontesDestaque,
                ],
                'tags' => $item->tags(),
                'peca' => [
                    'nome' => basename($item->pecaPrincipalDestaque),
                    'tamanho' => Storage::disk('public')->exists($item->pecaPrincipalDestaque)
                        ? Storage::disk('public')->size($item->pecaPrincipalDestaque) : 0,
                    'url' => $item->urlPeca(),
                ],
                'complementares' => $item->materiais->map(fn ($m) => [
                    'id' => $m->codMaterialDestaque,
                    'nome' => $m->nomeMaterialDestaque,
                    'tamanho' => $m->tamanhoMaterialDestaque,
                ])->values(),
            ],
        ]);
    }

    // ---------- SALVAR (publicar) ----------

    public function store(Request $request)
    {
        $dados = $this->validar($request, true);

        $caminhoPeca = $request->file('peca')->store('destaques/pecas', 'public');
        $novosArquivos = [$caminhoPeca];

        try {
            $destaque = DB::transaction(function () use ($request, $dados, $caminhoPeca, &$novosArquivos) {
                $dias = (int) $dados['duracao'];
                $inicio = now()->startOfDay();

                $destaque = Destaque::create($this->camposDoBanco($dados) + [
                    'codAdmin' => session('id'),
                    'duracaoDias' => $dias,
                    'dataInicioDestaque' => $inicio->toDateString(),
                    'dataFimDestaque' => $inicio->copy()->addDays($dias - 1)->toDateString(),
                    'pecaPrincipalDestaque' => $caminhoPeca,
                    'statusDestaque' => 'publicado',
                    'dataPublicacao' => now(),
                ]);

                $this->guardarMateriais($request, $destaque, $novosArquivos);

                return $destaque;
            });
        } catch (\Throwable $erro) {
            // Se o banco falhou, não deixa os arquivos soltos no disco
            Storage::disk('public')->delete($novosArquivos);
            throw $erro;
        }

        Atividade::registrar('Publicou destaque sazonal', $destaque->tituloDestaque);

        return $this->resposta($request, 'Destaque publicado com sucesso!');
    }

    // ---------- SALVAR (editar) ----------

    public function update(Request $request, int $destaque)
    {
        $item = Destaque::with('materiais')->findOrFail($destaque);
        $dados = $this->validar($request, false);

        $novosArquivos = [];
        $apagarDepois = [];

        try {
            DB::transaction(function () use ($request, $dados, $item, &$novosArquivos, &$apagarDepois) {
                $dias = (int) $dados['duracao'];

                $campos = $this->camposDoBanco($dados) + [
                    'duracaoDias' => $dias,
                    // O início continua o mesmo; só o fim acompanha a nova duração
                    'dataFimDestaque' => $item->dataInicioDestaque->copy()->addDays($dias - 1)->toDateString(),
                ];

                if ($request->hasFile('peca')) {
                    $novaPeca = $request->file('peca')->store('destaques/pecas', 'public');
                    $novosArquivos[] = $novaPeca;
                    $apagarDepois[] = $item->pecaPrincipalDestaque;
                    $campos['pecaPrincipalDestaque'] = $novaPeca;
                }

                $item->update($campos);

                // Materiais que a pessoa removeu
                $remover = array_map('intval', (array) $request->input('remover_comp', []));
                foreach ($item->materiais->whereIn('codMaterialDestaque', $remover) as $material) {
                    $apagarDepois[] = $material->caminhoMaterialDestaque;
                    $material->delete();
                }

                $this->guardarMateriais($request, $item, $novosArquivos);
            });
        } catch (\Throwable $erro) {
            Storage::disk('public')->delete($novosArquivos);
            throw $erro;
        }

        // Só apaga os arquivos antigos depois que o banco foi atualizado
        Storage::disk('public')->delete(array_filter($apagarDepois));

        Atividade::registrar('Editou destaque sazonal', $item->tituloDestaque);

        return $this->resposta($request, 'Destaque atualizado com sucesso!');
    }

    // ---------- Apoio ----------

    private function validar(Request $request, bool $criando): array
    {
        $dados = $request->validate([
            'titulo' => 'required|string|max:80',
            'objetivo' => 'required|string|max:250',
            'publico' => 'required|string|max:60',
            'faixa' => 'required|string|max:40',
            'categoria' => 'required|exists:tbtipocategoria,codTipoCategoria',
            'duracao' => 'required|integer|in:7,15,30,90',
            'mensagem' => 'required|string|max:80',
            'texto' => 'required|string|max:250',
            'cta' => 'required|string|max:30',
            'fontes' => 'required|string|max:300',
            'tags' => 'nullable|string|max:1000',
            'peca' => [$criando ? 'required' : 'nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'complementares' => 'nullable|array|max:10',
            'complementares.*' => 'file|mimes:jpg,jpeg,png,webp,pdf,mp3,wav,ogg,mp4|max:10240',
            'remover_comp' => 'nullable|array',
        ], [
            'titulo.required' => 'Informe o título do destaque.',
            'objetivo.required' => 'Descreva o objetivo.',
            'publico.required' => 'Selecione o público.',
            'faixa.required' => 'Selecione a faixa etária.',
            'categoria.required' => 'Selecione a categoria.',
            'categoria.exists' => 'Categoria inválida. Escolha uma das opções.',
            'duracao.required' => 'Selecione a duração.',
            'duracao.in' => 'Duração inválida. Escolha uma das opções.',
            'mensagem.required' => 'Escreva a mensagem principal.',
            'texto.required' => 'Escreva o texto de apresentação.',
            'cta.required' => 'Informe a chamada para ação.',
            'fontes.required' => 'Cite ao menos uma fonte.',
            'peca.required' => 'Envie a peça principal para continuar.',
            'peca.image' => 'A peça principal precisa ser uma imagem.',
            'peca.mimes' => 'A peça principal deve ser PNG, JPG ou WEBP.',
            'peca.max' => 'A peça principal deve ter no máximo 5 MB.',
            'complementares.max' => 'Envie no máximo 10 materiais complementares.',
            'complementares.*.mimes' => 'Material complementar inválido. Use imagem, PDF, áudio ou vídeo.',
            'complementares.*.max' => 'Cada material complementar deve ter no máximo 10 MB.',
        ]);

        // Tags: vêm como JSON, no máximo 8, sem repetir
        $tags = json_decode((string) ($dados['tags'] ?? ''), true);
        $limpas = [];
        foreach ((array) $tags as $tag) {
            $tag = mb_substr(ltrim(trim((string) $tag), '#'), 0, 30);
            if ($tag !== '' && !in_array(mb_strtolower($tag), array_map('mb_strtolower', $limpas), true)) {
                $limpas[] = $tag;
            }
        }
        $dados['tags'] = array_slice($limpas, 0, 8);

        return $dados;
    }

    // Nomes do formulário => colunas da tabela
    private function camposDoBanco(array $dados): array
    {
        return [
            'tituloDestaque' => trim($dados['titulo']),
            'objetivoDestaque' => trim($dados['objetivo']),
            'publicoAlvoDestaque' => $dados['publico'],
            'faixaEtariaDestaque' => $dados['faixa'],
            'codTipoCategoria' => $dados['categoria'],
            'mensagemPrincipalDestaque' => trim($dados['mensagem']),
            'textoDestaque' => trim($dados['texto']),
            'chamadaAcaoDestaque' => trim($dados['cta']),
            'fontesDestaque' => trim($dados['fontes']),
            'tagsDestaque' => json_encode($dados['tags'], JSON_UNESCAPED_UNICODE),
        ];
    }

    private function guardarMateriais(Request $request, Destaque $destaque, array &$novosArquivos): void
    {
        foreach ((array) $request->file('complementares', []) as $arquivo) {
            $caminho = $arquivo->store('destaques/materiais', 'public');
            $novosArquivos[] = $caminho;

            MaterialDestaque::create([
                'codDestaque' => $destaque->codDestaque,
                'caminhoMaterialDestaque' => $caminho,
                'nomeMaterialDestaque' => mb_substr($arquivo->getClientOriginalName(), 0, 255),
                'tamanhoMaterialDestaque' => $arquivo->getSize(),
            ]);
        }
    }

    // A tela envia por fetch (JSON); sem JavaScript, faz o redirecionamento normal
    private function resposta(Request $request, string $mensagem)
    {
        session()->flash('sucesso', $mensagem);

        return $request->expectsJson()
            ? response()->json(['redirect' => route('destaques.index')])
            : redirect()->route('destaques.index');
    }
}
