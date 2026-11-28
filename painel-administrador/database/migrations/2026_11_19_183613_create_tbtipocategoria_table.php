
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Tabela compartilhada com o site do profissional (mesmo banco): se ele já criou, não cria de novo.
        if (Schema::hasTable('tbtipocategoria')) {
            return;
        }

        Schema::create('tbtipocategoria', function (Blueprint $table) {
            $table->id('codTipoCategoria');
            $table->string('nomeTipoCategoria', 60);
            $table->string('descricaoTipoCategoria', 255)->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tbtipocategoria');
    }
};
