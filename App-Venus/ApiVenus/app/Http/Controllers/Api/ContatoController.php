<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Contato;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContatoController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $dados = $request->validate([
            'assunto' => [
                'required',
                'in:duvida,problema,sugestao,privacidade,outro'
            ],
            'email' => [
                'required',
                'email',
                'max:150'
            ],
            'mensagem' => [
                'required',
                'string',
                'min:10',
                'max:1000'
            ],
        ]);

        $usuario = $request->user();

        $contato = Contato::create([
            'codUsuario' => $usuario->getKey(),
            'emailContato' => $dados['email'],
            'assuntoContato' => $dados['assunto'],
            'mensagemContato' => $dados['mensagem'],
            'statusContato' => 'pendente',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Mensagem enviada com sucesso.',
            'data' => [
                'codContato' => $contato->codContato,
                'statusContato' => $contato->statusContato,
                'dataEnvio' => $contato->dataEnvio,
            ],
        ], 201);
    }
}
