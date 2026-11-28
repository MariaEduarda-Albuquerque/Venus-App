<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Chamados enviados pelo profissional em "Fale com a equipe" (lidos na página de suporte do adm).
return new class extends Migration
{
    public function up(): void
    {
        // Se a tabela já existir (criada à mão pelo .sql ou pelo projeto do adm), não recria.
        if (Schema::hasTable('tbchamadosuporte')) {
            return;
        }

        Schema::create('tbchamadosuporte', function (Blueprint $table) {
            $table->id('codChamado');
            $table->unsignedBigInteger('codProfissionalSaude');
            $table->text('descricaoChamado');
            $table->string('statusChamado', 20)->default('aberto');
            $table->timestamp('dataCriacao')->useCurrent();

            $table->index(['codProfissionalSaude', 'statusChamado'], 'idx_chamado_profissional_status');
            $table->foreign('codProfissionalSaude')->references('codProfissionalSaude')->on('tbprofissionalsaude')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tbchamadosuporte');
    }
};
