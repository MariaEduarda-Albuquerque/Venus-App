<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Destaque sazonal (ações com data de início e fim) e os materiais de cada um
    public function up(): void
    {
        if (!Schema::hasTable('tbdestaque')) {
            Schema::create('tbdestaque', function (Blueprint $table) {
                $table->id('codDestaque');
                $table->unsignedBigInteger('codAdmin')->nullable();
                $table->string('tituloDestaque', 80);
                $table->string('objetivoDestaque', 250);
                $table->string('publicoAlvoDestaque', 60);
                $table->string('faixaEtariaDestaque', 40);
                $table->unsignedBigInteger('codTipoCategoria');
                $table->unsignedSmallInteger('duracaoDias');
                $table->date('dataInicioDestaque');
                $table->date('dataFimDestaque');
                $table->string('mensagemPrincipalDestaque', 80);
                $table->string('textoDestaque', 250);
                $table->string('chamadaAcaoDestaque', 30);
                $table->string('fontesDestaque', 300);
                $table->text('tagsDestaque')->nullable();
                $table->string('pecaPrincipalDestaque', 255);
                $table->string('statusDestaque', 20)->default('publicado');
                $table->timestamp('dataPublicacao')->nullable();
                $table->timestamp('dataCriacao')->useCurrent();
                $table->timestamp('dataAtualizacao')->useCurrent()->useCurrentOnUpdate();

                $table->foreign('codAdmin', 'tbdestaque_codadmin_foreign')
                    ->references('codAdmin')->on('tbadmin')->nullOnDelete();
                $table->foreign('codTipoCategoria', 'tbdestaque_codtipocategoria_foreign')
                    ->references('codTipoCategoria')->on('tbtipocategoria');
            });
        }

        if (!Schema::hasTable('tbmaterialdestaque')) {
            Schema::create('tbmaterialdestaque', function (Blueprint $table) {
                $table->id('codMaterialDestaque');
                $table->unsignedBigInteger('codDestaque');
                $table->string('caminhoMaterialDestaque', 255);
                $table->string('nomeMaterialDestaque', 255);
                $table->unsignedInteger('tamanhoMaterialDestaque')->default(0);
                $table->timestamp('dataCriacao')->useCurrent();

                $table->foreign('codDestaque', 'tbmaterialdestaque_coddestaque_foreign')
                    ->references('codDestaque')->on('tbdestaque')->cascadeOnDelete();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('tbmaterialdestaque');
        Schema::dropIfExists('tbdestaque');
    }
};
