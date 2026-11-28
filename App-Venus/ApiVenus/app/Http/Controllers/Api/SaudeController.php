<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Saude\Exame;
use App\Models\Saude\Vacina;
use App\Models\Saude\LembreteRemedio;
use App\Models\Saude\RegistroDoseRemedio;
use App\Models\Saude\MetodoContraceptivo;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Carbon\Carbon;

class SaudeController extends Controller
{

    public function index(Request $request): JsonResponse
    {
        $codUsuario = $request->user()->codUsuario;

        $exames = Exame::where('codUsuario', $codUsuario)
            ->orderByDesc('dataExame')
            ->get()
            ->map(fn ($e) => [
                'id' => $e->codExame,
                'tipo' => $e->tipoExame,
                'nome' => $e->nomeExame,
                'data' => $e->dataExame,
                'situacao' => $e->situacaoExame,
                'observacao' => $e->observacaoExame,
            ]);

        $vacinas = Vacina::where('codUsuario', $codUsuario)
            ->orderByDesc('dataAplicacao')
            ->get()
            ->map(fn ($v) => [
                'id' => $v->codVacina,
                'nome' => $v->nomeVacina,
                'dose' => $v->doseVacina,
                'data' => $v->dataAplicacao,
                'local' => $v->localVacina,
            ]);

        $medicamentos = LembreteRemedio::where('codUsuario', $codUsuario)
            ->orderBy('nomeLembreteRemedio')
            ->get()
            ->map(fn ($m) => [
                'id' => $m->codLembreteRemedio,
                'tipo' => $m->tipoMedicamento,
                'nome' => $m->nomeLembreteRemedio,
                'dosagem' => $m->dosagemLembreteRemedio,
                'frequencia' => $m->frequenciaLembreteRemedio,
                'horario' => $m->horarioLembreteRemedio
                    ? substr((string) $m->horarioLembreteRemedio, 0, 5)
                    : null,
                'lembrete' => (bool) $m->ativo,
                'tomadas' => RegistroDoseRemedio::where(
                    'codLembreteRemedio',
                    $m->codLembreteRemedio
                )
                    ->orderBy('dataTomada')
                    ->pluck('dataTomada')
                    ->map(fn ($data) => (string) $data)
                    ->values(),
            ]);

        $metodos = MetodoContraceptivo::where('codUsuario', $codUsuario)
            ->orderByDesc('dataColocacao')
            ->get()
            ->map(fn ($m) => [
                'id' => $m->codMetodoContraceptivo,
                'tipo' => 'DIU',
                'nome' => $m->modeloMetodo,
                'colocacao' => $m->dataColocacao,
                'validade' => Carbon::parse(
                    $m->dataValidadeEstimada
                )->format('m/Y'),
                'anos' => $m->anosDuracao,
                'lembrete' => false,
                'tomadas' => [],
            ]);

        return response()->json([
            'success' => true,
            'data' => [
                'exames' => $exames->values(),
                'vacinas' => $vacinas->values(),
                'medicamentos' => $medicamentos
                    ->concat($metodos)
                    ->values(),
            ],
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | EXAMES
    |--------------------------------------------------------------------------
    */

    public function storeExame(Request $request): JsonResponse
    {
        $dados = $request->validate([
            'tipo' => ['nullable', 'string', 'max:50'],
            'nome' => ['required', 'string', 'max:150'],
            'data' => ['required', 'date_format:Y-m-d'],
            'situacao' => [
                'required',
                Rule::in(['Aguardando', 'Normal', 'Alterado', 'Não sei']),
            ],
            'observacao' => ['nullable', 'string', 'max:255'],
        ]);

        $exame = Exame::create([
            'codUsuario' => $request->user()->codUsuario,
            'tipoExame' => $dados['tipo'] ?? null,
            'nomeExame' => $dados['nome'],
            'dataExame' => $dados['data'],
            'situacaoExame' => $dados['situacao'],
            'observacaoExame' => $dados['observacao'] ?? null,
            'arquivoExame' => null,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Exame cadastrado com sucesso.',
            'item' => $this->saidaExame($exame),
        ], 201);
    }

    public function updateExame(Request $request, int $id): JsonResponse
    {
        $exame = Exame::where('codExame', $id)
            ->where('codUsuario', $request->user()->codUsuario)
            ->firstOrFail();

        $dados = $request->validate([
            'tipo' => ['sometimes', 'nullable', 'string', 'max:50'],
            'nome' => ['sometimes', 'required', 'string', 'max:150'],
            'data' => ['sometimes', 'required', 'date_format:Y-m-d'],
            'situacao' => [
                'sometimes',
                'required',
                Rule::in(['Aguardando', 'Normal', 'Alterado', 'Não sei']),
            ],
            'observacao' => ['sometimes', 'nullable', 'string', 'max:255'],
        ]);

        $mapa = [
            'tipo' => 'tipoExame',
            'nome' => 'nomeExame',
            'data' => 'dataExame',
            'situacao' => 'situacaoExame',
            'observacao' => 'observacaoExame',
        ];

        foreach ($mapa as $campo => $coluna) {
            if (array_key_exists($campo, $dados)) {
                $exame->$coluna = $dados[$campo];
            }
        }

        $exame->save();

        return response()->json([
            'success' => true,
            'message' => 'Exame atualizado com sucesso.',
            'item' => $this->saidaExame($exame->fresh()),
        ]);
    }

    public function destroyExame(Request $request, int $id): JsonResponse
    {
        $exame = Exame::where('codExame', $id)
            ->where('codUsuario', $request->user()->codUsuario)
            ->firstOrFail();

        $exame->delete();

        return response()->json(null, 204);
    }

    private function saidaExame(Exame $e): array
    {
        return [
            'id' => $e->codExame,
            'tipo' => $e->tipoExame,
            'nome' => $e->nomeExame,
            'data' => $e->dataExame,
            'situacao' => $e->situacaoExame,
            'observacao' => $e->observacaoExame,
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | VACINAS
    |--------------------------------------------------------------------------
    */

    public function storeVacina(Request $request): JsonResponse
    {
        $dados = $request->validate([
            'nome' => ['required', 'string', 'max:100'],
            'dose' => ['nullable', 'string', 'max:30'],
            'data' => ['nullable', 'date_format:Y-m-d'],
            'local' => ['nullable', 'string', 'max:150'],
        ]);

        $vacina = Vacina::create([
            'codUsuario' => $request->user()->codUsuario,
            'nomeVacina' => $dados['nome'],
            'doseVacina' => $dados['dose'] ?? null,
            'dataAplicacao' => $dados['data'] ?? null,
            'localVacina' => $dados['local'] ?? null,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Vacina cadastrada com sucesso.',
            'item' => $this->saidaVacina($vacina),
        ], 201);
    }

    public function destroyVacina(Request $request, int $id): JsonResponse
    {
        $vacina = Vacina::where('codVacina', $id)
            ->where('codUsuario', $request->user()->codUsuario)
            ->firstOrFail();

        $vacina->delete();

        return response()->json(null, 204);
    }

    private function saidaVacina(Vacina $v): array
    {
        return [
            'id' => $v->codVacina,
            'nome' => $v->nomeVacina,
            'dose' => $v->doseVacina,
            'data' => $v->dataAplicacao,
            'local' => $v->localVacina,
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | MEDICAMENTOS
    |--------------------------------------------------------------------------
    */

    public function storeMedicamento(Request $request): JsonResponse
    {
        $dados = $request->validate([
            'tipo' => ['required', 'string', 'max:40'],
            'nome' => ['required', 'string', 'max:100'],
            'dosagem' => ['nullable', 'string', 'max:60'],
            'frequencia' => ['nullable', 'string', 'max:120'],
            'horario' => ['nullable', 'date_format:H:i'],
            'lembrete' => ['nullable', 'boolean'],
        ]);

        $medicamento = LembreteRemedio::create([
            'codUsuario' => $request->user()->codUsuario,
            'tipoMedicamento' => $dados['tipo'],
            'nomeLembreteRemedio' => $dados['nome'],
            'dosagemLembreteRemedio' => $dados['dosagem'] ?? null,
            'frequenciaLembreteRemedio' => $dados['frequencia'] ?? null,
            'horarioLembreteRemedio' => $dados['horario'] ?? null,
            'ativo' => $dados['lembrete'] ?? false,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Medicamento cadastrado com sucesso.',
            'item' => $this->saidaMedicamento($medicamento),
        ], 201);
    }

    public function updateMedicamento(Request $request, int $id): JsonResponse
    {
        $medicamento = LembreteRemedio::where(
            'codLembreteRemedio',
            $id
        )
            ->where('codUsuario', $request->user()->codUsuario)
            ->firstOrFail();

        $dados = $request->validate([
            'tipo' => ['sometimes', 'required', 'string', 'max:40'],
            'nome' => ['sometimes', 'required', 'string', 'max:100'],
            'dosagem' => ['sometimes', 'nullable', 'string', 'max:60'],
            'frequencia' => ['sometimes', 'nullable', 'string', 'max:120'],
            'horario' => ['sometimes', 'nullable', 'date_format:H:i'],
            'lembrete' => ['sometimes', 'boolean'],
        ]);

        $mapa = [
            'tipo' => 'tipoMedicamento',
            'nome' => 'nomeLembreteRemedio',
            'dosagem' => 'dosagemLembreteRemedio',
            'frequencia' => 'frequenciaLembreteRemedio',
            'horario' => 'horarioLembreteRemedio',
            'lembrete' => 'ativo',
        ];

        foreach ($mapa as $campo => $coluna) {
            if (array_key_exists($campo, $dados)) {
                $medicamento->$coluna = $dados[$campo];
            }
        }

        $medicamento->save();

        return response()->json([
            'success' => true,
            'message' => 'Medicamento atualizado com sucesso.',
            'item' => $this->saidaMedicamento($medicamento->fresh()),
        ]);
    }

    public function destroyMedicamento(Request $request, int $id): JsonResponse
    {
        $medicamento = LembreteRemedio::where(
            'codLembreteRemedio',
            $id
        )
            ->where('codUsuario', $request->user()->codUsuario)
            ->firstOrFail();

        $medicamento->delete();

        return response()->json(null, 204);
    }

    private function saidaMedicamento(LembreteRemedio $m): array
    {
        return [
            'id' => $m->codLembreteRemedio,
            'tipo' => $m->tipoMedicamento,
            'nome' => $m->nomeLembreteRemedio,
            'dosagem' => $m->dosagemLembreteRemedio,
            'frequencia' => $m->frequenciaLembreteRemedio,
            'horario' => $m->horarioLembreteRemedio
                ? substr((string) $m->horarioLembreteRemedio, 0, 5)
                : null,
            'lembrete' => (bool) $m->ativo,
            'tomadas' => RegistroDoseRemedio::where(
                'codLembreteRemedio',
                $m->codLembreteRemedio
            )
                ->orderBy('dataTomada')
                ->pluck('dataTomada')
                ->map(fn ($data) => (string) $data)
                ->values(),
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | REGISTRO DE DOSES
    |--------------------------------------------------------------------------
    */

    public function alternarTomada(Request $request, int $id): JsonResponse
    {
        $dados = $request->validate([
            'data' => ['required', 'date_format:Y-m-d'],
        ]);

        $medicamento = LembreteRemedio::where(
            'codLembreteRemedio',
            $id
        )
            ->where('codUsuario', $request->user()->codUsuario)
            ->firstOrFail();

        $registro = RegistroDoseRemedio::where(
            'codLembreteRemedio',
            $medicamento->codLembreteRemedio
        )
            ->where('dataTomada', $dados['data'])
            ->first();

        if ($registro) {
            $registro->delete();
            $tomada = false;
        } else {
            RegistroDoseRemedio::create([
                'codLembreteRemedio' => $medicamento->codLembreteRemedio,
                'dataTomada' => $dados['data'],
            ]);

            $tomada = true;
        }

        return response()->json([
            'success' => true,
            'tomada' => $tomada,
            'data' => $dados['data'],
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | DIU E IMPLANTES
    |--------------------------------------------------------------------------
    */

    public function storeMetodoContraceptivo(Request $request): JsonResponse
    {
        $dados = $request->validate([
            'nome' => ['required', 'string', 'max:100'],
            'colocacao' => ['required', 'date_format:Y-m-d'],
            'validade' => [
                'required',
                'date_format:m/Y',
            ],
            'anos' => ['required', 'integer', 'min:1', 'max:99'],
        ]);

        $validade = Carbon::createFromFormat(
            'm/Y',
            $dados['validade']
        )->startOfMonth()->format('Y-m-d');

        $metodo = MetodoContraceptivo::create([
            'codUsuario' => $request->user()->codUsuario,
            'modeloMetodo' => $dados['nome'],
            'dataColocacao' => $dados['colocacao'],
            'anosDuracao' => $dados['anos'],
            'dataValidadeEstimada' => $validade,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Método contraceptivo cadastrado com sucesso.',
            'item' => [
                'id' => $metodo->codMetodoContraceptivo,
                'tipo' => 'DIU',
                'nome' => $metodo->modeloMetodo,
                'colocacao' => $metodo->dataColocacao,
                'validade' => Carbon::parse(
                    $metodo->dataValidadeEstimada
                )->format('m/Y'),
                'anos' => $metodo->anosDuracao,
                'lembrete' => false,
                'tomadas' => [],
            ],
        ], 201);
    }

    public function destroyMetodoContraceptivo(
        Request $request,
        int $id
    ): JsonResponse {
        $metodo = MetodoContraceptivo::where(
            'codMetodoContraceptivo',
            $id
        )
            ->where('codUsuario', $request->user()->codUsuario)
            ->firstOrFail();

        $metodo->delete();

        return response()->json(null, 204);
    }
}
