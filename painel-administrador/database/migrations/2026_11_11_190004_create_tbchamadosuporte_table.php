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
        // Tabela compartilhada com o site do profissional (mesmo banco): se ele já criou, não cria de novo.
        if (Schema::hasTable('tbChamadoSuporte')) {
            return;
        }

        Schema::create('tbChamadoSuporte', function (Blueprint $table) {
            $table->id('codChamado');
            $table->foreignId('codProfissionalSaude')->nullable()->constrained('tbProfissionalSaude', 'codProfissionalSaude')->nullOnDelete();
            $table->string('assuntoChamado', 150);
            $table->text('descricaoChamado');
            $table->string('anexoChamado', 255);
            $table->enum('statusChamado', ['Aberto', 'Em atendimento', 'Resolvido'])->default('Aberto');
            $table->timestamp('dataAbertura')->useCurrent();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tbChamadoSuporte');
    }
};
