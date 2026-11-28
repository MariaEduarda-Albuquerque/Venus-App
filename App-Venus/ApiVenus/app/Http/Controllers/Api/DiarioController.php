<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DiarioEntrada;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class DiarioController extends Controller
{
    // Listar entradas do usuário autenticado
    public function index(Request $request)
    {
        $entradas = DiarioEntrada::with('influencias')
            ->where('codUsuario', $request->user()->codUsuario)
            ->orderByDesc('dataRegistro')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $entradas
        ]);
    }

    // Criar uma entrada
    public function store(Request $request)
    {
        $dados = $request->validate([
            'humor' => [
                'required',
                Rule::in(['otimo', 'bom', 'neutro', 'ruim', 'pessimo'])
            ],
            'textoDiario' => ['nullable', 'string'],
            'influencias' => ['nullable', 'array'],
            'influencias.*' => ['required', 'string', 'max:50']
        ]);

        $entrada = DB::transaction(function () use ($dados, $request) {

            $entrada = DiarioEntrada::create([
                'codUsuario' => $request->user()->codUsuario,
                'dataRegistro' => now(),
                'humor' => $dados['humor'],
                'textoDiario' => $dados['textoDiario'] ?? null,
            ]);

            $influencias = array_unique($dados['influencias'] ?? []);

            foreach ($influencias as $influencia) {
                DB::table('tbdiarioinfluencia')->insert([
                    'codEntrada' => $entrada->codEntrada,
                    'influencia' => $influencia,
                ]);
            }

            return $entrada;
        });

        return response()->json([
            'success' => true,
            'message' => 'Entrada registrada com sucesso!',
            'data' => $entrada->load('influencias')
        ], 201);
    }

    // Visualizar uma entrada
    public function show(Request $request, $id)
    {
        $entrada = DiarioEntrada::with('influencias')
            ->where('codUsuario', $request->user()->codUsuario)
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $entrada
        ]);
    }

    // Editar uma entrada
    public function update(Request $request, $id)
    {
        $dados = $request->validate([
            'humor' => [
                'sometimes',
                'required',
                Rule::in(['otimo', 'bom', 'neutro', 'ruim', 'pessimo'])
            ],
            'textoDiario' => ['sometimes', 'nullable', 'string'],
            'influencias' => ['sometimes', 'array'],
            'influencias.*' => ['required', 'string', 'max:50']
        ]);

        $entrada = DiarioEntrada::where('codUsuario', $request->user()->codUsuario)
            ->findOrFail($id);

        DB::transaction(function () use ($entrada, $dados) {

            $entrada->update([
                'humor' => $dados['humor'] ?? $entrada->humor,
                'textoDiario' => array_key_exists('textoDiario', $dados)
                    ? $dados['textoDiario']
                    : $entrada->textoDiario,
            ]);

            if (array_key_exists('influencias', $dados)) {

                DB::table('tbdiarioinfluencia')
                    ->where('codEntrada', $entrada->codEntrada)
                    ->delete();

                foreach (array_unique($dados['influencias']) as $influencia) {
                    DB::table('tbdiarioinfluencia')->insert([
                        'codEntrada' => $entrada->codEntrada,
                        'influencia' => $influencia,
                    ]);
                }
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'Entrada atualizada com sucesso!',
            'data' => $entrada->fresh()->load('influencias')
        ]);
    }

    // Excluir uma entrada
    public function destroy(Request $request, $id)
    {
        $entrada = DiarioEntrada::where('codUsuario', $request->user()->codUsuario)
            ->findOrFail($id);

        DB::transaction(function () use ($entrada) {

            DB::table('tbdiarioinfluencia')
                ->where('codEntrada', $entrada->codEntrada)
                ->delete();

            $entrada->delete();
        });

        return response()->json([
            'success' => true,
            'message' => 'Entrada excluída com sucesso!'
        ]);
    }
}
