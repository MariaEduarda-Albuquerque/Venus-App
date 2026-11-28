<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class LimparBanco extends Command
{
    protected $signature = 'db:limpar {--seed : Roda os seeders depois}';
    protected $description = 'Esvazia todas as tabelas sem apagá-las';

   public function handle()
{
    if (!$this->confirm('Isso apaga TODOS os dados. Continuar?')) {
        return;
    }

    Schema::disableForeignKeyConstraints();

    $tabelas = DB::select("SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'");

    foreach ($tabelas as $t) {
        $nome = array_values((array) $t)[0];

        if ($nome === 'migrations') {
            continue;
        }

        try {
            DB::table($nome)->truncate();
            $this->line("Limpa: $nome");
        } catch (\Throwable $e) {
            $this->warn("Ignorada: $nome (" . $e->getMessage() . ")");
        }
    }

    Schema::enableForeignKeyConstraints();

    if ($this->option('seed')) {
        $this->call('db:seed');
    }

    $this->info('Banco limpo.');
}
}