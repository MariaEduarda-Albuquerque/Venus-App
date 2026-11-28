<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Vênus — Diário de Saúde, filtros de interesse e preferências de notificação.
 *
 * Tudo aqui é protegido com hasTable/hasColumn, então pode ser executado
 * mesmo que parte das alterações já exista no seu banco.
 * O equivalente em SQL puro está em sql/venus_patch_saude.sql.
 */
return new class extends Migration
{
    /** [nome, descrição, sensível?] */
    private const CATEGORIAS = [
        ['Gravidez',                'Pré-natal, gestação e pós-parto',         0],
        ['ISTs e prevenção',        'Infecções sexualmente transmissíveis',    0],
        ['Menopausa',               'Climatério e menopausa',                  0],
        ['Contracepção',            'Métodos contraceptivos e planejamento',   0],
        ['Saúde mental',            'Bem-estar emocional e apoio psicológico', 0],
        ['Higiene',                 'Higiene íntima e cuidados do dia a dia',  0],
        ['Ciclo menstrual',         'Ciclo, menstruação e sintomas',           0],
        ['Violência e acolhimento', 'Rede de apoio e acolhimento',             1],
    ];

    public function up(): void
    {
        /* ---------- Exames: o arquivo do laudo passa a ser opcional ---------- */
        if (Schema::hasTable('tbexame') && Schema::hasColumn('tbexame', 'arquivoExame')) {
            DB::statement('ALTER TABLE `tbexame` MODIFY `arquivoExame` VARCHAR(255) NULL DEFAULT NULL');
        }

        /* ---------- Medicamentos (lembretes) ---------- */
        if (Schema::hasTable('tblembreteremedio')) {
            DB::statement('ALTER TABLE `tblembreteremedio` MODIFY `dosagemLembreteRemedio` VARCHAR(60) NULL DEFAULT NULL');
            DB::statement('ALTER TABLE `tblembreteremedio` MODIFY `horarioLembreteRemedio` TIME NULL DEFAULT NULL');

            if (! Schema::hasColumn('tblembreteremedio', 'frequenciaLembreteRemedio')) {
                Schema::table('tblembreteremedio', function (Blueprint $t) {
                    $t->string('frequenciaLembreteRemedio', 40)->nullable()->after('dosagemLembreteRemedio');
                });
            }
        }

        /* ---------- Histórico de consultas da usuária (feitas dentro ou fora do app) ---------- */
        if (! Schema::hasTable('tbconsultausuario')) {
            Schema::create('tbconsultausuario', function (Blueprint $t) {
                $t->engine = 'InnoDB';
                $t->charset = 'utf8mb4';
                $t->collation = 'utf8mb4_unicode_ci';

                $t->increments('codConsultaUsuario');
                $t->unsignedInteger('codUsuario');
                $t->string('especialidadeConsulta', 80);
                $t->string('profissionalConsulta', 120)->nullable();
                $t->string('localConsulta', 150)->nullable();
                $t->string('motivoConsulta', 200)->nullable();
                $t->date('dataConsulta');
                $t->time('horaConsulta')->nullable();
                $t->dateTime('dataCriacao')->useCurrent();

                $t->index(['codUsuario', 'dataConsulta'], 'idx_consultausuario_usuario_data');
                $t->foreign('codUsuario')->references('codUsuario')->on('tbusuario')->onDelete('cascade');
            });
        }

        /* ---------- Preferências de notificação (1 linha por usuária) ---------- */
        if (! Schema::hasTable('tbpreferencianotificacao')) {
            Schema::create('tbpreferencianotificacao', function (Blueprint $t) {
                $t->engine = 'InnoDB';
                $t->charset = 'utf8mb4';
                $t->collation = 'utf8mb4_unicode_ci';

                $t->unsignedInteger('codUsuario')->primary();
                $t->boolean('notifEspecialistas')->default(true);
                $t->boolean('notifConsulta')->default(true);
                $t->boolean('notifDiarioAtendimento')->default(true);
                $t->boolean('notifRespostas')->default(false);
                $t->boolean('notifAtividade')->default(false);
                $t->boolean('notifDiarioSaude')->default(true);
                $t->boolean('notifCampanhas')->default(false);
                $t->timestamp('dataAtualizacao')->useCurrent()->useCurrentOnUpdate();

                $t->foreign('codUsuario')->references('codUsuario')->on('tbusuario')->onDelete('cascade');
            });
        }

        /* ---------- Usuária: ocultar conteúdo sensível ---------- */
        if (Schema::hasTable('tbusuario') && ! Schema::hasColumn('tbusuario', 'ocultarSensivelUsuario')) {
            Schema::table('tbusuario', function (Blueprint $t) {
                $t->boolean('ocultarSensivelUsuario')->default(false);
            });
        }

        /* ---------- Categorias de interesse (a tabela existe, mas está vazia) ---------- */
        if (Schema::hasTable('codtipocategoria')) {
            if (! Schema::hasColumn('codtipocategoria', 'sensivel')) {
                Schema::table('codtipocategoria', function (Blueprint $t) {
                    $t->boolean('sensivel')->default(false);
                });
            }

            foreach (self::CATEGORIAS as [$nome, $descricao, $sensivel]) {
                $existe = DB::table('codtipocategoria')->where('nomeTipoCategoria', $nome)->exists();
                if (! $existe) {
                    DB::table('codtipocategoria')->insert([
                        'nomeTipoCategoria'      => $nome,
                        'descricaoTipoCategoria' => $descricao,
                        'sensivel'               => $sensivel,
                    ]);
                }
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('tbpreferencianotificacao');
        Schema::dropIfExists('tbconsultausuario');

        if (Schema::hasColumn('tbusuario', 'ocultarSensivelUsuario')) {
            Schema::table('tbusuario', fn (Blueprint $t) => $t->dropColumn('ocultarSensivelUsuario'));
        }
        if (Schema::hasColumn('tblembreteremedio', 'frequenciaLembreteRemedio')) {
            Schema::table('tblembreteremedio', fn (Blueprint $t) => $t->dropColumn('frequenciaLembreteRemedio'));
        }
        if (Schema::hasColumn('codtipocategoria', 'sensivel')) {
            Schema::table('codtipocategoria', fn (Blueprint $t) => $t->dropColumn('sensivel'));
        }
        // As colunas que ficaram opcionais (arquivoExame, dosagem, horário) não voltam a ser
        // NOT NULL de propósito, para não falhar caso já existam linhas sem esses valores.
    }
};
