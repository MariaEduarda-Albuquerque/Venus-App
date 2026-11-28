<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Chamados de suporte: o profissional abre (Suporte > Fale com a equipe) e o painel admin atende.
// Mesma tabela do projeto admin (mesmo banco): o hasTable evita erro se o admin já a tiver criado.
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('tbChamadoSuporte')) {
            return;
        }

        Schema::create('tbChamadoSuporte', function (Blueprint $table) {
            $table->id('codChamado');
            $table->foreignId('codProfissionalSaude')->nullable()->constrained('tbprofissionalsaude', 'codProfissionalSaude')->nullOnDelete();
            $table->string('assuntoChamado', 150);
            $table->text('descricaoChamado');
            $table->string('anexoChamado', 255)->default('');
            $table->enum('statusChamado', ['Aberto', 'Em atendimento', 'Resolvido'])->default('Aberto');
            $table->timestamp('dataAbertura')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tbChamadoSuporte');
    }
};
