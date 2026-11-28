<?php

use App\Support\ChaveVenus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('tbdiarioentrada')) {
            return;
        }

        Schema::create('tbdiarioentrada', function (Blueprint $table) {
            $table->increments('codEntrada');

            ChaveVenus::coluna($table, 'codUsuario', 'tbusuario', 'codUsuario');

            $table->dateTime('dataRegistro')
                ->useCurrent();

            $table->dateTime('dataAtualizacao')
                ->nullable()
                ->useCurrentOnUpdate();

            $table->enum('humor', [
                'otimo',
                'bom',
                'neutro',
                'ruim',
                'pessimo'
            ]);

            $table->text('textoDiario')->nullable();

            $table->index(
                ['codUsuario', 'dataRegistro'],
                'idx_diario_usuario_data'
            );

            $table->foreign('codUsuario')
                ->references('codUsuario')
                ->on('tbusuario')
                ->onUpdate('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tbdiarioentrada');
    }
};
