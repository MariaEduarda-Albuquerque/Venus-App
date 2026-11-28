<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

/**
 * Importa unidades de saúde REAIS (UBS, UPA, CAPS, CRAS, Farmácia Popular) do
 * OpenStreetMap para tbunidadesaude, em volta de QUALQUER ponto do Brasil.
 *
 * Nome e posição são reais; telefone e horário só vêm se alguém cadastrou no OSM.
 * Os serviços NÃO vêm do OSM: unidades novas recebem um padrão por tipo
 * (SERVICOS_PADRAO), que deve ser revisado (ou trocado por dados do CNES).
 * Reimportar é seguro: unidades já existentes (mesmo nome, a ~50 m) só são atualizadas.
 */
class ImportadorUnidadesOsm
{
    public const NOMES_SERVICOS = [
        'Consulta Ginecológica', 'Teste de IST', 'Pré-natal', 'Saúde Mental', 'Vacina', 'Anticoncepção',
    ];

    // servidores públicos do Overpass (o 2º só é usado se o 1º falhar)
    private const ENDPOINTS = [
        'https://overpass-api.de/api/interpreter',
        'https://overpass.kumi.systems/api/interpreter',
    ];

    private const SERVICOS_PADRAO = [
        'UBS' => ['Consulta Ginecológica', 'Teste de IST', 'Pré-natal', 'Vacina', 'Anticoncepção'],
        'CAPS' => ['Saúde Mental'],
        'Farmacia_Popular' => ['Anticoncepção'],
    ];

    /**
     * @return array{novas:int, atualizadas:int}
     * @throws \RuntimeException quando o OpenStreetMap não responde
     */
    public function importar(float $lat, float $lng, float $raioKm, int $timeoutSegundos = 60): array
    {
        $metros = (int) (max(1, min(30, $raioKm)) * 1000);
        // siglas (com limite de palavra, para não pegar "Amazônia"...) e nomes por extenso
        $siglas = '^(UBS|UPA|CAPS|CRAS|USF|ESF|PSF|AMA)([^A-Za-z]|$)';
        $extenso = '^(Unidade B[áa]sica|Unidade de Sa[úu]de|Unidade Sa[úu]de|Centro de Sa[úu]de|Posto de Sa[úu]de|Centro de Aten[çc][ãa]o Psicossocial|Farm[áa]cia Popular)';
        $consulta = "[out:json][timeout:{$timeoutSegundos}];("
            . "nwr[\"name\"~\"{$siglas}\",i](around:{$metros},{$lat},{$lng});"
            . "nwr[\"name\"~\"{$extenso}\",i](around:{$metros},{$lat},{$lng});"
            . ");out center tags;";

        // O PHP corta a requisição em max_execution_time (30 s por padrão): pede mais tempo para a importação.
        @set_time_limit(($timeoutSegundos + 10) * count(self::ENDPOINTS) + 20);

        $resposta = null;
        $ultimoErro = 'sem resposta';
        foreach (self::ENDPOINTS as $endpoint) {
            try {
                $r = Http::timeout($timeoutSegundos + 5)
                    ->withHeaders(['User-Agent' => 'VenusApp/1.0 (venus.saudemulher@gmail.com)'])
                    ->withOptions(['verify' => (bool) config('services.geocodificacao.verificar_ssl', true)])
                    ->asForm()
                    ->post($endpoint, ['data' => $consulta]);
            } catch (\Throwable $e) {
                $ultimoErro = 'Falha de conexão com o Overpass: ' . $e->getMessage();
                continue; // tenta o servidor reserva
            }

            if ($r->ok()) {
                $resposta = $r;
                break;
            }
            $ultimoErro = 'O Overpass respondeu HTTP ' . $r->status();
        }

        if (!$resposta) {
            throw new \RuntimeException($ultimoErro);
        }

        $idServico = $this->garantirServicos();
        $novas = $atualizadas = 0;

        foreach ($resposta->json('elements', []) as $el) {
            $tags = $el['tags'] ?? [];
            $nomeUnidade = trim($tags['name'] ?? '');
            $uLat = $el['lat'] ?? ($el['center']['lat'] ?? null);
            $uLng = $el['lon'] ?? ($el['center']['lon'] ?? null);
            if ($nomeUnidade === '' || $uLat === null || $uLng === null) continue;

            $tipo = $this->tipoPeloNome($nomeUnidade);
            if (!$tipo) continue;

            $campos = [
                'tipoUnidade' => $tipo,
                'endereco' => mb_substr($this->endereco($tags), 0, 255),
                'latitude' => $uLat,
                'longitude' => $uLng,
                'telefone' => mb_substr((string) ($tags['phone'] ?? $tags['contact:phone'] ?? ''), 0, 20) ?: null,
                'ativa' => true,
            ] + $this->horario($tags);

            $nomeUnidade = mb_substr($nomeUnidade, 0, 150);
            $cod = DB::table('tbunidadesaude')
                ->where('nomeUnidade', $nomeUnidade)
                ->whereBetween('latitude', [$uLat - 0.0005, $uLat + 0.0005])
                ->whereBetween('longitude', [$uLng - 0.0005, $uLng + 0.0005])
                ->value('codUnidade');

            if ($cod) {
                DB::table('tbunidadesaude')->where('codUnidade', $cod)->update($campos);
                $atualizadas++;
                continue;
            }

            $cod = DB::table('tbunidadesaude')->insertGetId(['nomeUnidade' => $nomeUnidade] + $campos, 'codUnidade');
            foreach (self::SERVICOS_PADRAO[$tipo] ?? [] as $servico) {
                DB::table('tbunidadeservico')->insert(['codUnidade' => $cod, 'codServico' => $idServico[$servico]]);
            }
            $novas++;
        }

        return ['novas' => $novas, 'atualizadas' => $atualizadas];
    }

