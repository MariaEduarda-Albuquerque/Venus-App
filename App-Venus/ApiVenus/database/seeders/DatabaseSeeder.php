<?php

namespace Database\Seeders;

// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // \App\Models\User::factory(10)->create();

        // Dados de exemplo do Mapa SUS (troque por dados oficiais antes de publicar)
        $this->call(UnidadeSaudeSeeder::class);

        // Publicações, comentários, apoios e denúncias de exemplo da Comunidade
        $this->call(ComunidadeSeeder::class);

        // Artigos de exemplo publicados pelo administrador
        $this->call(ConteudoAdminSeeder::class);

        // \App\Models\User::factory()->create([
        //     'name' => 'Test User',
        //     'email' => 'test@example.com',
        // ]);
    }
}
