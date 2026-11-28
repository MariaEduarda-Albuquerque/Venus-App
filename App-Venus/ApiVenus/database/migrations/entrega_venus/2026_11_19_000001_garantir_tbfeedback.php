<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * O pop-up "Avalie este app" grava em tbfeedback. Bases criadas antes dessa
     * tela podem não ter a tabela; aqui ela é criada só se faltar, sem tocar em dados.
     */
    public function up(): void
    {
        if (Schema::hasTable('tbfeedback')) {
            return;
        }

        Schema::create('tbfeedback', function (Blueprint $t) {
            $t->increments('codFeedback');
            $t->enum('autorTipo', ['usuaria', 'profissional']);
            $t->unsignedInteger('codUsuario')->nullable()->index();
            $t->unsignedInteger('codProfissionalSaude')->nullable()->index();
            $t->unsignedTinyInteger('nota');
            $t->enum('categoriaFeedback', ['sugestao', 'problema_tecnico', 'elogio', 'outro']);
            $t->string('assuntoFeedback', 150)->nullable();
            $t->text('comentario')->nullable();
            $t->enum('statusFeedback', ['enviado', 'em_analise', 'respondido'])->default('enviado');
            $t->dateTime('dataFeedback')->useCurrent();
        });
    }

    public function down(): void
    {
        // Não apaga feedbacks já recebidos.
    }
};
