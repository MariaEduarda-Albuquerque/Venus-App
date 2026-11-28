<?php

use App\Support\ChaveVenus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('tbtemaconversadireta')) {
            Schema::create('tbtemaconversadireta', function (Blueprint $table) {
                $table->string('tema', 24)->primary();
            });
        }
        DB::table('tbtemaconversadireta')->insertOrIgnore([
            ['tema' => 'duvidas'], ['tema' => 'desabafo'], ['tema' => 'gravidez'],
            ['tema' => 'mental'], ['tema' => 'direitos'],
        ]);

        if (! Schema::hasTable('tbfilaconversadireta')) {
            Schema::create('tbfilaconversadireta', function (Blueprint $table) {
                ChaveVenus::coluna($table, 'codUsuario', 'tbusuario', 'codUsuario')->primary();
                $table->string('tema', 24);
                $table->boolean('anonima');
                $table->dateTime('solicitadaEm');
                $table->foreign('codUsuario')->references('codUsuario')->on('tbusuario')->cascadeOnDelete();
                $table->foreign('tema')->references('tema')->on('tbtemaconversadireta');
                $table->index(['tema', 'solicitadaEm', 'codUsuario'], 'ix_fila_conversa_tema');
            });
        }

        if (! Schema::hasTable('tbconversadireta')) {
            Schema::create('tbconversadireta', function (Blueprint $table) {
                $table->bigIncrements('codConversa');
                ChaveVenus::coluna($table, 'codUsuarioA', 'tbusuario', 'codUsuario');
                ChaveVenus::coluna($table, 'codUsuarioB', 'tbusuario', 'codUsuario');
                $table->string('tema', 24);
                $table->boolean('anonimaA');
                $table->boolean('anonimaB');
                $table->unsignedBigInteger('ultimaLidaA')->default(0);
                $table->unsignedBigInteger('ultimaLidaB')->default(0);
                $table->dateTime('criadaEm');
                $table->dateTime('atualizadaEm');
                $table->unique(['codUsuarioA', 'codUsuarioB', 'tema'], 'uq_conversa_direta_par_tema');
                $table->index(['codUsuarioB', 'atualizadaEm'], 'ix_conversa_direta_b');
                $table->index(['codUsuarioA', 'atualizadaEm'], 'ix_conversa_direta_a');
                $table->foreign('codUsuarioA')->references('codUsuario')->on('tbusuario')->cascadeOnDelete();
                $table->foreign('codUsuarioB')->references('codUsuario')->on('tbusuario')->cascadeOnDelete();
                $table->foreign('tema')->references('tema')->on('tbtemaconversadireta');
            });
        }

        if (! Schema::hasTable('tbmensagemdireta')) {
            Schema::create('tbmensagemdireta', function (Blueprint $table) {
                $table->bigIncrements('codMensagem');
                $table->unsignedBigInteger('codConversa');
                $table->char('lado', 1);
                $table->string('chaveCliente', 80);
                $table->text('texto');
                $table->dateTime('enviadaEm');
                $table->unique(['codConversa', 'lado', 'chaveCliente'], 'uq_mensagem_direta_repeticao');
                $table->index(['codConversa', 'codMensagem'], 'ix_mensagem_direta_conversa');
                $table->foreign('codConversa')->references('codConversa')->on('tbconversadireta')->cascadeOnDelete();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('tbmensagemdireta');
        Schema::dropIfExists('tbconversadireta');
        Schema::dropIfExists('tbfilaconversadireta');
        Schema::dropIfExists('tbtemaconversadireta');
    }
};
