<?php

namespace App\Console\Commands;

use App\Services\ImportadorUnidadesOsm;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

/**
 * Importação MANUAL (opcional). O app já importa sozinho a área de quem busca
 * (ver UnidadeSaudeController::garantirArea); use este comando para pré-carregar
 * uma região ou testar a conexão com o OpenStreetMap.
 *
 *   php artisan unidades:importar -23.5145 -46.4195 --raio=15 --limpar-demo
 */
class ImportarUnidadesOsm extends Command
{
    protected $signature = 'unidades:importar
                            {lat : Latitude do centro (ex.: -23.5145)}
                            {lng : Longitude do centro (ex.: -46.4195)}
                            {--raio=15 : Raio em km (1 a 30)}
                            {--limpar-demo : Apaga antes as unidades de exemplo do UnidadeSaudeSeeder}';

    protected $description = 'Importa UBS, UPA, CAPS, CRAS e Farmácia Popular do OpenStreetMap';

    public function handle(ImportadorUnidadesOsm $importador): int
    {
        if ($this->option('limpar-demo')) {
            // as unidades do seeder têm telefone fictício (11) 5555-xxxx
            $n = DB::table('tbunidadesaude')->where('telefone', 'like', '(11) 5555-%')->delete();
            $this->info("Unidades de exemplo removidas: {$n}");
        }

        $this->info('Consultando o OpenStreetMap...');
        try {
            $r = $importador->importar((float) $this->argument('lat'), (float) $this->argument('lng'), (float) $this->option('raio'));
        } catch (\RuntimeException $e) {
            $this->error($e->getMessage());
            $this->line('Se for "cURL error 60", veja GEOCODIFICACAO_VERIFICAR_SSL / curl.cainfo no LEIA-ME.');
            return self::FAILURE;
        }

        $this->info("Pronto: {$r['novas']} novas, {$r['atualizadas']} atualizadas.");
        return self::SUCCESS;
    }
}
