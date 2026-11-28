<?php

namespace App\Http\Controllers;

use App\Models\Consulta;
use App\Models\Exame;
use App\Models\Medicamento;
use App\Models\Vacina;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

/**
 * Aba "Saúde" do Diário. Tudo é privado: cada rota só enxerga os registros
 * da usuária autenticada ($request->user()), nunca de outra pessoa.
 */
class SaudeController extends Controller
{
    // GET /api/saude  -> tudo de uma vez (a tela carrega com uma chamada só)
    public function resumo(Request $request)
    {
        $uid = $request->user()->codUsuario;

        return response()->json([
            'exames' => Exame::where('codUsuario', $uid)->orderByDesc('dataExame')->orderByDesc('codExame')->get(),
            'vacinas' => Vacina::where('codUsuario', $uid)->orderByDesc('dataVacina')->orderByDesc('codVacina')->get(),
            'medicamentos' => Medicamento::where('codUsuario', $uid)->orderBy('horarioMedicamento')->orderBy('codMedicamento')->get(),
            'consultas' => Consulta::where('codUsuario', $uid)->orderByDesc('dataConsulta')->orderByDesc('codConsulta')->get(),
        ]);
    }

    /* ---------------- EXAMES ---------------- */

    public function storeExame(Request $request)
    {
        $dados = $request->validate([
            'tituloExame' => 'required|string|max:150',
            'dataExame' => 'nullable|date_format:Y-m-d',
            'observacaoExame' => 'nullable|string|max:1000',
            'arquivo' => 'nullable|file|mimes:pdf,jpg,jpeg,png,webp|max:10240',
        ]);

        $caminho = $request->hasFile('arquivo')
            ? $request->file('arquivo')->store('exames/' . $request->user()->codUsuario, 'local')
            : null;

        $exame = Exame::create([
            'codUsuario' => $request->user()->codUsuario,
            'tituloExame' => $dados['tituloExame'],
            'dataExame' => $dados['dataExame'] ?? null,
            'observacaoExame' => $dados['observacaoExame'] ?? null,
            'arquivoExame' => $caminho,
        ]);

        return response()->json(['message' => 'Exame salvo.', 'exame' => $exame], 201);
    }

    public function destroyExame(Request $request, string $id)
    {
        $exame = Exame::where('codUsuario', $request->user()->codUsuario)->where('codExame', $id)->firstOrFail();
        if ($exame->arquivoExame) {
            Storage::disk('local')->delete($exame->arquivoExame);
        }
        $exame->delete();

        return response()->json(['message' => 'Exame removido.']);
    }

    // Laudos ficam no disco privado; só a dona baixa o arquivo.
    public function arquivoExame(Request $request, string $id)
    {
        $exame = Exame::where('codUsuario', $request->user()->codUsuario)->where('codExame', $id)->firstOrFail();
        abort_unless($exame->arquivoExame && Storage::disk('local')->exists($exame->arquivoExame), 404);

        return Storage::disk('local')->download($exame->arquivoExame);
    }

    /* ---------------- VACINAS ---------------- */

    public function storeVacina(Request $request)
    {
        $dados = $request->validate([
            'nomeVacina' => 'required|string|max:120',
            'doseVacina' => 'nullable|string|max:60',
            'dataVacina' => 'nullable|date_format:Y-m-d',
            'aplicadaVacina' => 'nullable|boolean',
        ]);

        $vacina = Vacina::create($dados + ['codUsuario' => $request->user()->codUsuario]);

        return response()->json(['message' => 'Vacina salva.', 'vacina' => $vacina->fresh()], 201);
    }

    public function destroyVacina(Request $request, string $id)
    {
        Vacina::where('codUsuario', $request->user()->codUsuario)->where('codVacina', $id)->firstOrFail()->delete();

        return response()->json(['message' => 'Vacina removida.']);
    }

    /* ---------------- MEDICAMENTOS ---------------- */

    public function storeMedicamento(Request $request)
    {
        $dados = $request->validate([
            'nomeMedicamento' => 'required|string|max:120',
            'frequenciaMedicamento' => 'nullable|string|max:80',
            'horarioMedicamento' => ['nullable', 'regex:/^([01]\d|2[0-3]):[0-5]\d$/'],
            'lembreteMedicamento' => 'nullable|boolean',
        ]);

        $med = Medicamento::create($dados + ['codUsuario' => $request->user()->codUsuario]);

        return response()->json(['message' => 'Medicamento salvo.', 'medicamento' => $med->fresh()], 201);
    }

    // PUT /api/saude/medicamentos/{id}  { lembreteMedicamento: bool }  -> liga/desliga o lembrete
    public function updateMedicamento(Request $request, string $id)
    {
        $dados = $request->validate([
            'nomeMedicamento' => 'sometimes|string|max:120',
            'frequenciaMedicamento' => 'sometimes|nullable|string|max:80',
            'horarioMedicamento' => ['sometimes', 'nullable', 'regex:/^([01]\d|2[0-3]):[0-5]\d$/'],
            'lembreteMedicamento' => 'sometimes|boolean',
        ]);

        $med = Medicamento::where('codUsuario', $request->user()->codUsuario)->where('codMedicamento', $id)->firstOrFail();
        $med->update($dados);

        return response()->json(['message' => 'Medicamento atualizado.', 'medicamento' => $med->fresh()]);
    }

    public function destroyMedicamento(Request $request, string $id)
    {
        Medicamento::where('codUsuario', $request->user()->codUsuario)->where('codMedicamento', $id)->firstOrFail()->delete();

        return response()->json(['message' => 'Medicamento removido.']);
    }

    /* ---------------- CONSULTAS ---------------- */

    public function storeConsulta(Request $request)
    {
        $dados = $request->validate([
            'especialidadeConsulta' => 'required|string|max:120',
            'profissionalConsulta' => 'nullable|string|max:120',
            'localConsulta' => 'nullable|string|max:150',
            'dataConsulta' => 'required|date_format:Y-m-d',
            'motivoConsulta' => 'nullable|string|max:150',
        ]);

        $consulta = Consulta::create($dados + ['codUsuario' => $request->user()->codUsuario]);

        return response()->json(['message' => 'Consulta registrada.', 'consulta' => $consulta->fresh()], 201);
    }

    public function destroyConsulta(Request $request, string $id)
    {
        Consulta::where('codUsuario', $request->user()->codUsuario)->where('codConsulta', $id)->firstOrFail()->delete();

        return response()->json(['message' => 'Consulta removida.']);
    }
}
