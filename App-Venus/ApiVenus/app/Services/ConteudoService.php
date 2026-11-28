<?php

namespace App\Services;

use Carbon\Carbon;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/** A mesma regra de publicação é usada nas leituras e em todas as interações. */
class ConteudoService
{
    public function __construct(private MidiaPublica $midia) {}

    public const TIPOS = [
        'artigo' => ['artigo', 'artigos', 'texto'],
        'video' => ['video', 'vídeo', 'videos', 'vídeos', 'video curto', 'video animado', 'vídeo curto', 'vídeo animado'],
        'infografico' => ['infografico', 'infográfico', 'infograficos', 'infográficos'],
    ];

    public const PROFISSOES = [
        'medico' => 'Médica(o)', 'enfermeiro' => 'Enfermeira(o)', 'psicologo' => 'Psicóloga(o)',
        'assistente_social' => 'Assistente social', 'outro' => 'Profissional de saúde',
    ];

    public function usuario(Request $request)
    {
        $usuario = $request->user('sanctum') ?: $request->user();
        if (! $usuario && $request->bearerToken()) {
            abort(401, 'Sessão inválida.');
        }
        if ($usuario && $usuario->statusUsuario !== 'ativa') {
            abort(response()->json(['message' => 'Esta conta está inativa.', 'codigo' => 'conta_inativa'], 403));
        }

        return $usuario;
    }

    public function publicados(Request $request, bool $interesses = false): Builder
    {
        $agora = now('UTC');
        $hoje = $agora->toDateString();
        $avaliacoes = DB::table('tbavaliacaoconteudo')->select('codConteudo')
            ->selectRaw('AVG(nota) as media, COUNT(*) as quantidadeAvaliacoes')->groupBy('codConteudo');
        // Nota média da profissional = média de todas as avaliações dos conteúdos dela.
        $notasProf = DB::table('tbconteudo as cp')->join('tbavaliacaoconteudo as ap', 'ap.codConteudo', '=', 'cp.codConteudo')
            ->whereNotNull('cp.codProfissionalSaude')->groupBy('cp.codProfissionalSaude')->select('cp.codProfissionalSaude')
            ->selectRaw('AVG(ap.nota) as profMedia, COUNT(*) as profAvaliacoes');
        $query = DB::table('tbconteudo as c')
            ->leftJoin('codtipocategoria as k', 'k.codTipoCategoria', '=', 'c.codTipoCategoria')
            ->join('tbtipoconteudo as t', 't.codTipoConteudo', '=', 'c.codTipoConteudo')
            ->leftJoin('tbprofissionalsaude as p', function ($j) {
                $j->on('p.codProfissionalSaude', '=', 'c.codProfissionalSaude')
                    ->whereRaw('LOWER(p.statusConta) = ?', ['ativa'])
                    ->whereRaw('LOWER(p.statusVerificacao) = ?', ['aprovado']);
            })
            ->leftJoinSub($notasProf, 'pa', 'pa.codProfissionalSaude', '=', 'p.codProfissionalSaude')
            ->leftJoinSub($avaliacoes, 'avaliacoes', 'avaliacoes.codConteudo', '=', 'c.codConteudo')
            ->where('c.statusConteudo', 'publicado')->whereNull('c.arquivadoEm')
            ->where(fn ($q) => $q->whereNull('c.dataPublicacao')->orWhere('c.dataPublicacao', '<=', $agora))
            // No Portal Profissional essa data indica a relevância editorial na agenda.
            ->where(fn ($q) => $q->whereNull('c.dataPlanejadaConteudo')
                ->orWhere('c.dataPlanejadaConteudo', '<=', $hoje)
                ->orWhere(fn ($publicado) => $publicado->whereNotNull('c.codProfissionalSaude')->whereNotNull('c.dataPublicacao')))
            ->where(fn ($q) => $q->whereNull('c.periodoInicioConteudo')->orWhere('c.periodoInicioConteudo', '<=', $hoje))
            ->where(fn ($q) => $q->whereNull('c.periodoFimConteudo')->orWhere('c.periodoFimConteudo', '>=', $hoje))
            ->whereIn(DB::raw('LOWER(t.descricaoTipoConteudo)'), array_merge(...array_values(self::TIPOS)))
            ->select('c.*', 'k.nomeTipoCategoria', 't.descricaoTipoConteudo', 'avaliacoes.media', 'avaliacoes.quantidadeAvaliacoes',
                'p.nomeProfissionalSaude', 'p.categoriaProfissional', 'p.especialidadeProfissionalSaude', 'p.fotoPerfilProfissional',
                'pa.profMedia', 'pa.profAvaliacoes');

        $usuario = $this->usuario($request);
        if (! $usuario || $usuario->ocultarSensivelUsuario) {
            $query->where(fn ($q) => $q->whereNull('k.sensivel')->orWhere('k.sensivel', false));
        }
        if ($usuario) {
            $query->selectRaw('EXISTS (SELECT 1 FROM tbconteudosalvo s WHERE s.codConteudo = c.codConteudo AND s.codUsuario = ?) as salvo', [$usuario->getKey()]);
            if ($interesses) {
                $ids = DB::table('tbinteresseusuario')->where('codUsuario', $usuario->getKey())->pluck('codTipoCategoria');
                if ($ids->isNotEmpty()) {
                    $query->whereIn('c.codTipoCategoria', $ids);
                }
            }
        }

        return $query;
    }

    public function encontrar(Request $request, int $id): object
    {
        $conteudo = $this->publicados($request)->where('c.codConteudo', $id)->first();
        abort_unless($conteudo, 404, 'Conteúdo não encontrado.');

        return $conteudo;
    }

