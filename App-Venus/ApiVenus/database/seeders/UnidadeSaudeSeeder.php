<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * DADOS DE EXEMPLO do Mapa SUS (para desenvolver e apresentar o TCC).
 * Nomes, endereços e telefones são FICTÍCIOS; só as coordenadas ficam em regiões
 * reais de São Paulo (zona leste, sul, norte, oeste e centro). Antes de publicar,
 * troque por dados oficiais (CNES/DataSUS ou lista da prefeitura).
 *
 * Grava nas tabelas que já existem no banco: tbservicounidade, tbunidadesaude,
 * tbunidadeservico e (lotação) tbavaliacaounidade. Pode rodar várias vezes:
 *
 *   php artisan db:seed --class=UnidadeSaudeSeeder
 *
 * As avaliações de lotação precisam de pelo menos 1 usuária em tbusuario
 * (usa a primeira); sem usuária, as unidades aparecem com lotação "sem dados".
 */
class UnidadeSaudeSeeder extends Seeder
{
    private const MARCA_SEED = 'seed-demo';

    public function run(): void
    {
        $servicos = [
            'ginecologica' => 'Consulta Ginecológica',
            'ist' => 'Teste de IST',
            'prenatal' => 'Pré-natal',
            'saude_mental' => 'Saúde Mental',
            'vacina' => 'Vacina',
            'anticoncepcao' => 'Anticoncepção',
        ];

        $idServico = [];
        foreach ($servicos as $chave => $nome) {
            $idServico[$chave] = DB::table('tbservicounidade')->where('nomeServico', $nome)->value('codServico')
                ?? DB::table('tbservicounidade')->insertGetId(['nomeServico' => $nome], 'codServico');
        }

        $todos = array_keys($servicos);
        $ginec = ['ginecologica', 'ist', 'prenatal', 'vacina', 'anticoncepcao'];

        // nome, tipo, endereço, lat, lng, telefone, abre, fecha, seg-sex?, 24h?, serviços, lotação
        $unidades = [
            // --- zona leste (São Miguel / Itaquera / Guaianases) ---
            ['UBS Jardim Esperança', 'UBS', 'Rua das Acácias, 120 - Jardim Esperança, São Paulo/SP', -23.5230, -46.4270, '(11) 5555-0101', '07:00', '19:00', true, false, $todos, 'moderado'],
            ['UPA Vila Nova Leste', 'UPA', 'Av. Principal, 1200 - Vila Nova, São Paulo/SP', -23.5040, -46.4020, '(11) 5555-0102', null, null, false, true, ['ist', 'vacina'], 'livre'],
            ['UBS Jardim Helena', 'UBS', 'Rua dos Ipês, 45 - Jardim Helena, São Paulo/SP', -23.4980, -46.4260, '(11) 5555-0103', '07:00', '18:00', true, false, $ginec, 'livre'],
            ['CAPS Esperança', 'CAPS', 'Rua da Paz, 300 - Jardim Esperança, São Paulo/SP', -23.5105, -46.4390, '(11) 5555-0104', '08:00', '18:00', true, false, ['saude_mental'], 'moderado'],
            ['CRAS Vila Jacuí', 'CRAS', 'Rua Solidariedade, 77 - Vila Jacuí, São Paulo/SP', -23.5300, -46.4040, '(11) 5555-0105', '08:00', '17:00', true, false, [], 'livre'],
            ['Farmácia Popular São Miguel', 'Farmacia_Popular', 'Av. Central, 500 - São Miguel Paulista, São Paulo/SP', -23.4920, -46.4440, '(11) 5555-0106', '08:00', '20:00', false, false, ['anticoncepcao'], 'livre'],
            ['UBS Parque Verde', 'UBS', 'Rua das Palmeiras, 910 - Parque Verde, São Paulo/SP', -23.5560, -46.4150, '(11) 5555-0107', '07:00', '19:00', true, false, $todos, 'cheio'],
            ['UBS Itaquera Norte', 'UBS', 'Rua do Comércio, 210 - Itaquera, São Paulo/SP', -23.5400, -46.4560, '(11) 5555-0108', '07:00', '17:00', true, false, $ginec, 'moderado'],

            // --- zona sul ---
            ['UBS Jardim das Flores', 'UBS', 'Rua das Rosas, 120 - Jardim das Flores, São Paulo/SP', -23.6742, -46.7001, '(11) 5555-0201', '07:00', '19:00', true, false, $todos, 'moderado'],
            ['UBS Vila Sul', 'UBS', 'Av. Sul, 850 - Vila Sul, São Paulo/SP', -23.6811, -46.7120, '(11) 5555-0202', '07:00', '18:00', true, false, $ginec, 'livre'],
            ['UPA Capão Novo', 'UPA', 'Av. Capão, 1200 - Capão Novo, São Paulo/SP', -23.6790, -46.7088, '(11) 5555-0203', null, null, false, true, ['ist', 'vacina'], 'cheio'],
            ['CAPS Zona Sul', 'CAPS', 'Rua da Esperança, 300 - Jardim das Flores, São Paulo/SP', -23.6700, -46.7040, '(11) 5555-0204', '08:00', '18:00', true, false, ['saude_mental'], 'moderado'],
            ['CRAS Vila Sul', 'CRAS', 'Rua Solidariedade, 77 - Vila Sul, São Paulo/SP', -23.6835, -46.7155, '(11) 5555-0205', '08:00', '17:00', true, false, [], 'livre'],
            ['Farmácia Popular Santo Amaro', 'Farmacia_Popular', 'Av. Central, 500 - Santo Amaro, São Paulo/SP', -23.6760, -46.6900, '(11) 5555-0206', '08:00', '20:00', false, false, ['anticoncepcao'], 'livre'],

            // --- centro, norte e oeste ---
            ['UBS República', 'UBS', 'Rua do Centro, 100 - República, São Paulo/SP', -23.5430, -46.6420, '(11) 5555-0301', '07:00', '19:00', true, false, $todos, 'moderado'],
            ['UPA Brás', 'UPA', 'Av. Rangel, 800 - Brás, São Paulo/SP', -23.5460, -46.6190, '(11) 5555-0302', null, null, false, true, ['ist', 'vacina'], 'cheio'],
            ['UBS Freguesia do Ó', 'UBS', 'Rua Norte, 450 - Freguesia do Ó, São Paulo/SP', -23.4830, -46.6960, '(11) 5555-0303', '07:00', '18:00', true, false, $ginec, 'livre'],
            ['CAPS Brasilândia', 'CAPS', 'Rua Serra, 60 - Brasilândia, São Paulo/SP', -23.4590, -46.6870, '(11) 5555-0304', '08:00', '18:00', true, false, ['saude_mental'], 'livre'],
            ['UBS Butantã', 'UBS', 'Rua Oeste, 330 - Butantã, São Paulo/SP', -23.5700, -46.7230, '(11) 5555-0305', '07:00', '19:00', true, false, $todos, 'moderado'],
            ['CRAS Pirituba', 'CRAS', 'Rua Acolhida, 15 - Pirituba, São Paulo/SP', -23.4900, -46.7270, '(11) 5555-0306', '08:00', '17:00', true, false, [], 'livre'],
        ];

        // Avaliações de lotação precisam de uma usuária existente (FK em tbusuario).
        $usuaria = DB::table('tbusuario')->orderBy('codUsuario')->value('codUsuario');
        if (!$usuaria) {
            $this->command?->warn('Nenhuma usuária em tbusuario: unidades criadas sem avaliações de lotação.');
        }

        foreach ($unidades as [$nome, $tipo, $endereco, $lat, $lng, $tel, $abre, $fecha, $uteis, $h24, $chavesServicos, $lotacao]) {
            $campos = [
                'tipoUnidade' => $tipo,
                'endereco' => $endereco,
                'latitude' => $lat,
                'longitude' => $lng,
                'telefone' => $tel,
                'horarioFuncionamento' => $h24
                    ? '24 horas'
                    : substr($abre, 0, 5) . ' às ' . substr($fecha, 0, 5) . ($uteis ? ' (seg a sex)' : ' (todos os dias)'),
                'abre' => $abre,
                'fecha' => $fecha,
                'diasUteis' => $uteis,
                'vinteQuatroHoras' => $h24,
                'ativa' => true,
            ];

            $cod = DB::table('tbunidadesaude')->where('nomeUnidade', $nome)->value('codUnidade');
            if ($cod) {
                DB::table('tbunidadesaude')->where('codUnidade', $cod)->update($campos);
            } else {
                $cod = DB::table('tbunidadesaude')->insertGetId(['nomeUnidade' => $nome] + $campos, 'codUnidade');
            }

            DB::table('tbunidadeservico')->where('codUnidade', $cod)->delete();
            foreach ($chavesServicos as $chave) {
                DB::table('tbunidadeservico')->insert(['codUnidade' => $cod, 'codServico' => $idServico[$chave]]);
            }

            if ($usuaria) {
                DB::table('tbavaliacaounidade')
                    ->where('codUnidade', $cod)->where('comentario', self::MARCA_SEED)->delete();

                foreach ([5, 4, 4] as $nota) {
                    DB::table('tbavaliacaounidade')->insert([
                        'codUnidade' => $cod,
                        'codUsuario' => $usuaria,
                        'nota' => $nota,
                        'lotacaoPercebida' => $lotacao,
                        'comentario' => self::MARCA_SEED,
                        'dataAvaliacao' => now()->toDateTimeString(),
                    ]);
                }
            }
        }
    }
}
