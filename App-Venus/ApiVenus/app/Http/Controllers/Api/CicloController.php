<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CicloMenstrual;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class CicloController extends Controller
{
    // Retorna os ciclos do usuário autenticado.
    public function index(Request $request)
    {
        $codUsuario = $request->user()->codUsuario;

        $ciclos = CicloMenstrual::where('codUsuario', $codUsuario)
            ->with('sintomas')
            ->orderByDesc('dataInicio')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $ciclos,
        ]);
    }

    // Registrar um início de menstruação.
    public function store(Request $request)
    {
        $dados = $request->validate([
            'dataInicio' => ['required', 'date', 'before_or_equal:today'],
            'duracaoDias' => ['nullable', 'integer', 'min:1', 'max:15'],
        ]);

        $codUsuario = $request->user()->codUsuario;

        $ciclo = CicloMenstrual::firstOrCreate(
            [
                'codUsuario' => $codUsuario,
                'dataInicio' => $dados['dataInicio'],
            ],
            [
                'duracaoDias' => $dados['duracaoDias'] ?? null,
            ]
        );

        if (!$ciclo->wasRecentlyCreated && isset($dados['duracaoDias'])) {
            $ciclo->update([
                'duracaoDias' => $dados['duracaoDias'],
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Menstruação registrada com sucesso!',
            'data' => $ciclo,
        ], $ciclo->wasRecentlyCreated ? 201 : 200);
    }

    // Atualizar duração de uma menstruação.
    public function update(Request $request, $id)
    {
        $dados = $request->validate([
            'duracaoDias' => ['required', 'integer', 'min:1', 'max:15'],
        ]);

        $ciclo = CicloMenstrual::where('codUsuario', $request->user()->codUsuario)
            ->where('codCiclo', $id)
            ->firstOrFail();

        $ciclo->update($dados);

        return response()->json([
            'success' => true,
            'message' => 'Duração atualizada!',
            'data' => $ciclo,
        ]);
    }

    // Excluir um ciclo.
    public function destroy(Request $request, $id)
    {
        $ciclo = CicloMenstrual::where('codUsuario', $request->user()->codUsuario)
            ->where('codCiclo', $id)
            ->firstOrFail();

        $ciclo->delete();

        return response()->json([
            'success' => true,
            'message' => 'Registro removido com sucesso!',
        ]);
    }

    // Registrar sintomas em uma data do ciclo.
    public function storeSintomas(Request $request, $id)
    {
        $sintomasValidos = [
            'colica',
            'fluxo_leve',
            'fluxo_moderado',
            'fluxo_intenso',
            'humor',
            'enxaqueca',
            'dor_de_cabeca',
            'inchaco',
            'irritabilidade',
            'cansaco',
            'nausea',
            'secrecao',
            'outro',
        ];

        $dados = $request->validate([
            'dataRegistro' => ['required', 'date', 'before_or_equal:today'],
            'sintomas' => ['required', 'array'],
            'sintomas.*' => [
                'required',
                'string',
                'distinct',
                Rule::in($sintomasValidos),
            ],
        ]);

        $ciclo = CicloMenstrual::where('codUsuario', $request->user()->codUsuario)
            ->where('codCiclo', $id)
            ->firstOrFail();

        DB::transaction(function () use ($ciclo, $dados) {
            foreach ($dados['sintomas'] as $sintoma) {
                DB::table('tbsintomaciclo')->updateOrInsert(
                    [
                        'codCiclo' => $ciclo->codCiclo,
                        'dataRegistro' => $dados['dataRegistro'],
                        'sintoma' => $sintoma,
                    ],
                    []
                );
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'Sintomas registrados com sucesso!',
        ]);
    }

    // Remover um sintoma específico.
    public function destroySintoma(Request $request, $id)
    {
        $dados = $request->validate([
            'dataRegistro' => ['required', 'date'],
            'sintoma' => [
                'required',
                Rule::in([
                    'colica',
                    'fluxo_leve',
                    'fluxo_moderado',
                    'fluxo_intenso',
                    'humor',
                    'enxaqueca',
                    'dor_de_cabeca',
                    'inchaco',
                    'irritabilidade',
                    'cansaco',
                    'nausea',
                    'secrecao',
                    'outro',
                ]),
            ],
        ]);

        $ciclo = CicloMenstrual::where('codUsuario', $request->user()->codUsuario)
            ->where('codCiclo', $id)
            ->firstOrFail();

        $removidos = DB::table('tbsintomaciclo')
            ->where('codCiclo', $ciclo->codCiclo)
            ->where('dataRegistro', $dados['dataRegistro'])
            ->where('sintoma', $dados['sintoma'])
            ->delete();

        return response()->json([
            'success' => true,
            'message' => $removidos
                ? 'Sintoma removido!'
                : 'Sintoma não encontrado.',
        ]);
    }
}
