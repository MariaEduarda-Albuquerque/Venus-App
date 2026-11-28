<?php

use Illuminate\Database\Migrations\Migration;

/**
 * SUBSTITUÍDA. Esta migration criava uma "tbUnidadeSaude" com colunas diferentes
 * das do banco do projeto (latitudeUnidade, ativaUnidade...). Como o banco já tem
 * a tabela tbunidadesaude (latitude, longitude, endereco...), ela era pulada e o
 * mapa quebrava com "Unknown column". Quem cuida agora do Mapa SUS é a migration
 * 2026_10_18_120000_alinha_mapa_sus_ao_banco.php.
 *
 * O arquivo continua aqui só para não bagunçar o histórico de migrations.
 */
return new class extends Migration
{
    public function up(): void
    {
        // intencionalmente vazio
    }

    public function down(): void
    {
        // intencionalmente vazio
    }
};
