<?php

namespace App\Http\Controllers;

use App\Models\UnidadeSaude;
use App\Services\ImportadorUnidadesOsm;
use Illuminate\Database\QueryException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * Mapa SUS: encontra unidades de saúde perto de um ponto (lat/lng) e
 * transforma CEP / endereço digitado em coordenadas.
 *
 * Usa as tabelas do banco do projeto: tbunidadesaude, tbservicounidade,
 * tbunidadeservico e tbavaliacaounidade (lotação).
 */
class UnidadeSaudeController extends Controller
{
    // chave usada pelo app => valor do enum em tbunidadesaude.tipoUnidade
    private const TIPOS = [
        'UBS' => 'UBS',
        'UPA' => 'UPA',
        'CAPS' => 'CAPS',
        'CRAS' => 'CRAS',
        'FARMACIA' => 'Farmacia_Popular',
    ];

    // chave usada pelo app (chips de filtro) => tbservicounidade.nomeServico
    private const SERVICOS = [
        'ginecologica' => 'Consulta Ginecológica',
        'ist' => 'Teste de IST',
        'prenatal' => 'Pré-natal',
        'saude_mental' => 'Saúde Mental',
        'vacina' => 'Vacina',
        'anticoncepcao' => 'Anticoncepção',
    ];

    // tbavaliacaounidade.lotacaoPercebida => (nível numérico, valor devolvido ao app)
    private const LOTACAO_NIVEL = ['livre' => 1, 'moderado' => 2, 'cheio' => 3];
    private const LOTACAO_APP = [1 => 'livre', 2 => 'moderada', 3 => 'cheia'];

    private int $chamadasNominatim = 0;

    // true quando o OpenStreetMap não respondeu nesta requisição (o app mostra um aviso se não houver unidades)
    private bool $importacaoFalhou = false;

