<?php

namespace App\Http\Controllers;

use App\Models\Atividade;
use App\Models\Conteudo;
use App\Models\Denuncia;
use App\Models\DenunciaAcao;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class DenunciaController extends Controller
{
    // ---------- TELAS ----------

    // Denúncias de conteúdo (publicações, perfis e conteúdos do catálogo)
    public function index()
    {
        return $this->fila('conteudo');
    }

    // Denúncias de mensagens do fórum
    public function mensagens()
    {
        return $this->fila('mensagem');
    }

    private function fila(string $tipo)
    {
        $consulta = $tipo === 'mensagem' ? Denuncia::deMensagens() : Denuncia::deConteudos();

        $denuncias = $consulta->with(['usuaria', 'acoes.admin'])
            ->orderByDesc('dataDenuncia')
            ->get();

        $conteudos = $this->conteudosDe($denuncias);
        $itens = $denuncias->map(fn (Denuncia $d) => $this->paraTela($d, $conteudos[$d->codAlvo] ?? null));

        return view('denuncias.fila', [
            'tipo' => $tipo,
            'itens' => $itens,
            'contagens' => $this->contagens($tipo),
            'abertasDoOutro' => $this->contagens($tipo === 'mensagem' ? 'conteudo' : 'mensagem')['abertas'],
        ]);
    }

    // ---------- DECISÃO ----------

    /**
     * Uma rota só para todas as decisões:
     *   aceitar  → mensagem: remove da comunidade na hora | conteúdo: abre a análise ("Em análise")
     *   recusar  → arquiva a denúncia (nada é removido)
     *   remover  → (conteúdo em análise) tira o conteúdo do ar
     *   manter   → (conteúdo em análise) conteúdo continua no ar, denúncia arquivada
     */
    public function decidir(Request $request, string $id)
    {
        $request->validate([
            'acao' => 'required|in:aceitar,recusar,remover,manter',
            'justificativa' => 'required_if:acao,recusar,remover,manter|nullable|string|min:5|max:1000',
        ], [
            'acao.required' => 'Escolha uma decisão.',
            'acao.in' => 'A decisão informada é inválida.',
            'justificativa.required_if' => 'Informe a justificativa antes de confirmar.',
            'justificativa.min' => 'A justificativa precisa ter pelo menos :min caracteres.',
            'justificativa.max' => 'A justificativa pode ter no máximo :max caracteres.',
        ]);

        $acao = $request->acao;
        $justificativa = trim((string) $request->justificativa);
        $denuncia = Denuncia::findOrFail($id);
        $mensagem = $denuncia->ehMensagem();
        $status = $denuncia->statusDenuncia;

        // Só decisões que fazem sentido para o momento em que a denúncia está
        $permitida = match ($acao) {
            'aceitar', 'recusar' => $status === 'Pendente',
            'remover', 'manter' => !$mensagem && $status === 'Em análise',
        };

        if (!$permitida) {
            return response()->json([
                'message' => $denuncia->estaAberta()
                    ? 'Esta decisão não está disponível para a denúncia neste momento.'
                    : 'Esta denúncia já foi decidida.',
                'html' => $this->cartao($denuncia),
            ], 422);
        }

        $removidoFora = false;

        DB::transaction(function () use ($acao, $mensagem, $justificativa, $denuncia, &$removidoFora) {
            [$novoStatus, $registro] = match (true) {
                $acao === 'aceitar' && $mensagem => ['Resolvida', 'Mensagem removida'],
                $acao === 'aceitar' => ['Em análise', 'Denúncia aceita'],
                $acao === 'recusar' => ['Arquivada', 'Denúncia recusada'],
                $acao === 'remover' => ['Resolvida', 'Conteúdo removido'],
                default => ['Arquivada', 'Conteúdo mantido'],
            };

            // Remover o alvo vem antes de gravar: se falhar, nada fica pela metade
            if (($acao === 'aceitar' && $mensagem) || $acao === 'remover') {
                $removidoFora = $denuncia->removerAlvo($justificativa);
            }

            $denuncia->statusDenuncia = $novoStatus;
            if (in_array($novoStatus, Denuncia::ENCERRADAS, true)) {
                $denuncia->dataDecisaoDenuncia = now();
            }
            $denuncia->save();

            DenunciaAcao::create([
                'idDenuncia' => $denuncia->codDenuncia,
                'idAdmin' => session('id'),
                'acaoTomada' => $registro,
                'justificativa' => $justificativa !== '' ? $justificativa : null,
            ]);

            Atividade::registrar($registro, 'Denúncia ' . $denuncia->codigo() . ' · ' . $denuncia->motivoLegivel());
        });

        $denuncia->refresh();

        $aviso = match (true) {
            $acao === 'aceitar' && $mensagem => 'Denúncia aceita. A mensagem foi removida da comunidade.',
            $acao === 'aceitar' => 'Denúncia aceita. Analise o conteúdo e decida se ele será removido.',
            $acao === 'recusar' => 'Denúncia recusada. Nada foi removido.',
            $acao === 'remover' => 'Conteúdo removido da comunidade.',
            default => 'Conteúdo mantido. Denúncia arquivada.',
        };

        return response()->json([
            'message' => $aviso,
            'status' => $denuncia->statusDenuncia,
            'abrirAnalise' => $acao === 'aceitar' && !$mensagem,
            'html' => $this->cartao($denuncia),
            'contagens' => $this->contagens($mensagem ? 'mensagem' : 'conteudo'),
        ]);
    }

    // ---------- APOIO ----------

    // Números dos cartões do topo e das abas
    private function contagens(string $tipo): array
    {
        $base = fn () => $tipo === 'mensagem' ? Denuncia::deMensagens() : Denuncia::deConteudos();

        return [
            'total' => $base()->count(),
            'abertas' => $base()->pendentes()->count(),
            'pendentes' => $base()->where('statusDenuncia', 'Pendente')->count(),
            'analise' => $base()->where('statusDenuncia', 'Em análise')->count(),
            'resolvidas' => $base()->where('statusDenuncia', 'Resolvida')->count(),
            'arquivadas' => $base()->where('statusDenuncia', 'Arquivada')->count(),
        ];
    }

    // Conteúdos do catálogo citados pelas denúncias, buscados de uma vez só
    private function conteudosDe(Collection $denuncias): Collection
    {
        $ids = $denuncias->filter(fn (Denuncia $d) => $d->ehConteudoDoCatalogo())->pluck('codAlvo')->unique()->values();

        if ($ids->isEmpty() || !Schema::hasTable('tbconteudo')) {
            return collect();
        }

        return Conteudo::with(['profissional', 'categoria', 'formato'])
            ->whereIn('codConteudo', $ids)
            ->get()
            ->keyBy('codConteudo');
    }

    // HTML de um cartão (usado para atualizar a tela depois de uma decisão)
    private function cartao(Denuncia $denuncia): string
    {
        $denuncia->load(['usuaria', 'acoes.admin']);

        return view('denuncias._cartao', [
            'd' => $this->paraTela($denuncia, $denuncia->conteudoAlvo()),
        ])->render();
    }

    /**
     * Junta tudo o que o cartão precisa em um array simples.
     */
    private function paraTela(Denuncia $d, ?Conteudo $conteudo): array
    {
        $mensagem = $d->ehMensagem();
        $ultima = $d->acoes->last();

        // Cópia guardada na denúncia (denúncias antigas) serve de reserva; o texto vivo vem do banco do app
        $texto = $d->textoAlvoDenuncia;
        $titulo = $d->tituloAlvoDenuncia;
        $autor = $d->autorAlvoDenuncia;
        $extra = [];
        $externo = $conteudo || $d->ehConteudoDoCatalogo() ? null : $d->alvoExterno();

        if ($conteudo) {
            $titulo = $conteudo->tituloConteudo;
            $autor = $conteudo->nomeAutor();
            $texto = $conteudo->textoSemFontes();
            $extra = [
                'categoria' => $conteudo->categoria?->nomeTipoCategoria,
                'formato' => $conteudo->formato?->descricaoTipoConteudo,
                'objetivo' => $conteudo->objetivoConteudo,
                'fontes' => $conteudo->fontesTexto(),
                'capa' => $conteudo->capaConteudo ? route('arquivos.mostrar', ['caminho' => $conteudo->capaConteudo]) : null,
                'statusConteudo' => $conteudo->grupoStatus(),
                'codigoConteudo' => $conteudo->codigo(),
            ];
        } elseif ($externo) {
            $titulo = $externo['titulo'];
            $autor = $externo['autor'] ?: $autor;
            $texto = $externo['texto'] ?: $texto;
        } elseif ($d->ehConteudoDoCatalogo()) {
            // Apagado do banco: vale a cópia guardada na denúncia
            $titulo = $titulo ?: 'Conteúdo indisponível';
            $texto = $texto ?: 'Este conteúdo não existe mais no catálogo.';
        }

        $texto = trim((string) $texto);

        return [
            'id' => $d->codDenuncia,
            'codigo' => $d->codigo(),
            'url' => route('denuncias.decidir', $d->codDenuncia),
            'mensagem' => $mensagem,
            'tipoAlvo' => $d->tipoLegivel(),
            'status' => $d->statusDenuncia,
            'filtro' => match ($d->statusDenuncia) {
                'Pendente' => 'pendente',
                'Em análise' => 'analise',
                default => 'concluida',
            },
            'gravidade' => $d->gravidadeLegivel(),
            'motivo' => $d->motivoLegivel(),
            'comentario' => $d->comentarioDenuncia,
            'denunciante' => $d->usuaria?->nomeUsuario ?? 'Usuária removida',
            'emailDenunciante' => $d->usuaria?->emailUsuario,
            'data' => $d->dataDenuncia?->format('d/m/Y'),
            'dataHora' => $d->dataDenuncia?->format('d/m/Y H:i'),
            'dataIso' => $d->dataDenuncia?->format('Y-m-d'),
            'decididaEm' => $d->dataDecisaoDenuncia?->format('d/m/Y H:i'),
            'titulo' => $titulo,
            'autor' => $autor ?: 'Autora não informada',
            'texto' => $texto !== '' ? $texto : 'Texto não disponível.',
            'trecho' => Str::limit(preg_replace('/\s+/', ' ', strip_tags($texto)), 220),
            'extra' => $extra,
            'resultado' => $d->estaAberta() ? null : ($ultima?->acaoTomada ?? $d->statusDenuncia),
            'justificativaFinal' => $d->estaAberta() ? null : $ultima?->justificativa,
            'historico' => $d->acoes->map(fn (DenunciaAcao $a) => [
                'acao' => $a->acaoTomada,
                'quem' => $a->admin?->nomeAdmin ?? 'Administração',
                'quando' => $a->created_at?->format('d/m/Y H:i'),
                'justificativa' => $a->justificativa,
            ])->all(),
        ];
    }
}
