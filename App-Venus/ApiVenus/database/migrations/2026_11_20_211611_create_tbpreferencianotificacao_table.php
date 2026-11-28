<?php

use App\Support\ChaveVenus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('tbpreferencianotificacao')) {
            return;
        }

        Schema::create('tbpreferencianotificacao', function (Blueprint $table) {
            $table->id('codPreferenciaNotificacao');

            ChaveVenus::coluna($table, 'codUsuario', 'tbusuario', 'codUsuario')->unique();

            $table->boolean('notifEspecialistas')->default(true);
            $table->boolean('notifConsulta')->default(true);
            $table->boolean('notifDiarioAtendimento')->default(true);
            $table->boolean('notifRespostas')->default(true);
            $table->boolean('notifAtividade')->default(true);
            $table->boolean('notifDiarioSaude')->default(true);
            $table->boolean('notifCampanhas')->default(true);

            $table->foreign('codUsuario')
                ->references('codUsuario')
                ->on('tbusuario')
                ->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tbpreferencianotificacao');
    }
};
