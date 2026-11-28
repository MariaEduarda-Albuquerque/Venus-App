<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Histórico das ações do administrador (aparece em "Atividade recente" no perfil)
    public function up(): void
    {
        Schema::create('tbAtividadeAdmin', function (Blueprint $table) {
            $table->id('codAtividade');
            $table->foreignId('codAdmin')->constrained('tbadmin', 'codAdmin')->cascadeOnDelete();
            $table->string('tituloAtividade', 120);
            $table->string('detalheAtividade', 255)->nullable();
            $table->timestamp('dataAtividade')->useCurrent();

            $table->index(['codAdmin', 'dataAtividade']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tbAtividadeAdmin');
    }
};
