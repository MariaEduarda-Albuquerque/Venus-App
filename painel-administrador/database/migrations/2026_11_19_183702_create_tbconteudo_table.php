
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Tabela compartilhada com o site do profissional (mesmo banco): se ele já criou, não cria de novo.
        if (Schema::hasTable('tbconteudo')) {
            return;
        }

        Schema::create('tbconteudo', function (Blueprint $table) {
            $table->id('codConteudo');
            $table->foreignId('codAdmin')->nullable()->constrained('tbAdmin', 'codAdmin')->nullOnDelete();
            $table->foreignId('codTipoCategoria')->nullable()->constrained('tbTipoCategoria', 'codTipoCategoria')->nullOnDelete();
            $table->foreignId('codTipoConteudo')->nullable()->constrained('tbTipoConteudo', 'codTipoConteudo')->nullOnDelete();
            $table->foreignId('codProfissionalSaude')->nullable()->constrained('tbProfissionalSaude', 'codProfissionalSaude')->nullOnDelete();
            $table->string('tituloConteudo', 150);
            $table->string('objetivoConteudo', 250)->nullable();
            $table->mediumText('corpoConteudo');
            $table->string('capaConteudo', 255)->nullable();
            $table->unsignedSmallInteger('tempoLeituraMinutos')->nullable();
            $table->enum('statusConteudo', ['rascunho', 'em_revisao', 'publicado', 'recusado'])->default('rascunho');
            $table->text('motivoRecusaConteudo')->nullable();
            $table->timestamp('dataPublicacao')->nullable();
            $table->timestamp('arquivadoEm')->nullable();
            $table->date('dataPlanejadaConteudo')->nullable();
            $table->timestamp('dataRevisaoConteudo')->nullable();
            $table->unsignedInteger('visualizacoesConteudo')->default(0);
            $table->unsignedInteger('curtidasConteudo')->default(0);
            $table->unsignedInteger('inscritasConteudo')->default(0);
            $table->string('publicoAlvoConteudo', 255)->nullable();
            $table->date('periodoInicioConteudo')->nullable();
            $table->date('periodoFimConteudo')->nullable();
            $table->string('tagsConteudo', 255)->nullable();
            $table->string('mensagemPrincipalConteudo', 80)->nullable();
            $table->string('chamadaAcaoConteudo', 60)->nullable();
            $table->string('fontesConteudo', 300)->nullable();
            $table->string('fundoConteudo', 20)->default('vinho');
            $table->timestamp('dataCriacao')->useCurrent();
            $table->timestamp('dataAtualizacao')->useCurrent()->useCurrentOnUpdate();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tbconteudo');
    }
};
