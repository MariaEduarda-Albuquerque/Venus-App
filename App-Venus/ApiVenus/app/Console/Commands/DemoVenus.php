<?php

namespace App\Console\Commands;

use Database\Seeders\VenusDemoSeeder;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class DemoVenus extends Command
{
    protected $signature = 'venus:demo';

    protected $description = 'Adiciona dados fictícios opcionais de demonstração, sem alterar registros existentes';

    public function handle(): int
    {
        if ($this->call('venus:instalar') !== self::SUCCESS) {
            return self::FAILURE;
        }

        try {
            DB::transaction(fn () => app(VenusDemoSeeder::class)->run());
            $this->info('Demonstração fictícia criada; repetir o comando não duplica nem atualiza os registros.');
            $this->line('Conta: demo.venus@example.invalid | Senha: VenusDemo!2026');
            $this->line('Segunda conta: amiga.demo.venus@example.invalid | Senha: VenusDemo!2026');

            return self::SUCCESS;
        } catch (\Throwable $erro) {
            $this->error($erro->getMessage());

            return self::FAILURE;
        }
    }
}
