<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     * A ordem importa: chamados dependem dos profissionais. Denúncias não são semeadas: vêm só do banco.
     */
    public function run(): void
    {
        $this->call([
            AdminSeeder::class,
            UsuariaSeeder::class,
            ProfissionalSeeder::class,
            ChamadoSeeder::class,
            ConteudoBaseSeeder::class,
            ConteudoProfissionalSeeder::class,
        ]);
    }
}
