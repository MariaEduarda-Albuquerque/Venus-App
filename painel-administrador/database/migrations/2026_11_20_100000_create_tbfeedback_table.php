<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tbfeedback', function (Blueprint $table) {
            $table->id('codFeedback');

            // Quem enviou: uma usuária OU um profissional. Os dois vazios = feedback anônimo.
            $table->foreignId('codUsuario')->nullable()->constrained('tbUsuario', 'codUsuario')->nullOnDelete();
            $table->foreignId('codProfissionalSaude')->nullable()->constrained('tbProfissionalSaude', 'codProfissionalSaude')->nullOnDelete();

            $table->string('assuntoFeedback', 150);
            $table->text('mensagemFeedback');

            // Pendente = ninguém tratou; Respondido = resposta enviada por e-mail;
            // Analisado = feedback anônimo que o admin só marcou como lido
            $table->enum('statusFeedback', ['Pendente', 'Respondido', 'Analisado'])->default('Pendente');
            $table->text('respostaFeedback')->nullable();
            $table->timestamp('dataResposta')->nullable();
            $table->foreignId('codAdmin')->nullable()->constrained('tbAdmin', 'codAdmin')->nullOnDelete();

            $table->timestamp('dataEnvio')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tbfeedback');
    }
};