    public function dto(object $conteudo): array
    {
        $quantidade = (int) ($conteudo->quantidadeAvaliacoes ?? 0);
        $media = $quantidade ? (float) $conteudo->media : null;

        return [
            'id' => (int) $conteudo->codConteudo,
            'titulo' => $conteudo->tituloConteudo,
            'resumo' => $conteudo->objetivoConteudo,
            'categoria' => $conteudo->nomeTipoCategoria,
            'categoriaId' => $conteudo->codTipoCategoria === null ? null : (int) $conteudo->codTipoCategoria,
            'tipo' => $this->tipo($conteudo->descricaoTipoConteudo),
            'capa' => $this->midia->url($conteudo->capaConteudo, true, $this->origemMidia($conteudo)),
            'tempoLeituraMinutos' => $conteudo->tempoLeituraMinutos === null ? null : (int) $conteudo->tempoLeituraMinutos,
            'media' => $media === null ? null : round($media, 2),
            'quantidadeAvaliacoes' => $quantidade,
            'visualizacoes' => (int) $conteudo->visualizacoesConteudo,
            'recomendado' => $quantidade >= 5 && $media >= 4,
            'salvo' => (bool) ($conteudo->salvo ?? false),
            'publicadoEm' => $this->data($conteudo->dataPublicacao ?: $conteudo->dataCriacao),
            'profissional' => $this->profissionalDto($conteudo),
        ];
    }

    /** Só aparece quando a profissional está ativa e aprovada; caso contrário o conteúdo é da equipe Vênus. */
    public function profissionalDto(object $linha): ?array
    {
        if (empty($linha->nomeProfissionalSaude)) {
            return null;
        }

        return [
            'id' => (int) $linha->codProfissionalSaude,
            'nome' => $linha->nomeProfissionalSaude,
            'categoria' => $this->nomeCategoriaProfissional($linha->categoriaProfissional),
            'especialidade' => $linha->especialidadeProfissionalSaude,
            'foto' => $this->midia->url($linha->fotoPerfilProfissional, true, 'professional'),
            'media' => ($linha->profAvaliacoes ?? 0) ? round((float) $linha->profMedia, 1) : null,
            'quantidadeAvaliacoes' => (int) ($linha->profAvaliacoes ?? 0),
        ];
    }

    public function nomeCategoriaProfissional(?string $categoria): string
    {
        return self::PROFISSOES[Str::slug((string) $categoria, '_')] ?? 'Profissional de saúde';
    }

    public function detalhe(Request $request, object $conteudo): array
    {
        $usuario = $this->usuario($request);
        $avaliacao = $usuario ? DB::table('tbavaliacaoconteudo')->where('codConteudo', $conteudo->codConteudo)
            ->where('codUsuario', $usuario->getKey())->first() : null;

        $corpo = explode("\n\nFontes e referências:\n", (string) $conteudo->corpoConteudo, 2);
        $origem = $this->origemMidia($conteudo);
        $arquivo = $this->midia->url($conteudo->arquivoConteudo, true, $origem);
        $video = $this->midia->url($conteudo->videoUrlConteudo, true, $origem);
        if (! $video && $this->tipo($conteudo->descricaoTipoConteudo) === 'video' &&
            preg_match('/\.(mp4|m4v|webm|mov|ogv|m3u8)$/i', (string) parse_url($arquivo ?? '', PHP_URL_PATH))) {
            $video = $arquivo;
        }

        return $this->dto($conteudo) + [
            'corpo' => $conteudo->corpoConteudo === null ? null : $corpo[0],
            'fontes' => $conteudo->fontesConteudo ?: ($corpo[1] ?? null),
            'arquivo' => $arquivo,
            'videoUrl' => $video,
            'minhaAvaliacao' => $avaliacao ? $this->avaliacaoDto($avaliacao) : null,
        ];
    }

    public function avaliacaoDto(object $avaliacao): array
    {
        $motivos = json_decode($avaliacao->motivos ?? '[]', true);

        return [
            'nota' => (int) $avaliacao->nota,
            'util' => $avaliacao->util === null ? null : (bool) $avaliacao->util,
            'motivos' => is_array($motivos) ? array_values($motivos) : [],
            'comentario' => $avaliacao->comentario,
        ];
    }

    public function pagina(Builder $query, Request $request, callable $mapear, ?int $fixo = null): array
    {
        $dados = $request->validate([
            'page' => ['sometimes', 'integer', 'min:1', 'max:100000'],
            'porPagina' => ['sometimes', 'integer', 'min:1', 'max:50'],
        ]);
        $paginador = $query->paginate($fixo ?? (int) ($dados['porPagina'] ?? 12), ['*'], 'page', (int) ($dados['page'] ?? 1));

        return [
            'itens' => collect($paginador->items())->map($mapear)->values()->all(),
            'pagina' => $paginador->currentPage(),
            'ultimaPagina' => $paginador->lastPage(),
            'total' => $paginador->total(),
        ];
    }

    public function data(?string $data): ?string
    {
        return $data ? Carbon::parse($data, 'UTC')->utc()->toIso8601String() : null;
    }

    private function tipo(string $tipo): string
    {
        $tipo = strtolower(Str::ascii($tipo));
        foreach (self::TIPOS as $chave => $nomes) {
            if (in_array($tipo, $nomes, true)) {
                return $chave;
            }
        }

        return 'artigo';
    }

    private function origemMidia(object $conteudo): string
    {
        return $conteudo->codProfissionalSaude !== null ? 'professional' : 'admin';
    }
}
