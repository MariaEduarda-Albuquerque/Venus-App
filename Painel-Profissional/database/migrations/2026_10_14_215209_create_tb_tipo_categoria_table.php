<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
<<<<<<< HEAD
=======
        // Tabela compartilhada com o painel admin (mesmo banco): se ele já criou, não cria de novo.
        if (Schema::hasTable('tbtipocategoria')) {
            return;
        }

>>>>>>> bd1144e (atualiza tudo)
        Schema::create('tbtipocategoria', function (Blueprint $table) {
            $table->id('codTipoCategoria');
            $table->string('nomeTipoCategoria', 60);
            $table->string('descricaoTipoCategoria', 255)->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbtipocategoria');
    }
};