<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class DenunciaController extends Controller
{

    public function store(Request $request): JsonResponse
    {
        $dados = $request->validate([
            'tipoAlvo' => [
                'required',
                Rule::in([
                    'forum_publicacao',
                    'forum_resposta',
                    'mensagem_chat',
                    'perfil_profissional',
                    'conteudo'
                ])
            ],

            'codAlvo' => [
                'required',
                'integer',
                'min:1'
            ],

            'motivoDenuncia' => [
                'required',
                'string',
                'max:255'
            ],

            'comentarioDenuncia' => [
                'nullable',
                'string',
                'max:255'
            ],

            'gravidade' => [
                'nullable',
                Rule::in(['baixa', 'media', 'alta'])
            ],
        ]);

        $usuario = $request->user();

        $codDenuncia = DB::table('tbdenuncia')->insertGetId([
            'tipoAlvo' => $dados['tipoAlvo'],
            'codAlvo' => $dados['codAlvo'],

            'codUsuarioDenunciante' => $usuario?->codUsuario,

            'motivoDenuncia' => $dados['motivoDenuncia'],
            'comentarioDenuncia' => $dados['comentarioDenuncia'] ?? null,

            'gravidade' => $dados['gravidade'] ?? 'media',

            'statusDenuncia' => 'pendente',

        ], 'codDenuncia');

        return response()->json([
            'sucesso' => true,
            'mensagem' => 'Denúncia registrada com sucesso!',
            'codDenuncia' => $codDenuncia
        ], 201);
    }
}
