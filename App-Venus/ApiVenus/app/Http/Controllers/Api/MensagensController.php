<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\MensagensService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class MensagensController extends Controller
{
    public function __construct(private MensagensService $mensagens)
    {
    }

    public function conversas(Request $request): JsonResponse
    {
        $dados = $request->validate(['pagina' => 'sometimes|integer|min:1|max:1000']);

        return response()->json($this->mensagens->conversas(
            (int) $request->user()->codUsuario,
            (int) ($dados['pagina'] ?? 1),
        ));
    }

    public function parear(Request $request): JsonResponse
    {
        $dados = $request->validate([
            'tema' => 'required|string|in:duvidas,desabafo,gravidez,mental,direitos',
            'anonima' => 'required|boolean',
        ]);
        $id = $this->mensagens->parear((int) $request->user()->codUsuario, $dados['tema'], (bool) $dados['anonima']);

        return response()->json(['conversaId' => $id], $id ? 201 : 202);
    }

    public function cancelarPareamento(Request $request): Response
    {
        $this->mensagens->cancelarPareamento((int) $request->user()->codUsuario);

        return response()->noContent();
    }

    public function historico(Request $request, int $id): JsonResponse
    {
        $dados = $request->validate([
            'antes' => 'sometimes|integer|min:1|prohibits:depois',
            'depois' => 'sometimes|integer|min:1|prohibits:antes',
        ]);

        return response()->json($this->mensagens->historico(
            (int) $request->user()->codUsuario,
            $id,
            isset($dados['antes']) ? (int) $dados['antes'] : null,
            isset($dados['depois']) ? (int) $dados['depois'] : null,
        ));
    }

    public function enviar(Request $request, int $id): JsonResponse
    {
        $dados = $request->validate([
            'texto' => 'required|string|max:2000',
            'chaveCliente' => 'required|string|regex:/\A[A-Za-z0-9-]{1,80}\z/',
        ]);
        $texto = trim($dados['texto']);
        abort_if($texto === '', 422, 'Escreva uma mensagem.');

        return response()->json([
            'mensagem' => $this->mensagens->enviar((int) $request->user()->codUsuario, $id, $texto, $dados['chaveCliente']),
        ], 201);
    }

    public function marcarLida(Request $request, int $id): Response
    {
        $dados = $request->validate(['ate' => 'required|integer|min:1']);
        $this->mensagens->marcarLida((int) $request->user()->codUsuario, $id, (int) $dados['ate']);

        return response()->noContent();
    }

    public function bloquear(Request $request, int $id): Response
    {
        $this->mensagens->bloquear((int) $request->user()->codUsuario, $id);

        return response()->noContent();
    }
}
