<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ConteudoService;
use App\Services\TrilhaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TrilhaController extends Controller
{
    public function __construct(
        private TrilhaService $trilhas,
        private ConteudoService $conteudos
    ) {}

    public function index(Request $request): JsonResponse
    {
        return response()->json(
            $this->conteudos->pagina(
                $this->trilhas->consulta($request)
                    ->orderBy('tr.nomeTrilha')
                    ->orderBy('tr.codTrilha'),
                $request,
                fn ($item) => $this->trilhas->dto($request, $item)
            )
        );
    }

    public function show(Request $request, int $id): JsonResponse
    {
        return response()->json(
            $this->trilhas->dto(
                $request,
                $this->trilhas->encontrar($request, $id),
                true
            )
        );
    }

    public function concluir(
        Request $request,
        int $trilhaId,
        int $conteudoId
    ): JsonResponse {
        $dados = $request->validate([
            'concluido' => ['sometimes', 'required', 'boolean']
        ]);

        $concluir = (bool) ($dados['concluido'] ?? true);

        $usuarioId = $this->conteudos->usuario($request)->getKey();

        $resultado = DB::transaction(function () use (
            $request,
            $trilhaId,
            $conteudoId,
            $usuarioId,
            $concluir
        ) {
            // Evita operações simultâneas conflitantes na mesma conta.
            DB::table('tbusuario')
                ->where('codUsuario', $usuarioId)
                ->lockForUpdate()
                ->first();

            $trilha = $this->trilhas->encontrar($request, $trilhaId);

            $this->conteudos->encontrar($request, $conteudoId);

            abort_unless(
                DB::table('tbtrilhaconteudo')
                    ->where('codTrilha', $trilhaId)
                    ->where('codConteudo', $conteudoId)
                    ->exists(),
                404,
                'Conteúdo não pertence a esta trilha.'
            );

            $chave = [
                'codUsuario' => $usuarioId,
                'codTrilha' => $trilhaId,
                'codConteudo' => $conteudoId
            ];

            if ($concluir) {
                DB::table('tbprogressotrilha')->insertOrIgnore(
                    $chave + [
                        'concluidoEm' => now('UTC')
                    ]
                );
            } else {
                DB::table('tbprogressotrilha')
                    ->where($chave)
                    ->delete();
            }

            $dto = $this->trilhas->dto($request, $trilha);

            $novas = [];

            if ($dto['concluida']) {
                $conquistadoEm = now('UTC');

                // A coluna real no banco é conquistadoEm.
                $inserida = DB::table('tbconquistausuario')
                    ->insertOrIgnore([
                        'codUsuario' => $usuarioId,
                        'codTrilha' => $trilhaId,
                        'conquistadoEm' => $conquistadoEm
                    ]);

                $dto['conquistada'] = true;

                if ($inserida) {
                    // Mantém o nome esperado pelo DTO e pelo aplicativo.
                    $trilha->conquistadoEm = $conquistadoEm->toDateTimeString();

                    $novas[] = $this->trilhas->conquistaDto($trilha);
                }
            }

            return [
                'trilha' => $dto,
                'conquistasNovas' => $novas
            ];
        });

        return response()->json($resultado);
    }

    public function conquistas(Request $request): JsonResponse
    {
        $query = DB::table('tbconquistausuario as conquista')
            ->join(
                'tbtrilhaaprendizado as tr',
                'tr.codTrilha',
                '=',
                'conquista.codTrilha'
            )
            ->where(
                'conquista.codUsuario',
                $this->conteudos->usuario($request)->getKey()
            )
            ->select(
                'tr.*',
                'conquista.conquistadoEm'
            )
            ->orderByDesc('conquista.conquistadoEm')
            ->orderByDesc('tr.codTrilha');

        return response()->json(
            $this->conteudos->pagina(
                $query,
                $request,
                $this->trilhas->conquistaDto(...)
            )
        );
    }
}