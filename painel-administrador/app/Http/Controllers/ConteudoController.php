<?php

namespace App\Http\Controllers;

use App\Models\Atividade;
use App\Models\CategoriaConteudo;
use App\Models\Conteudo;
use App\Models\TipoConteudo;
use App\Support\ConteudosExemplo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class ConteudoController extends Controller
{
    // ---------- LISTA: todos os conteúdos (só para visualizar) ----------

    public function index()
    {
        $categorias = CategoriaConteudo::orderBy('nomeTipoCategoria')->get();

        // Se a tabela de conteúdos ainda não existe, a tela abre vazia em vez de dar erro
        $conteudos = Schema::hasTable((new Conteudo)->getTable())
            ? Conteudo::with(['categoria', 'formato', 'admin', 'profissional'])
                ->orderByDesc('dataCriacao')
                ->get()
            : collect();

        // Enquanto não houver conteúdos de verdade, mostra um de exemplo por categoria (só para visualizar)
        if ($conteudos->isEmpty()) {
            $categorias = ConteudosExemplo::categorias($categorias);
            $conteudos = ConteudosExemplo::gerar($categorias);
        }

        // "Em revisão" não existe para o admin: esses conteúdos são tratados na tela de aprovação
        $conteudos = $conteudos->reject(fn ($c) => $c->grupoStatus() === 'revisao')->values();

        return view('conteudos.index', compact('conteudos', 'categorias'));
    }

    // ---------- APROVAÇÃO: o administrador revisa os conteúdos enviados pelos profissionais ----------

    public function aprovacao()
    {
        // Só conteúdos de profissionais; rascunho ainda não foi enviado, então não aparece
        $conteudos = Conteudo::with(['profissional', 'categoria', 'formato'])
            ->whereNotNull('codProfissionalSaude')
            ->whereIn('statusConteudo', ['em_revisao', 'publicado', 'recusado'])
            ->orderByRaw("CASE statusConteudo WHEN 'em_revisao' THEN 0 WHEN 'recusado' THEN 1 ELSE 2 END")
            ->orderByDesc('dataCriacao')
            ->get();

        $formatar = fn ($data, $formato = 'd/m/Y H:i') => $data?->format($formato);

        $lista = $conteudos->map(function (Conteudo $c) use ($formatar) {
            $p = $c->profissional;
            $capa = $c->capaConteudo ? route('arquivos.mostrar', ['caminho' => $c->capaConteudo]) : null;
            $periodo = null;
            if ($c->periodoInicioConteudo || $c->periodoFimConteudo) {
                $periodo = trim(($formatar($c->periodoInicioConteudo, 'd/m/Y') ?? '') . ' a ' . ($formatar($c->periodoFimConteudo, 'd/m/Y') ?? ''), ' a');
            }

            return [
                'id' => $c->codConteudo,
                'codigo' => $c->codigo(),
                'status' => $c->grupoStatus(),
                'titulo' => $c->tituloConteudo,
                'objetivo' => $c->objetivoConteudo,
                'texto' => $c->textoSemFontes(),
                'fontes' => $c->fontesTexto(),
                'capa' => $capa,
                'categoria' => $c->categoria?->nomeTipoCategoria,
                'formato' => $c->formato?->descricaoTipoConteudo,
                'leitura' => $c->tempoLeituraMinutos,
                'publicoAlvo' => $c->publicoAlvoConteudo,
                'periodo' => $periodo,
                'dataPlanejada' => $formatar($c->dataPlanejadaConteudo, 'd/m/Y'),
                'tags' => array_values(array_filter(array_map('trim', explode(',', (string) $c->tagsConteudo)))),
                'mensagem' => $c->mensagemPrincipalConteudo,
                'chamada' => $c->chamadaAcaoConteudo,
                'fundo' => $c->fundoConteudo,
                'motivoRecusa' => $c->motivoRecusaConteudo,
                'enviadoEm' => $formatar($c->dataCriacao),
                'atualizadoEm' => $formatar($c->dataAtualizacao),
                'revisadoEm' => $formatar($c->dataRevisaoConteudo),
                'publicadoEm' => $formatar($c->dataPublicacao),
                'visualizacoes' => $c->visualizacoesConteudo,
                'curtidas' => $c->curtidasConteudo,
                'inscritas' => $c->inscritasConteudo,
                'profissional' => [
                    'nome' => $p?->nomeProfissionalSaude ?? 'Profissional removido',
                    'email' => $p?->emailProfissionalSaude,
                    'categoria' => $p?->categoriaProfissional,
                    'especialidade' => $p?->especialidadeProfissionalSaude,
                    'conselho' => $p?->conselho,
                    'registro' => $p?->registro,
                    'foto' => \App\Models\Profissional::urlArquivo($p?->fotoPerfilProfissional),
                ],
            ];
        })->values();

        return view('conteudos.aprovacao', compact('lista'));
    }

    // ---------- APROVAÇÃO: grava a decisão (aprovar publica; recusar exige o motivo) ----------

    public function decidir(Request $request, int $conteudo)
    {
        $request->validate([
            'decisao' => 'required|in:aprovar,recusar',
            'motivo' => 'required_if:decisao,recusar|nullable|string|min:10|max:1000',
        ], [
            'decisao.required' => 'Escolha uma decisão.',
            'motivo.required_if' => 'Escreva o motivo da recusa.',
            'motivo.min' => 'O motivo precisa ter pelo menos 10 letras.',
            'motivo.max' => 'O motivo deve ter no máximo :max caracteres.',
        ]);

        $item = Conteudo::whereNotNull('codProfissionalSaude')->findOrFail($conteudo);
        $grupo = $item->grupoStatus();

        if ($request->decisao === 'aprovar') {
            if ($grupo === 'publicado') {
                return redirect()->route('conteudos.aprovacao')->with('erro', 'Este conteúdo já está publicado.');
            }

            $item->statusConteudo = 'publicado';
            $item->motivoRecusaConteudo = null;
            $item->dataPublicacao = now();
        } else {
            if ($grupo === 'recusado') {
                return redirect()->route('conteudos.aprovacao')->with('erro', 'Este conteúdo já foi recusado.');
            }

            $item->statusConteudo = 'recusado';
            $item->motivoRecusaConteudo = trim($request->motivo);
            $item->dataPublicacao = null;
        }

        $item->dataRevisaoConteudo = now();
        $item->save();

        Atividade::registrar(
            $request->decisao === 'aprovar' ? 'Aprovou conteúdo' : 'Recusou conteúdo',
            $item->tituloConteudo
        );

        return redirect()->route('conteudos.aprovacao')
            ->with('sucesso', $request->decisao === 'aprovar' ? 'Conteúdo aprovado e publicado.' : 'Conteúdo recusado.');
    }

    // ---------- FORMULÁRIO ----------

    public function create()
    {
        $categorias = CategoriaConteudo::orderBy('nomeTipoCategoria')->get();
        // Se a tabela de formatos estiver vazia, cria os padrões (sem formato não dá para publicar)
        if (!TipoConteudo::exists()) {
            foreach (['Artigo', 'Vídeo curto', 'Vídeo animado', 'Infográfico', 'Cartilha', 'Card comparativo'] as $nome) {
                TipoConteudo::create(['descricaoTipoConteudo' => $nome]);
            }
        }

        $formatos = TipoConteudo::orderBy('codTipoConteudo')->get();

        $conteudo = null;

        return view('conteudos.criar', compact('categorias', 'formatos', 'conteudo'));
    }


    // Só conteúdos criados pelo admin podem ser editados aqui (os dos profissionais passam pela aprovação)
    public function edit(int $conteudo)
    {
        $conteudo = Conteudo::whereNull('codProfissionalSaude')->findOrFail($conteudo);

        $categorias = CategoriaConteudo::orderBy('nomeTipoCategoria')->get();
        $formatos = TipoConteudo::orderBy('codTipoConteudo')->get();

        return view('conteudos.criar', compact('categorias', 'formatos', 'conteudo'));
    }


    public function update(Request $request, int $conteudo)
    {
        $item = Conteudo::whereNull('codProfissionalSaude')->findOrFail($conteudo);

        $publicar = $request->acao === 'publicar';
        $removerCapa = $request->boolean('remover_capa');
        $mantemCapa = $item->capaConteudo && !$removerCapa;

        $request->validate([
            'acao' => 'required|in:rascunho,publicar',
            'titulo' => 'required|string|max:150',
            'categoria' => 'required|exists:tbtipocategoria,codTipoCategoria',
            'formato' => 'required|exists:tbtipoconteudo,codTipoConteudo',
            'texto' => 'required|string|max:8000',
            'fontes' => 'required|string|max:300',
            'capa' => [Rule::requiredIf($publicar && !$mantemCapa), 'nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ], [
            'titulo.required' => 'Informe o título do conteúdo.',
            'titulo.max' => 'O título deve ter no máximo :max caracteres.',
            'categoria.required' => 'Selecione a categoria.',
            'categoria.exists' => 'Categoria inválida. Escolha uma das opções.',
            'formato.required' => 'Selecione o formato do conteúdo.',
            'formato.exists' => 'Formato inválido. Escolha uma das opções.',
            'texto.required' => 'Escreva o texto do conteúdo.',
            'texto.max' => 'O texto deve ter no máximo :max caracteres.',
            'fontes.required' => 'Cite ao menos uma fonte ou referência.',
            'fontes.max' => 'As fontes devem ter no máximo :max caracteres.',
            'capa.required' => 'Envie uma capa para publicar o conteúdo.',
            'capa.image' => 'A capa precisa ser uma imagem.',
            'capa.mimes' => 'A capa deve ser PNG, JPG ou WEBP.',
            'capa.max' => 'A capa deve ter no máximo 5 MB.',
        ]);

        $capaAntiga = $item->capaConteudo;
        $capaNova = $request->hasFile('capa')
            ? $request->file('capa')->store('capas-conteudos', 'public')
            : null;

        try {
            $jaPublicado = $item->grupoStatus() === 'publicado';

            $item->tituloConteudo = trim($request->titulo);
            $item->codTipoCategoria = $request->categoria;
            $item->codTipoConteudo = $request->formato;
            $item->corpoConteudo = trim($request->texto);
            $item->fontesConteudo = trim($request->fontes);
            $item->tempoLeituraMinutos = Conteudo::calcularTempoLeitura($request->texto);

            if ($capaNova) {
                $item->capaConteudo = $capaNova;
            } elseif ($removerCapa) {
                $item->capaConteudo = null;
            }

            if ($publicar) {
                $item->statusConteudo = 'publicado';
                // Se já estava publicado, mantém a data original de publicação
                $item->dataPublicacao = $jaPublicado && $item->dataPublicacao ? $item->dataPublicacao : now();
            } else {
                $item->statusConteudo = 'rascunho';
                $item->dataPublicacao = null;
            }

            $item->save();

            Atividade::registrar('Editou conteúdo', $item->tituloConteudo);
        } catch (\Throwable $erro) {
            if ($capaNova) {
                Storage::disk('public')->delete($capaNova);
            }

            throw $erro;
        }

        // A capa antiga só é apagada depois que o conteúdo foi salvo
        if ($capaAntiga && $capaAntiga !== $item->capaConteudo) {
            Storage::disk('public')->delete($capaAntiga);
        }

        return redirect()->route('conteudos.index')
            ->with('sucesso', $publicar ? 'Conteúdo atualizado e publicado!' : 'Conteúdo salvo como rascunho!');
    }

    // ---------- SALVAR (rascunho ou publicar) ----------

    public function store(Request $request)
    {
        $publicar = $request->acao === 'publicar';

        $request->validate([
            'acao' => 'required|in:rascunho,publicar',
            'titulo' => 'required|string|max:150',
            'categoria' => 'required|exists:tbtipocategoria,codTipoCategoria',
            'formato' => 'required|exists:tbtipoconteudo,codTipoConteudo',
            'texto' => 'required|string|max:8000',
            'fontes' => 'required|string|max:300',
            'objetivo' => 'nullable|string|max:250',
            'publico_alvo' => 'nullable|string|max:255',
            'mensagem_principal' => 'nullable|string|max:80',
            'chamada_acao' => 'nullable|string|max:60',
            'tags' => 'nullable|string|max:255',
            'periodo_inicio' => 'nullable|date',
            'periodo_fim' => 'nullable|date|after_or_equal:periodo_inicio',
            'data_planejada' => 'nullable|date',
            // A capa só é obrigatória na hora de publicar
            'capa' => [Rule::requiredIf($publicar), 'nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ], [
            'titulo.required' => 'Informe o título do conteúdo.',
            'titulo.max' => 'O título deve ter no máximo :max caracteres.',
            'categoria.required' => 'Selecione a categoria.',
            'categoria.exists' => 'Categoria inválida. Escolha uma das opções.',
            'formato.required' => 'Selecione o formato do conteúdo.',
            'formato.exists' => 'Formato inválido. Escolha uma das opções.',
            'texto.required' => 'Escreva o texto do conteúdo.',
            'texto.max' => 'O texto deve ter no máximo :max caracteres.',
            'fontes.required' => 'Cite ao menos uma fonte ou referência.',
            'fontes.max' => 'As fontes devem ter no máximo :max caracteres.',
            'objetivo.max' => 'O objetivo deve ter no máximo :max caracteres.',
            'mensagem_principal.max' => 'A mensagem principal deve ter no máximo :max caracteres.',
            'chamada_acao.max' => 'A chamada para ação deve ter no máximo :max caracteres.',
            'periodo_fim.after_or_equal' => 'O fim do período não pode ser antes do início.',
            'capa.required' => 'Envie uma capa para publicar o conteúdo.',
            'capa.image' => 'A capa precisa ser uma imagem.',
            'capa.mimes' => 'A capa deve ser PNG, JPG ou WEBP.',
            'capa.max' => 'A capa deve ter no máximo 5 MB.',
        ]);

        // Guarda a imagem da capa (se veio uma)
        $caminhoCapa = null;
        if ($request->hasFile('capa')) {
            $caminhoCapa = $request->file('capa')->store('capas-conteudos', 'public');
        }

        try {
            // A data de criação (dataCriacao) e a de atualização o próprio model preenche.
            $opcional = fn ($valor) => filled($valor) ? trim($valor) : null;

            Conteudo::create([
                'codAdmin' => session('id'),
                'codTipoCategoria' => $request->categoria,
                'codTipoConteudo' => $request->formato,
                'tituloConteudo' => trim($request->titulo),
                'objetivoConteudo' => $opcional($request->objetivo),
                'corpoConteudo' => trim($request->texto),
                'fontesConteudo' => trim($request->fontes),
                'publicoAlvoConteudo' => $opcional($request->publico_alvo),
                'mensagemPrincipalConteudo' => $opcional($request->mensagem_principal),
                'chamadaAcaoConteudo' => $opcional($request->chamada_acao),
                'tagsConteudo' => $this->normalizarTags($request->tags),
                'periodoInicioConteudo' => $request->periodo_inicio ?: null,
                'periodoFimConteudo' => $request->periodo_fim ?: null,
                'dataPlanejadaConteudo' => $request->data_planejada ?: null,
                'capaConteudo' => $caminhoCapa,
                'tempoLeituraMinutos' => Conteudo::calcularTempoLeitura($request->texto),
                'statusConteudo' => $publicar ? 'publicado' : 'rascunho',
                'dataPublicacao' => $publicar ? now() : null,
            ]);

            Atividade::registrar(
                $publicar ? 'Publicou conteúdo' : 'Salvou rascunho de conteúdo',
                trim($request->titulo)
            );
        } catch (\Throwable $erro) {
            // Se o banco falhou, não deixa a imagem solta no disco
            if ($caminhoCapa) {
                Storage::disk('public')->delete($caminhoCapa);
            }

            throw $erro;
        }

        return redirect()->route('conteudos.index')
            ->with('sucesso', $publicar ? 'Conteúdo publicado com sucesso!' : 'Conteúdo salvo como rascunho!');
    }

    // "ISTs,  prevenção, ISTs" vira "ISTs, prevenção" (sem repetidas e sem vazias)
    private function normalizarTags(?string $tags): ?string
    {
        $lista = [];
        foreach (explode(',', (string) $tags) as $tag) {
            $tag = trim($tag);
            if ($tag !== '' && !in_array(mb_strtolower($tag), array_map('mb_strtolower', $lista), true)) {
                $lista[] = $tag;
            }
        }

        return $lista ? mb_substr(implode(', ', $lista), 0, 255) : null;
    }

    // ---------- EXCLUIR (apaga do banco e a capa do disco) ----------

    public function destroy(int $conteudo)
    {
        $item = Conteudo::findOrFail($conteudo);
        $titulo = $item->tituloConteudo;
        $capa = $item->capaConteudo;

        $item->delete();

        if ($capa) {
            Storage::disk('public')->delete($capa);
        }

        Atividade::registrar('Excluiu conteúdo', $titulo);

        return redirect()->route('conteudos.index')->with('sucesso', 'Conteúdo excluído com sucesso!');
    }
}
