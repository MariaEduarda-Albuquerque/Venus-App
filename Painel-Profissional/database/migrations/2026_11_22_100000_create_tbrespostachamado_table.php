<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Respostas do admin a um chamado de suporte (o profissional lê em Suporte > Meus chamados).
// Existe igual nos dois projetos (mesmo banco): o hasTable evita erro se o outro já a criou.
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('tbRespostaChamado')) {
            return;
        }

        Schema::create('tbRespostaChamado', function (Blueprint $table) {
            $table->id('codResposta');
            $table->unsignedBigInteger('codChamado');
            $table->unsignedBigInteger('codAdmin')->nullable();
            $table->text('mensagemResposta');
            // Lista (JSON) com o caminho dos arquivos anexados; vazio quando não há anexo
            $table->text('anexosResposta')->nullable();
            $table->timestamp('dataResposta')->useCurrent();

            $table->index('codChamado');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tbRespostaChamado');
    }
};
