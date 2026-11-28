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
        if (Schema::hasTable('tbtipoconteudo')) {
            return;
        }

>>>>>>> bd1144e (atualiza tudo)
        Schema::create('tbtipoconteudo', function (Blueprint $table) {
            $table->id('codTipoConteudo');
            $table->string('descricaoTipoConteudo', 60);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbtipoconteudo');
    }
};