    // GET /api/unidades?lat=&lng=&raio=&tipo=&servico=&limite=
    public function index(Request $request)
    {
        $dados = $request->validate([
            'lat' => 'required|numeric|between:-90,90',
            'lng' => 'required|numeric|between:-180,180',
            'raio' => 'nullable|numeric|min:1|max:50',
            'tipo' => 'nullable|string|in:' . implode(',', array_keys(self::TIPOS)),
            'servico' => 'nullable|string|in:' . implode(',', array_keys(self::SERVICOS)),
            'limite' => 'nullable|integer|min:1|max:50',
        ]);

        $lat = (float) $dados['lat'];
        $lng = (float) $dados['lng'];
        $raio = (float) ($dados['raio'] ?? 15);
        $limite = (int) ($dados['limite'] ?? 20);

        // Caixa delimitadora: filtra rápido pelo índice antes de calcular a distância exata.
        $deltaLat = $raio / 111.0;
        $deltaLng = $raio / (111.0 * max(cos(deg2rad($lat)), 0.01));

        // Primeira busca numa região nova: traz as unidades reais do OpenStreetMap para o banco.
        $statusImportacao = $this->garantirArea($lat, $lng, $raio);

        try {
            $consulta = UnidadeSaude::query()
                ->where('ativa', true)
                ->whereBetween('latitude', [$lat - $deltaLat, $lat + $deltaLat])
                ->whereBetween('longitude', [$lng - $deltaLng, $lng + $deltaLng])
                ->selectRaw(
                    'tbunidadesaude.*, (6371 * ACOS(LEAST(1, COS(RADIANS(?)) * COS(RADIANS(latitude))
                        * COS(RADIANS(longitude) - RADIANS(?)) + SIN(RADIANS(?)) * SIN(RADIANS(latitude))))) AS distanciaKm',
                    [$lat, $lng, $lat]
                )
                ->having('distanciaKm', '<=', $raio)
                ->orderBy('distanciaKm');

            if (!empty($dados['tipo'])) {
                $consulta->where('tipoUnidade', self::TIPOS[$dados['tipo']]);
            }
            if (!empty($dados['servico'])) {
                $nomeServico = self::SERVICOS[$dados['servico']];
                $consulta->whereIn('codUnidade', function ($sub) use ($nomeServico) {
                    $sub->select('us.codUnidade')
                        ->from('tbunidadeservico as us')
                        ->join('tbservicounidade as s', 's.codServico', '=', 'us.codServico')
                        ->where('s.nomeServico', $nomeServico);
                });
            }

            $unidades = $consulta->limit($limite)->get();
            $ids = $unidades->pluck('codUnidade')->all();
            $servicos = $this->servicosPorUnidade($ids);
            $lotacoes = $this->lotacaoPorUnidade($ids);
        } catch (QueryException $e) {
            return $this->erroBanco($e);
        }

        $lista = $unidades->map(fn (UnidadeSaude $u) => $this->formatar(
            $u, $servicos[$u->codUnidade] ?? [], $lotacoes[$u->codUnidade] ?? null
        ));

        $resposta = ['total' => $lista->count(), 'unidades' => $lista->values()];
        if ($this->importacaoFalhou && $lista->isEmpty()) {
            $resposta['aviso'] = 'Não consegui atualizar as unidades desta região agora (serviço de mapas fora do ar). Tente de novo em instantes.';
        }
        if (config('app.debug')) {
            $resposta['debug'] = ['importacao' => $statusImportacao];
        }

        return response()->json($resposta);
    }

    // GET /api/unidades/{id}
    public function show(string $id)
    {
        try {
            $unidade = UnidadeSaude::where('ativa', true)->findOrFail($id);
            $servicos = $this->servicosPorUnidade([$unidade->codUnidade]);
            $lotacoes = $this->lotacaoPorUnidade([$unidade->codUnidade]);
        } catch (QueryException $e) {
            return $this->erroBanco($e);
        }

        return response()->json([
            'unidade' => $this->formatar($unidade, $servicos[$unidade->codUnidade] ?? [], $lotacoes[$unidade->codUnidade] ?? null),
        ]);
    }

    // GET /api/geocodificar?q=08031-000   ou   ?q=Av. Paulista, 1000, São Paulo
    public function geocodificar(Request $request)
    {
        $request->validate([
            'q' => 'required|string|min:3|max:200',
            // opcional: posição aproximada de quem busca, usada só para desempatar nomes de rua repetidos
            'lat' => 'nullable|numeric|between:-90,90',
            'lng' => 'nullable|numeric|between:-180,180',
        ]);

        $q = trim($request->query('q'));
        $ehCep = (bool) preg_match('/^\s*\d{5}\s*-?\s*\d{3}\s*$/', $q);
        $vies = (!$ehCep && $request->filled('lat') && $request->filled('lng'))
            ? [round((float) $request->query('lat'), 1), round((float) $request->query('lng'), 1)]
            : null;
        $chave = 'geo:v3:' . md5(mb_strtolower($q) . '|' . ($vies ? implode(',', $vies) : ''));

        if ($guardado = Cache::get($chave)) {
            return response()->json($guardado);
        }

        $tentativas = [];
        $resultado = $ehCep
            ? $this->geocodificarCep(preg_replace('/\D/', '', $q), $tentativas)
            : $this->geocodificarTexto($q, $tentativas, $vies);

        if ($resultado) {
            Cache::put($chave, $resultado, now()->addDays(30));
            return response()->json($resultado);
        }

        // Falha de rede / limite de uso (429) / erro 5xx é diferente de "endereço não existe".
        $servicoFora = collect($tentativas)->contains(fn ($t) => $t['indisponivel']);
        $corpo = $servicoFora
            ? ['message' => 'Não consegui consultar o serviço de endereços agora. Tente de novo em instantes ou use "Usar minha localização".']
            : ['message' => 'Não encontramos esse endereço. Tente o CEP ou o nome da rua e da cidade.'];

        if (config('app.debug')) {
            $corpo['debug'] = $tentativas;
            // se aparecer true mesmo com GEOCODIFICACAO_VERIFICAR_SSL=false no .env, o .env/config novo não foi carregado
            $corpo['verificando_ssl'] = (bool) config('services.geocodificacao.verificar_ssl', true);
        }

        return response()->json($corpo, $servicoFora ? 503 : 404);
    }

    /**
     * Importa (uma vez por "quadrado" de ~11 km) as unidades do OpenStreetMap em volta do ponto
     * buscado, para o mapa funcionar em qualquer lugar do Brasil. Se o OpenStreetMap estiver
     * fora do ar, apenas registra no log e segue com o que já está no banco.
     * Devolve um texto de status (aparece em "debug" quando APP_DEBUG=true).
     * DESLIGADO por padrão (a rede pode bloquear o Overpass e travar a busca). Ligar: MAPA_IMPORTAR_OSM=true no .env.
     */
    private function garantirArea(float $lat, float $lng, float $raio): string
    {
        if (!config('services.mapa.importar_osm', false)) return 'desligada (MAPA_IMPORTAR_OSM=false)';

        $centroLat = round($lat, 1);
        $centroLng = round($lng, 1);
        $chave = "osm:area:v3:{$centroLat}:{$centroLng}";
        if (Cache::has($chave)) return 'área já importada antes (cache)';

        // OpenStreetMap fora do ar há pouco: não trava cada busca esperando de novo (usa o que já está no banco)
        if (Cache::has($chave . ':falha')) {
            $this->importacaoFalhou = true;
            return 'FALHOU há pouco; nova tentativa em instantes';
        }

        $trava = Cache::lock($chave . ':trava', 120);
        if (!$trava->get()) return 'outra importação desta área em andamento';

        try {
            // o quadrado tem até ~8 km do centro até o canto: soma na margem do raio pedido
            $r = app(ImportadorUnidadesOsm::class)->importar($centroLat, $centroLng, min(30, $raio + 8), 25); // 25 s por servidor do Overpass
            $achou = ($r['novas'] + $r['atualizadas']) > 0;
            // área sem nenhuma unidade: tenta de novo em 1 h (pode ter sido instabilidade do OSM)
            // com resultado, vale 7 dias (pega unidades que alguém cadastre depois); sem resultado, tenta de novo em 10 min
            Cache::put($chave, true, $achou ? now()->addDays(7) : now()->addMinutes(10));
            return "importou: {$r['novas']} novas, {$r['atualizadas']} atualizadas ({$r['encontradas']} no OpenStreetMap)";
        } catch (\Throwable $e) {
            Log::warning('Mapa SUS: importação do OpenStreetMap falhou - ' . $e->getMessage());
            $this->importacaoFalhou = true;
            Cache::put($chave . ':falha', true, now()->addMinutes(2));
            return 'FALHOU: ' . Str::limit($e->getMessage(), 200);
        } finally {
            $trava->release();
        }
    }

    /* ---------------- unidades: serviços e lotação ---------------- */

    /** @return array<int, string[]>  codUnidade => chaves de serviço (ex.: ['ist','vacina']) */
    private function servicosPorUnidade(array $ids): array
    {
        if (!$ids) return [];

        $porNome = [];
        foreach (self::SERVICOS as $chave => $nome) {
            $porNome[mb_strtolower($nome)] = $chave;
        }

        $saida = [];
        $linhas = DB::table('tbunidadeservico as us')
            ->join('tbservicounidade as s', 's.codServico', '=', 'us.codServico')
            ->whereIn('us.codUnidade', $ids)
            ->get(['us.codUnidade', 's.nomeServico']);

        foreach ($linhas as $l) {
            // serviço cadastrado à mão por alguém que não está nos chips: devolve o próprio nome
            $saida[$l->codUnidade][] = $porNome[mb_strtolower(trim($l->nomeServico))] ?? $l->nomeServico;
        }

        return $saida;
    }

    /**
     * Lotação = média das últimas avaliações (até 10, dos últimos 7 dias) em tbavaliacaounidade.
     * @return array<int, string>  codUnidade => 'livre' | 'moderada' | 'cheia' (sem avaliação = ausente)
     */
    private function lotacaoPorUnidade(array $ids): array
    {
        if (!$ids) return [];

        $recentes = DB::table('tbavaliacaounidade')
            ->whereIn('codUnidade', $ids)
            ->where('dataAvaliacao', '>=', now()->subDays(7))
            ->orderByDesc('dataAvaliacao')
            ->get(['codUnidade', 'lotacaoPercebida']);

        $niveis = [];
        foreach ($recentes as $r) {
            $n = self::LOTACAO_NIVEL[$r->lotacaoPercebida] ?? null;
            if ($n !== null && count($niveis[$r->codUnidade] ?? []) < 10) {
                $niveis[$r->codUnidade][] = $n;
            }
        }

        $saida = [];
        foreach ($niveis as $cod => $lista) {
            $media = (int) round(array_sum($lista) / count($lista));
            $saida[$cod] = self::LOTACAO_APP[max(1, min(3, $media))];
        }

        return $saida;
    }

    private function formatar(UnidadeSaude $u, array $servicos, ?string $lotacao): array
    {
        $horario = $u->horarioFuncionamento
            ?: ($u->vinteQuatroHoras
                ? '24 horas'
                : ($u->abre && $u->fecha
                    ? substr($u->abre, 0, 5) . ' às ' . substr($u->fecha, 0, 5) . ($u->diasUteis ? ' (seg a sex)' : ' (todos os dias)')
                    : null));

        return [
            'id' => $u->codUnidade,
            'nome' => $u->nomeUnidade,
            'tipo' => array_search($u->tipoUnidade, self::TIPOS, true) ?: $u->tipoUnidade,
            'endereco' => $u->endereco,
            'telefone' => $u->telefone,
            'lat' => $u->latitude,
            'lng' => $u->longitude,
            'distanciaKm' => isset($u->distanciaKm) ? round((float) $u->distanciaKm, 1) : null,
            'abertaAgora' => $u->abertaAgora(),
            'horario' => $horario,
            'lotacao' => $lotacao,
            'servicos' => $servicos,
        ];
    }

    private function erroBanco(QueryException $e)
    {
        Log::error('Mapa SUS: erro no banco - ' . $e->getMessage());

        $semConexao = str_contains($e->getMessage(), '[2002]') || str_contains($e->getMessage(), 'refused');
        $dica = $semConexao
            ? 'Não consegui falar com o banco de dados. Confira se o MySQL está ligado.'
            : 'Erro ao consultar as unidades. Rode "php artisan migrate" e "php artisan db:seed --class=UnidadeSaudeSeeder".';

        $corpo = ['message' => $dica];
        if (config('app.debug')) {
            $corpo['debug'] = Str::limit($e->getMessage(), 300);
        }

        return response()->json($corpo, 500);
    }

    /* ---------------- geocodificação ---------------- */

    private function geocodificarCep(string $cep, array &$tentativas): ?array
    {
        $rua = $bairro = $cidade = $uf = null;

        // 1) AwesomeAPI já devolve latitude/longitude do CEP.
        $a = $this->consultar('awesomeapi', "https://cep.awesomeapi.com.br/json/{$cep}", [], $tentativas);
        if (is_array($a) && is_numeric($a['lat'] ?? null) && is_numeric($a['lng'] ?? null)) {
            return [
                'lat' => (float) $a['lat'],
                'lng' => (float) $a['lng'],
                'rotulo' => $this->rotulo([$a['address'] ?? null, $a['district'] ?? null, $a['city'] ?? null], $a['state'] ?? null),
            ];
        }
        if (is_array($a) && !empty($a['city'])) {
            [$rua, $bairro, $cidade, $uf] = [$a['address'] ?? null, $a['district'] ?? null, $a['city'], $a['state'] ?? null];
        }

        // 2) BrasilAPI (v2 traz coordenadas quando conhece o CEP).
        $b = $this->consultar('brasilapi', "https://brasilapi.com.br/api/cep/v2/{$cep}", [], $tentativas);
        if (is_array($b)) {
            $coord = $b['location']['coordinates'] ?? [];
            if (is_numeric($coord['latitude'] ?? null) && is_numeric($coord['longitude'] ?? null)) {
                return [
                    'lat' => (float) $coord['latitude'],
                    'lng' => (float) $coord['longitude'],
                    'rotulo' => $this->rotulo([$b['street'] ?? null, $b['neighborhood'] ?? null, $b['city'] ?? null], $b['state'] ?? null),
                ];
            }
            if (!$cidade && !empty($b['city'])) {
                [$rua, $bairro, $cidade, $uf] = [$b['street'] ?? null, $b['neighborhood'] ?? null, $b['city'], $b['state'] ?? null];
            }
        }

        // 3) ViaCEP só para descobrir rua/bairro/cidade.
        if (!$cidade) {
            $v = $this->consultar('viacep', "https://viacep.com.br/ws/{$cep}/json/", [], $tentativas);
            if (is_array($v) && empty($v['erro']) && !empty($v['localidade'])) {
                [$rua, $bairro, $cidade, $uf] = [$v['logradouro'] ?? null, $v['bairro'] ?? null, $v['localidade'], $v['uf'] ?? null];
            }
        }

        if (!$cidade) return null;

        // 4) Com o endereço em texto, pergunta ao OpenStreetMap: rua → bairro → cidade.
        $final = ', ' . trim($cidade . ' ' . ($uf ?? '')) . ', Brasil';
        $niveis = array_filter([
            $rua ? [$rua . $final, $this->rotulo([$rua, $bairro, $cidade], $uf)] : null,
            $bairro ? [$bairro . $final, $this->rotulo([$bairro, $cidade], $uf)] : null,
            [trim($cidade . ' ' . ($uf ?? '')) . ', Brasil', $this->rotulo([$cidade], $uf)],
        ]);

        foreach ($niveis as [$consulta, $rotulo]) {
            if ($achou = $this->nominatim($consulta, $rotulo, $tentativas)) return $achou;
        }

        return null;
    }

    private function geocodificarTexto(string $q, array &$tentativas, ?array $vies = null): ?array
    {
        // Com a posição de quem busca, prefere resultados perto dela (ex.: "Avenida Flamingo" da sua cidade).
        return $this->nominatim($q . ', Brasil', $q, $tentativas, $vies)
            ?? $this->nominatim($q . ', Brasil', $q, $tentativas);
    }

    private function nominatim(string $consulta, string $rotulo, array &$tentativas, ?array $vies = null): ?array
    {
        // A política do Nominatim pede no máximo 1 requisição por segundo.
        if ($this->chamadasNominatim++ > 0) usleep(1100000);

        $parametros = ['q' => $consulta, 'format' => 'jsonv2', 'limit' => 1, 'countrycodes' => 'br'];
        if ($vies) {
            // viewbox = esquerda,topo,direita,base (~±0,5° ≈ 55 km); bounded=0 só dá preferência, não restringe
            $parametros['viewbox'] = ($vies[1] - 0.5) . ',' . ($vies[0] + 0.5) . ',' . ($vies[1] + 0.5) . ',' . ($vies[0] - 0.5);
            $parametros['bounded'] = 0;
        }
        $json = $this->consultar('nominatim', 'https://nominatim.openstreetmap.org/search', $parametros, $tentativas);

        $primeiro = is_array($json) ? ($json[0] ?? null) : null;
        if (!is_array($primeiro) || !isset($primeiro['lat'], $primeiro['lon'])) return null;

        return ['lat' => (float) $primeiro['lat'], 'lng' => (float) $primeiro['lon'], 'rotulo' => $rotulo];
    }

    private function rotulo(array $partes, ?string $uf): string
    {
        $texto = implode(', ', array_filter($partes));
        return $uf ? $texto . ' - ' . $uf : $texto;
    }

    private function http(): PendingRequest
    {
        return Http::timeout(8)
            ->connectTimeout(5)
            ->acceptJson()
            ->withHeaders(['User-Agent' => 'VenusApp/1.0 (venus.saudemulher@gmail.com)'])
            ->withOptions(['verify' => (bool) config('services.geocodificacao.verificar_ssl', true)])
            // tenta de novo só quando é falha de conexão, 429 ou erro 5xx (não repete "CEP não existe")
            ->retry(2, 400, function ($e) {
                if ($e instanceof ConnectionException) return true;
                return $e instanceof RequestException
                    && ($e->response->status() === 429 || $e->response->serverError());
            }, false);
    }

    /**
     * GET que nunca lança exceção: devolve o JSON ou null e registra o motivo em $tentativas
     * (aparece em "debug" na resposta com APP_DEBUG=true e em storage/logs/laravel.log).
     */
    private function consultar(string $fonte, string $url, array $params, array &$tentativas): ?array
    {
        try {
            $resposta = $this->http()->get($url, $params);
        } catch (\Throwable $e) {
            $tentativas[] = ['fonte' => $fonte, 'erro' => Str::limit($e->getMessage(), 200), 'indisponivel' => true];
            Log::warning("Geocodificação [{$fonte}] falhou: " . $e->getMessage());
            return null;
        }

        if (!$resposta->ok()) {
            // 404/400 = "não conheço esse CEP"; 429/5xx = serviço com problema.
            $indisponivel = $resposta->status() === 429 || $resposta->status() >= 500;
            $tentativas[] = ['fonte' => $fonte, 'erro' => 'HTTP ' . $resposta->status(), 'indisponivel' => $indisponivel];
            if ($indisponivel) Log::warning("Geocodificação [{$fonte}] respondeu HTTP " . $resposta->status());
            return null;
        }

        $json = $resposta->json();
        return is_array($json) ? $json : null;
    }
}
