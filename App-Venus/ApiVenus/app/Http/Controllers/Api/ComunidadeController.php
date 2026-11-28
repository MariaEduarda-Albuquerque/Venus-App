<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ComunidadeService;
use App\Services\DenunciasService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ComunidadeController extends Controller
{
    public function __construct(private ComunidadeService $comunidade)
    {
        $this->middleware('auth:sanctum');
    }

    public function index(Request $request): JsonResponse
    {
        return $this->listarPublicacoes($request);
    }

    public function mine(Request $request): JsonResponse
    {
        return $this->listarPublicacoes($request, true);
    }

    private function listarPublicacoes(Request $request, bool $minhas = false): JsonResponse
    {
        $dados = $request->validate($this->regrasPaginacao() + [
            'categoriaId' => ['sometimes', 'nullable', 'integer', 'exists:codtipocategoria,codTipoCategoria'],
            'busca' => ['sometimes', 'nullable', 'string', 'max:100'],
            'ordenacao' => ['sometimes', Rule::in(['recentes', 'apoios'])],
        ]);
        $usuarioId = (int) $request->user()->getKey();
        $consulta = $this->comunidade->publicacoes($usuarioId);
        if ($minhas) {
            $consulta->where('p.codUsuario', $usuarioId);
        }
        if (isset($dados['categoriaId'])) {
            $consulta->where('p.codTipoCategoria', $dados['categoriaId']);
        }
        if (!empty($dados['busca'])) {
            $termo = '%'.$dados['busca'].'%';
            $consulta->where(fn ($query) => $query->where('p.textoPublicacao', 'like', $termo)
                ->orWhere('p.tituloPublicacao', 'like', $termo));
        }
        if (($dados['ordenacao'] ?? 'recentes') === 'apoios') {
            $consulta->orderByDesc('quantidadeApoios');
        }
        $pagina = $consulta->orderByDesc('p.dataPublicacao')->orderByDesc('p.codForumPublicacao')
            ->paginate((int) ($dados['porPagina'] ?? 20), ['*'], 'page', (int) ($dados['page'] ?? 1));

        return response()->json($this->pagina($pagina, fn ($item) => $this->comunidade->dtoPublicacao($item, $usuarioId)));
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $usuarioId = (int) $request->user()->getKey();

        return response()->json($this->comunidade->dtoPublicacao($this->comunidade->publicacao($id, $usuarioId), $usuarioId));
    }

    public function store(Request $request): JsonResponse
    {
        $dados = $request->validate([
            'texto' => ['required', 'string', 'max:500'],
            'categoriaId' => ['required', 'integer', 'exists:codtipocategoria,codTipoCategoria'],
            'anonima' => ['required', 'boolean'],
        ]);
        $usuarioId = (int) $request->user()->getKey();
        $publicacao = DB::transaction(function () use ($dados, $usuarioId) {
            $id = DB::table('tbforumpublicacao')->insertGetId([
                'codUsuario' => $usuarioId,
                'codTipoCategoria' => $dados['categoriaId'],
                'tituloPublicacao' => Str::limit(preg_replace('/\s+/u', ' ', trim($dados['texto'])), 150, ''),
                'textoPublicacao' => trim($dados['texto']),
                'publicadoAnonimo' => (bool) $dados['anonima'],
                'aliasAnonimo' => $dados['anonima'] ? $this->comunidade->novoAlias() : null,
                'statusPublicacao' => 'publicado',
                'dataPublicacao' => now('UTC'),
            ], 'codForumPublicacao');

            return $this->comunidade->dtoPublicacao($this->comunidade->publicacao($id, $usuarioId), $usuarioId);
        });

        return response()->json($publicacao, 201);
    }

    public function destroy(Request $request, int $id): Response
    {
        $usuarioId = (int) $request->user()->getKey();
        $publicacao = $this->comunidade->publicacao($id, $usuarioId);
        abort_unless((int) $publicacao->codUsuario === $usuarioId, 403, 'Você só pode excluir suas publicações.');
        DB::table('tbforumpublicacao')->where('codForumPublicacao', $id)
            ->update(['excluidoEm' => now('UTC'), 'statusPublicacao' => 'removido']);

        return response()->noContent();
    }

    public function comments(Request $request, int $id): JsonResponse
    {
        $dados = $request->validate($this->regrasPaginacao());
        $usuarioId = (int) $request->user()->getKey();
        $this->comunidade->publicacao($id, $usuarioId);
        $pagina = $this->comunidade->selecionarComentarios($usuarioId)->where('r.codForumPublicacao', $id)
            ->orderByDesc('r.dataResposta')->orderByDesc('r.codForumResposta')
            ->paginate((int) ($dados['porPagina'] ?? 20), ['*'], 'page', (int) ($dados['page'] ?? 1));

        return response()->json($this->pagina($pagina, fn ($item) => $this->comunidade->dtoComentario($item, $usuarioId)));
    }

    public function storeComment(Request $request, int $id): JsonResponse
    {
        $dados = $request->validate([
            'texto' => ['required', 'string', 'max:1000'],
            'anonima' => ['sometimes', 'boolean'],
        ]);
        $usuarioId = (int) $request->user()->getKey();
        $comentario = DB::transaction(function () use ($dados, $usuarioId, $id) {
            $this->comunidade->publicacao($id, $usuarioId);
            $anonima = (bool) ($dados['anonima'] ?? false);
            $comentarioId = DB::table('tbforumresposta')->insertGetId([
                'codForumPublicacao' => $id,
                'autorTipo' => 'usuaria',
                'codUsuario' => $usuarioId,
                'codProfissionalSaude' => null,
                'textoResposta' => trim($dados['texto']),
                'anonima' => $anonima,
                'aliasAnonimo' => $anonima ? $this->comunidade->novoAlias() : null,
                'statusResposta' => 'publicado',
                'dataResposta' => now('UTC'),
            ], 'codForumResposta');

            return $this->comunidade->dtoComentario($this->comunidade->comentario($comentarioId, $usuarioId), $usuarioId);
        });

        return response()->json($comentario, 201);
    }

    public function destroyComment(Request $request, int $id): Response
    {
        $usuarioId = (int) $request->user()->getKey();
        $comentario = $this->comunidade->comentario($id, $usuarioId);
        abort_unless($comentario->autorTipo === 'usuaria' && (int) $comentario->codUsuario === $usuarioId, 403, 'Você só pode excluir seus comentários.');
        DB::table('tbforumresposta')->where('codForumResposta', $id)
            ->update(['excluidoEm' => now('UTC'), 'statusResposta' => 'removido']);

        return response()->noContent();
    }

    public function putSupport(Request $request, int $id): JsonResponse
    {
        return $this->apoio($request, $id, true);
    }

    public function deleteSupport(Request $request, int $id): JsonResponse
    {
        return $this->apoio($request, $id, false);
    }

    private function apoio(Request $request, int $id, bool $apoiar): JsonResponse
    {
        $usuarioId = (int) $request->user()->getKey();
        $resultado = DB::transaction(function () use ($usuarioId, $id, $apoiar) {
            $this->comunidade->publicacao($id, $usuarioId);
            $chave = ['codForumPublicacao' => $id, 'codUsuario' => $usuarioId];
            if ($apoiar) {
                DB::table('tbforumreacao')->insertOrIgnore($chave + ['tipoReacao' => 'apoio']);
            } else {
                DB::table('tbforumreacao')->where($chave)->delete();
            }

            return [
                'apoiadoPorMim' => $apoiar,
                'quantidadeApoios' => $this->comunidade->apoios($usuarioId)->where('a.codForumPublicacao', $id)->count(),
            ];
        });

        return response()->json($resultado);
    }

    public function reportPost(Request $request, int $id): JsonResponse
    {
        $this->comunidade->publicacao($id, (int) $request->user()->getKey());

        return $this->denunciar($request, $id, 'forum_publicacao');
    }

    public function reportComment(Request $request, int $id): JsonResponse
    {
        $this->comunidade->comentario($id, (int) $request->user()->getKey());

        return $this->denunciar($request, $id, 'forum_resposta');
    }

    private function denunciar(Request $request, int $id, string $tipo): JsonResponse
    {
        $dados = $request->validate([
            'motivo' => ['required', 'string', Rule::in(ComunidadeService::MOTIVOS_DENUNCIA)],
            'comentario' => ['nullable', 'string', 'max:255'],
        ]);
        $denunciaId = DenunciasService::registrar(
            $tipo, $id, (int) $request->user()->getKey(), $dados['motivo'], $dados['comentario'] ?? null
        );

        return response()->json(['id' => (int) $denunciaId, 'status' => 'pendente'], 201);
    }

    public function blockAuthor(Request $request, int $id): JsonResponse
    {
        $usuarioId = (int) $request->user()->getKey();
        $publicacao = $this->comunidade->publicacoes($usuarioId, false)->where('p.codForumPublicacao', $id)->first();
        abort_unless($publicacao, 404, 'Publicação não encontrada.');
        abort_if((int) $publicacao->codUsuario === $usuarioId, 422, 'Você não pode bloquear sua própria conta.');
        // Um bloqueio recebido impede também o uso deste atalho de interação.
        abort_if(DB::table('tbcomunidadebloqueio')->where('codUsuario', $publicacao->codUsuario)
            ->where('codUsuarioBloqueado', $usuarioId)->exists(), 404, 'Publicação não encontrada.');
        $nome = $this->comunidade->dtoPublicacao($publicacao, $usuarioId)['autor']['nome'];
        return DB::transaction(function () use ($usuarioId, $publicacao, $nome) {
            $criado = DB::table('tbcomunidadebloqueio')->insertOrIgnore([
                'codUsuario' => $usuarioId,
                'codUsuarioBloqueado' => $publicacao->codUsuario,
                'nomeExibicao' => $nome,
                'dataBloqueio' => now('UTC'),
            ]);
            $bloqueio = DB::table('tbcomunidadebloqueio')->where('codUsuario', $usuarioId)
                ->where('codUsuarioBloqueado', $publicacao->codUsuario)->lockForUpdate()->first();

            return response()->json($this->comunidade->dtoBloqueio($bloqueio), $criado ? 201 : 200);
        }, 3);
    }

    public function unblockAuthor(Request $request, int $id): Response
    {
        $publicacao = DB::table('tbforumpublicacao')->where('codForumPublicacao', $id)->first();
        abort_unless($publicacao, 404, 'Publicação não encontrada.');
        DB::table('tbcomunidadebloqueio')->where('codUsuario', $request->user()->getKey())
            ->where('codUsuarioBloqueado', $publicacao->codUsuario)->delete();

        return response()->noContent();
    }

    public function blocks(Request $request): JsonResponse
    {
        $dados = $request->validate($this->regrasPaginacao());
        $pagina = DB::table('tbcomunidadebloqueio')->where('codUsuario', $request->user()->getKey())
            ->orderByDesc('dataBloqueio')->orderByDesc('codBloqueio')
            ->paginate((int) ($dados['porPagina'] ?? 20), ['*'], 'page', (int) ($dados['page'] ?? 1));

        return response()->json($this->pagina($pagina, fn ($item) => $this->comunidade->dtoBloqueio($item)));
    }

    public function unblock(Request $request, int $id): Response
    {
        DB::table('tbcomunidadebloqueio')->where('codBloqueio', $id)
            ->where('codUsuario', $request->user()->getKey())->delete();

        return response()->noContent();
    }

    private function regrasPaginacao(): array
    {
        return ['page' => ['sometimes', 'integer', 'min:1', 'max:100000'], 'porPagina' => ['sometimes', 'integer', 'min:1', 'max:50']];
    }

    private function pagina($pagina, callable $transformar): array
    {
        return [
            'itens' => collect($pagina->items())->map($transformar)->values()->all(),
            'pagina' => $pagina->currentPage(),
            'ultimaPagina' => $pagina->lastPage(),
            'total' => $pagina->total(),
        ];
    }
}
