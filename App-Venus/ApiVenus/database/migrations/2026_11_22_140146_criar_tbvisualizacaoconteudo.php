<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tbvisualizacaoconteudo', function (Blueprint $table) {
            $table->unsignedInteger('codConteudo');

            $table->char('identificadorVisualizacao', 64);

            $table->dateTime('ultimaVisualizacaoEm');

            // Impede registros duplicados para o mesmo
            // conteúdo e identificador.
            $table->unique(
                ['codConteudo', 'identificadorVisualizacao'],
                'uq_visualizacao_conteudo_identificador'
            );

            $table->index('codConteudo', 'idx_visualizacao_conteudo');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tbvisualizacaoconteudo');
    }
};
