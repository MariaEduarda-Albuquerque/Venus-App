<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tbconteudo', function (Blueprint $table) {
<<<<<<< HEAD
            $table->string('objetivoConteudo', 250)->nullable()->after('tituloConteudo');
            $table->string('publicoAlvoConteudo', 255)->nullable();
            $table->date('periodoInicioConteudo')->nullable();
            $table->date('periodoFimConteudo')->nullable();
            $table->string('tagsConteudo', 255)->nullable();
            $table->string('mensagemPrincipalConteudo', 80)->nullable();
            $table->string('chamadaAcaoConteudo', 60)->nullable();
            $table->string('fontesConteudo', 300)->nullable();
            $table->string('fundoConteudo', 20)->default('vinho');
=======
            if (!Schema::hasColumn('tbconteudo', 'objetivoConteudo')) {
                $table->string('objetivoConteudo', 250)->nullable()->after('tituloConteudo');
            }
            if (!Schema::hasColumn('tbconteudo', 'publicoAlvoConteudo')) {
                $table->string('publicoAlvoConteudo', 255)->nullable();
            }
            if (!Schema::hasColumn('tbconteudo', 'periodoInicioConteudo')) {
                $table->date('periodoInicioConteudo')->nullable();
            }
            if (!Schema::hasColumn('tbconteudo', 'periodoFimConteudo')) {
                $table->date('periodoFimConteudo')->nullable();
            }
            if (!Schema::hasColumn('tbconteudo', 'tagsConteudo')) {
                $table->string('tagsConteudo', 255)->nullable();
            }
            if (!Schema::hasColumn('tbconteudo', 'mensagemPrincipalConteudo')) {
                $table->string('mensagemPrincipalConteudo', 80)->nullable();
            }
            if (!Schema::hasColumn('tbconteudo', 'chamadaAcaoConteudo')) {
                $table->string('chamadaAcaoConteudo', 60)->nullable();
            }
            if (!Schema::hasColumn('tbconteudo', 'fontesConteudo')) {
                $table->string('fontesConteudo', 300)->nullable();
            }
            if (!Schema::hasColumn('tbconteudo', 'fundoConteudo')) {
                $table->string('fundoConteudo', 20)->default('vinho');
            }
>>>>>>> bd1144e (atualiza tudo)
        });
    }

    public function down(): void
    {
        Schema::table('tbconteudo', function (Blueprint $table) {
            $table->dropColumn([
                'objetivoConteudo', 'publicoAlvoConteudo', 'periodoInicioConteudo',
                'periodoFimConteudo', 'tagsConteudo', 'mensagemPrincipalConteudo',
                'chamadaAcaoConteudo', 'fontesConteudo', 'fundoConteudo',
            ]);
        });
    }
};