    /** @return array<string,int> nomeServico => codServico (cria os que faltarem) */
    private function garantirServicos(): array
    {
        $ids = DB::table('tbservicounidade')->pluck('codServico', 'nomeServico')->all();
        foreach (self::NOMES_SERVICOS as $nome) {
            if (!isset($ids[$nome])) {
                $ids[$nome] = DB::table('tbservicounidade')->insertGetId(['nomeServico' => $nome], 'codServico');
            }
        }
        return $ids;
    }

    private function tipoPeloNome(string $nome): ?string
    {
        return match (true) {
            (bool) preg_match('/^UPA(?![A-Za-z])/iu', $nome) => 'UPA',
            (bool) preg_match('/^(CAPS(?![A-Za-z])|Centro de Aten)/iu', $nome) => 'CAPS',
            (bool) preg_match('/^CRAS(?![A-Za-z])/iu', $nome) => 'CRAS',
            (bool) preg_match('/^Farm[áa]cia Popular/iu', $nome) => 'Farmacia_Popular',
            (bool) preg_match('/^(UBS|USF|ESF|PSF|AMA)(?![A-Za-z])/iu', $nome) => 'UBS',
            (bool) preg_match('/^(Unidade B|Unidade de Sa|Unidade Sa|Centro de Sa|Posto de Sa)/iu', $nome) => 'UBS',
            default => null,
        };
    }

    private function endereco(array $t): string
    {
        $rua = trim(($t['addr:street'] ?? '') . (isset($t['addr:housenumber']) ? ', ' . $t['addr:housenumber'] : ''));
        $partes = array_filter([$rua, $t['addr:suburb'] ?? null, $t['addr:city'] ?? null]);

        return $partes ? implode(' - ', $partes) : 'Endereço não cadastrado no OpenStreetMap';
    }

    /** Converte só os formatos simples de opening_hours; o resto fica sem horário. */
    private function horario(array $t): array
    {
        $vazio = ['abre' => null, 'fecha' => null, 'diasUteis' => true, 'vinteQuatroHoras' => false, 'horarioFuncionamento' => null];
        $oh = trim($t['opening_hours'] ?? '');

        if ($oh === '24/7') {
            return ['vinteQuatroHoras' => true, 'horarioFuncionamento' => '24 horas'] + $vazio;
        }
        if (preg_match('/^(Mo-Fr|Mo-Su)\s+(\d{2}:\d{2})-(\d{2}:\d{2})$/', $oh, $m)) {
            $uteis = $m[1] === 'Mo-Fr';
            return [
                'abre' => $m[2] . ':00',
                'fecha' => $m[3] . ':00',
                'diasUteis' => $uteis,
                'horarioFuncionamento' => "{$m[2]} às {$m[3]}" . ($uteis ? ' (seg a sex)' : ' (todos os dias)'),
            ] + $vazio;
        }

        return $vazio;
    }
}
