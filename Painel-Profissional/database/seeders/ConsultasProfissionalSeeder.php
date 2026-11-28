<?php

namespace Database\Seeders;

use App\Models\AvaliacaoConsulta;
use App\Models\Consulta;
use App\Models\User;
use App\Models\Usuario;
use Carbon\Carbon;
use Database\Seeders\Concerns\UsaColunasExistentes;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

// php artisan db:seed --class=ConsultasProfissionalSeeder
//
// Alimenta a tela "Editar consulta" (lista de atendimentos do profissional 1):
// próximos atendimentos, dúvida rápida, cancelado e um histórico de encerrados.
class ConsultasProfissionalSeeder extends Seeder
{
    use UsaColunasExistentes;

    private const PROFISSIONAL = 1;

    public function run(): void
    {
        if (!User::find(self::PROFISSIONAL)) {
            throw new \RuntimeException('Profissional ' . self::PROFISSIONAL . ' não existe. Rode antes o TbprofissionalsaudeTableSeeder.');
        }

        $nomes = ['Ana Beatriz', 'Juliana Santos', 'Mariana Lima', 'Helena Souza', 'Camila Ferreira'];
        $usuarias = [];
        foreach ($nomes as $i => $nome) {
            $usuarias[] = Usuario::firstOrCreate(['emailUsuario' => 'paciente' . $i . '.demo@venus.test'], [
                'nomeUsuario' => $nome,
                'senhaUsuario' => Hash::make('12345678'),
                'dataNascimentoUsuario' => '1994-06-20',
            ]);
        }

        $hoje = Carbon::now('America/Sao_Paulo')->startOfDay();

        // [paciente, dias a partir de hoje (negativo = passado), hora, tipo, status, nota, histórico]
        $atendimentos = [
            // próximos
            [0, 1, '09:00', 'agendada', 'aguardando', null, null],
            [1, 1, '14:30', 'duvida_rapida', 'aguardando', null, null],
            [2, 2, '10:00', 'agendada', 'aguardando', null, null],
            [3, 4, '15:00', 'agendada', 'aguardando', null, null],
            [4, 6, '11:00', 'duvida_rapida', 'aguardando', null, null],
            // cancelado
            [2, 3, '16:00', 'agendada', 'cancelada', null, null],
            // encerrados (histórico)
            [0, -3, '09:00', 'agendada', 'encerrada', 5, 'Orientação sobre saúde menstrual. Paciente vai registrar o ciclo e retornar.'],
            [1, -5, '12:00', 'duvida_rapida', 'encerrada', 5, 'Dúvida sobre método contraceptivo. Explicadas as opções disponíveis.'],
            [2, -8, '15:30', 'agendada', 'encerrada', 4, 'Acompanhamento de ciclo irregular. Solicitados exames de rotina.'],
            [3, -15, '10:00', 'agendada', 'encerrada', 5, 'Retorno com exames. Resultados dentro do esperado.'],
            [4, -40, '10:00', 'agendada', 'encerrada', 5, 'Primeira consulta. Anamnese e orientações gerais.'],
            [0, -120, '10:00', 'agendada', 'encerrada', 5, 'Consulta de rotina e orientação sobre prevenção.'],
        ];

        foreach ($atendimentos as [$p, $dias, $hora, $tipo, $status, $nota, $historico]) {
            $quando = $hoje->copy()->addDays($dias)->format('Y-m-d') . ' ' . $hora . ':00';

            $consulta = Consulta::firstOrNew([
                'codUsuario' => $usuarias[$p]->codUsuario,
                'codProfissionalSaude' => self::PROFISSIONAL,
                'dataHoraAgendada' => $quando,
            ]);

            $this->gravar($consulta, [
                'codUsuario' => $usuarias[$p]->codUsuario,
                'codProfissionalSaude' => self::PROFISSIONAL,
                'dataHoraAgendada' => $quando,
                'nomeConsulta' => 'Atendimento - ' . $usuarias[$p]->nomeUsuario,
                'tipoConsulta' => $tipo,
                'statusConsulta' => $status,
                'historicoConsulta' => $historico,
            ]);

            if ($nota !== null && class_exists(AvaliacaoConsulta::class)) {
                AvaliacaoConsulta::firstOrCreate(['codConsulta' => $consulta->codConsulta], ['nota' => $nota]);
            }
        }
    }
}
