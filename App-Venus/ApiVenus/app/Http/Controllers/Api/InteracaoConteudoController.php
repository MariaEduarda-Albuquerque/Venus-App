<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ConteudoService;
use App\Services\DenunciasService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class InteracaoConteudoController extends Controller
{
    public const MOTIVOS = ['claro', 'confiavel', 'relevante', 'incompleto', 'dificil_entender', 'desatualizado', 'outro'];

    public function __construct(private ConteudoService $conteudos) {}

    public function visualizar(Request $request, int $id): JsonResponse
    {
        $usuario = $this->conteudos->usuario($request);
        if ($usuario) {
            $identificador = 'usuario:'.$usuario->getKey();
        } else {
            $dados = Validator::make(['visitante' => $request->header('X-Visitante-ID')], [
                'visitante' => ['required', 'string', 'min:8', 'max:128', 'regex:/^[A-Za-z0-9_-]+$/'],
            ])->validate();
            $identificador = 'visitante:'.$dados['visitante'];
        }
        $hash = hash('sha256', $identificador);

        $resultado = DB::transaction(function () use ($request, $id, $hash) {
            $this->bloquearConteudo($request, $id);
            $chave = ['codConteudo' => $id, 'identificadorVisualizacao' => $hash];
            $agora = now('UTC');
            $registrada = DB::table('tbvisualizacaoconteudo')->insertOrIgnore($chave + ['ultimaVisualizacaoEm' => $agora]) === 1;
            if (! $registrada) {
                $registrada = DB::table('tbvisualizacaoconteudo')->where($chave)
                    ->where('ultimaVisualizacaoEm', '<=', $agora->copy()->subMinutes(30))
                    ->update(['ultimaVisualizacaoEm' => $agora]) === 1;
            }
            if ($registrada) {
                DB::table('tbconteudo')->where('codConteudo', $id)->increment('visualizacoesConteudo');
            }

            return ['registrada' => $registrada, 'visualizacoes' => (int) DB::table('tbconteudo')->where('codConteudo', $id)->value('visualizacoesConteudo')];
        });

        return response()->json($resultado);
    }

    public function avaliar(Request $request, int $id): JsonResponse
    {
        return $this->persistirAvaliacao($request, $id, false);
    }

    public function atualizarAvaliacao(Request $request, int $id): JsonResponse
    {
        return $this->persistirAvaliacao($request, $id, true);
    }

    private function persistirAvaliacao(Request $request, int $id, bool $editar): JsonResponse
    {
        $usuarioId = $this->usuarioId($request);
        $dados = $request->validate([
            'nota' => ['required', 'integer', 'between:1,5'],
            'util' => ['sometimes', 'nullable', 'boolean'],
            'motivos' => ['sometimes', 'array', 'max:7'],
            'motivos.*' => ['required', 'string', 'distinct', Rule::in(self::MOTIVOS)],
            'comentario' => ['sometimes', 'nullable', 'string', 'max:255'],
        ]);
        $resultado = DB::transaction(function () use ($request, $id, $usuarioId, $dados, $editar) {
            $this->bloquearConteudo($request, $id);
            $chave = ['codConteudo' => $id, 'codUsuario' => $usuarioId];
            $existente = DB::table('tbavaliacaoconteudo')->where($chave)->first();
            if ($editar) {
                abort_unless($existente, 404, 'Você ainda não avaliou este conteúdo.');
            } else {
                abort_if($existente, 409, 'Você já avaliou este conteúdo. Edite sua avaliação.');
            }
            $valores = [
                'nota' => $dados['nota'],
                'util' => $dados['util'] ?? null,
                'motivos' => json_encode(array_values($dados['motivos'] ?? []), JSON_UNESCAPED_UNICODE),
                'comentario' => $dados['comentario'] ?? null,
                'dataAvaliacao' => now('UTC'),
            ];
            if ($editar) {
                DB::table('tbavaliacaoconteudo')->where($chave)->update($valores);
            } else {
                DB::table('tbavaliacaoconteudo')->insert($chave + $valores);
            }
            $dto = $this->conteudos->dto($this->conteudos->encontrar($request, $id));

            return [
                'avaliacao' => $this->conteudos->avaliacaoDto((object) $valores),
                'media' => $dto['media'],
                'quantidadeAvaliacoes' => $dto['quantidadeAvaliacoes'],
                'recomendado' => $dto['recomendado'],
            ];
        });

        return response()->json($resultado, $editar ? 200 : 201);
    }

    public function denunciar(Request $request, int $id): JsonResponse
    {
        $usuarioId = $this->usuarioId($request);
        $dados = $request->validate([
            'motivo' => ['required', 'string', 'min:3', 'max:255'],
            'comentario' => ['sometimes', 'nullable', 'string', 'max:255'],
        ]);
        $denuncia = DB::transaction(function () use ($request, $id, $usuarioId, $dados) {
            $this->bloquearConteudo($request, $id);

            return DenunciasService::registrar('conteudo', $id, $usuarioId, $dados['motivo'], $dados['comentario'] ?? null);
        });

        return response()->json(['id' => (int) $denuncia, 'mensagem' => 'Denúncia registrada.'], 201);
    }

    public function salvar(Request $request, int $id): JsonResponse
    {
        return $this->alterarSalvo($request, $id, true);
    }

    public function removerSalvo(Request $request, int $id): JsonResponse
    {
        return $this->alterarSalvo($request, $id, false);
    }

    private function alterarSalvo(Request $request, int $id, bool $salvar): JsonResponse
    {
        $usuarioId = $this->usuarioId($request);
        DB::transaction(function () use ($request, $id, $usuarioId, $salvar) {
            $this->bloquearConteudo($request, $id);
            $chave = ['codUsuario' => $usuarioId, 'codConteudo' => $id];
            if ($salvar) {
                DB::table('tbconteudosalvo')->insertOrIgnore($chave + ['dataSalvo' => now('UTC')]);
            } else {
                DB::table('tbconteudosalvo')->where($chave)->delete();
            }
        });

        return response()->json(['salvo' => $salvar]);
    }

    public function salvos(Request $request): JsonResponse
    {
        $query = $this->conteudos->publicados($request)->join('tbconteudosalvo as salvos', 'salvos.codConteudo', '=', 'c.codConteudo')
            ->where('salvos.codUsuario', $this->usuarioId($request))->orderByDesc('salvos.dataSalvo')->orderByDesc('c.codConteudo');

        return response()->json($this->conteudos->pagina($query, $request, $this->conteudos->dto(...)));
    }

    public function minhasAvaliacoes(Request $request): JsonResponse
    {
        $query = $this->conteudos->publicados($request)->join('tbavaliacaoconteudo as minhas', 'minhas.codConteudo', '=', 'c.codConteudo')
            ->where('minhas.codUsuario', $this->usuarioId($request))
            ->addSelect('minhas.nota', 'minhas.util', 'minhas.motivos', 'minhas.comentario', 'minhas.dataAvaliacao')
            ->orderByDesc('minhas.dataAvaliacao')->orderByDesc('c.codConteudo');

        return response()->json($this->conteudos->pagina($query, $request, fn ($item) => $this->conteudos->dto($item) + [
            'minhaAvaliacao' => $this->conteudos->avaliacaoDto($item),
            'avaliadoEm' => $this->conteudos->data($item->dataAvaliacao),
        ]));
    }

    private function usuarioId(Request $request): int
    {
        $usuario = $this->conteudos->usuario($request);
        abort_unless($usuario, 401, 'Não autenticada.');

        return (int) $usuario->getKey();
    }

    private function bloquearConteudo(Request $request, int $id): void
    {
        DB::table('tbconteudo')->where('codConteudo', $id)->lockForUpdate()->first();
        $this->conteudos->encontrar($request, $id);
    }
}
