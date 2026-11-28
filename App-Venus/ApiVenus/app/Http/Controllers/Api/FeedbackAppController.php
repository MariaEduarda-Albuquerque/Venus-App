<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class FeedbackAppController extends Controller
{
    // Mensagens prontas exibidas no pop-up de feedback do app.
    public const MENSAGENS = [
        'Fácil de usar',
        'Conteúdos úteis',
        'Comunidade acolhedora',
        'Visual bonito',
        'Pode melhorar',
        'Encontrei um problema',
    ];

    public function store(Request $request): JsonResponse
    {
        $dados = Validator::make($request->all(), [
            'nota' => ['required', 'integer', 'between:1,5'],
            'mensagens' => ['nullable', 'array', 'max:'.count(self::MENSAGENS)],
            'mensagens.*' => ['string', Rule::in(self::MENSAGENS), 'distinct'],
            'comentario' => ['nullable', 'string', 'max:500'],
        ])->validate();

        $mensagens = $dados['mensagens'] ?? [];
        $comentario = trim((string) ($dados['comentario'] ?? ''));

        if (in_array('Encontrei um problema', $mensagens, true)) {
            $categoria = 'problema_tecnico';
        } elseif (in_array('Pode melhorar', $mensagens, true)) {
            $categoria = 'sugestao';
        } elseif ((int) $dados['nota'] >= 4) {
            $categoria = 'elogio';
        } else {
            $categoria = 'outro';
        }

        try {
            $codigo = DB::table('tbfeedback')->insertGetId([
                'autorTipo' => 'usuaria',
                // Visitantes e quem ainda não entrou também podem avaliar: sem conta, fica nulo.
                'codUsuario' => $request->user('sanctum')?->getKey(),
                'nota' => (int) $dados['nota'],
                'categoriaFeedback' => $categoria,
                'assuntoFeedback' => $mensagens ? mb_substr(implode(', ', $mensagens), 0, 150) : null,
                'comentario' => $comentario !== '' ? $comentario : null,
                'statusFeedback' => 'enviado',
                'dataFeedback' => now(),
            ], 'codFeedback');
        } catch (\Throwable $erro) {
            report($erro);

            return response()->json([
                'message' => 'Não foi possível salvar o feedback no banco.',
                'detalhe' => config('app.debug') ? $erro->getMessage() : null,
            ], 500);
        }

        return response()->json(['codFeedback' => $codigo, 'message' => 'Feedback enviado.'], 201);
    }
}
