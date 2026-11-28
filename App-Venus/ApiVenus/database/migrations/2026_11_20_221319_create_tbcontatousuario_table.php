<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tbcontatousuario', function (Blueprint $table) {

            $table->increments('codContato');

            // Chave estrangeira compatível com tbusuario
            $table->unsignedBigInteger('codUsuario');

            $table->string('emailContato', 150);
            $table->string('assuntoContato', 30);
            $table->text('mensagemContato');

            $table->string('statusContato', 20)->default('pendente');

            $table->dateTime('dataEnvio')->useCurrent();

            $table->foreign('codUsuario', 'fk_contato_usuario')
                ->references('codUsuario')
                ->on('tbusuario')
                ->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tbcontatousuario');
    }
};
