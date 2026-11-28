<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

// php artisan db:seed --class=PainelProfissionalSeeder
// Popula todas as telas do Painel do Profissional para o profissional 1.
class PainelProfissionalSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            TbprofissionalsaudeTableSeeder::class, // profissional 1 (login, perfil, configurações)
            ConteudoSeeder::class,                 // categorias e formatos (inclui Campanha)
            DataSaudeSeeder::class,                // Agenda (calendário de datas de saúde)
            ConteudosProfissionalSeeder::class,    // Painel, Conteúdos, Publicações, Feedback, Relatórios
            ConsultasProfissionalSeeder::class,    // Editar consulta
        ]);
    }
}
