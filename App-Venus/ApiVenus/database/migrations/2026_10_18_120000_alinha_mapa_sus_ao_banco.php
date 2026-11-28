<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Mapa SUS — baseado no banco dbvenus.
 *
 * 1) Cria (SE AINDA NÃO EXISTIREM, com a mesma estrutura do banco) as tabelas
 *    tbservicounidade, tbunidadesaude, tbunidadeservico e tbavaliacaounidade.
 *    Num banco que já tem essas tabelas, nada disso é tocado.
 * 2) Acrescenta em tbunidadesaude colunas NOVAS e opcionais (nenhum nome existente muda):
 *      abre / fecha            horário estruturado (para "Aberto agora")
 *      diasUteis               1 = seg–sex, 0 = todos os dias
 *      vinteQuatroHoras        1 = 24 horas (UPA, por exemplo)
 *      ativa                   1 = aparece no mapa
 */
return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('tbservicounidade')) {
            Schema::create('tbservicounidade', function (Blueprint $table) {
                $table->increments('codServico');
                $table->string('nomeServico', 80);
            });
        }

        if (!Schema::hasTable('tbunidadesaude')) {
            Schema::create('tbunidadesaude', function (Blueprint $table) {
                $table->increments('codUnidade');
                $table->string('nomeUnidade', 150);
                $table->enum('tipoUnidade', ['UBS', 'UPA', 'CAPS', 'CRAS', 'Farmacia_Popular']);
                $table->string('endereco', 255);
                $table->decimal('latitude', 10, 7);
                $table->decimal('longitude', 10, 7);
                $table->string('telefone', 20)->nullable();
                $table->string('horarioFuncionamento', 255)->nullable();
                $table->index(['latitude', 'longitude'], 'idx_unidade_geo');
            });
        }

        if (!Schema::hasTable('tbunidadeservico')) {
            Schema::create('tbunidadeservico', function (Blueprint $table) {
                $table->unsignedInteger('codUnidade');
                $table->unsignedInteger('codServico');
                $table->primary(['codUnidade', 'codServico']);
                $table->foreign('codUnidade')->references('codUnidade')->on('tbunidadesaude')->cascadeOnDelete();
                $table->foreign('codServico')->references('codServico')->on('tbservicounidade')->cascadeOnDelete();
            });
        }

        if (!Schema::hasTable('tbavaliacaounidade')) {
            Schema::create('tbavaliacaounidade', function (Blueprint $table) {
                $table->increments('codAvaliacao');
                $table->unsignedInteger('codUnidade')->index();
                $table->unsignedInteger('codUsuario')->index();
                $table->unsignedTinyInteger('nota');
                $table->enum('lotacaoPercebida', ['livre', 'moderado', 'cheio']);
                $table->string('comentario', 255)->nullable();
                $table->dateTime('dataAvaliacao')->useCurrent();
                $table->foreign('codUnidade')->references('codUnidade')->on('tbunidadesaude')->cascadeOnDelete();
                if (Schema::hasTable('tbusuario')) {
                    $table->foreign('codUsuario')->references('codUsuario')->on('tbusuario')->cascadeOnDelete();
                }
            });
        }

        $novas = [
            'abre' => fn (Blueprint $t) => $t->time('abre')->nullable(),
            'fecha' => fn (Blueprint $t) => $t->time('fecha')->nullable(),
            'diasUteis' => fn (Blueprint $t) => $t->boolean('diasUteis')->default(true),
            'vinteQuatroHoras' => fn (Blueprint $t) => $t->boolean('vinteQuatroHoras')->default(false),
            'ativa' => fn (Blueprint $t) => $t->boolean('ativa')->default(true),
        ];

        foreach ($novas as $coluna => $definicao) {
            if (!Schema::hasColumn('tbunidadesaude', $coluna)) {
                Schema::table('tbunidadesaude', function (Blueprint $table) use ($definicao) {
                    $definicao($table);
                });
            }
        }
    }

    public function down(): void
    {
        // Só remove as colunas acrescentadas aqui; as tabelas originais ficam intactas.
        foreach (['abre', 'fecha', 'diasUteis', 'vinteQuatroHoras', 'ativa'] as $coluna) {
            if (Schema::hasTable('tbunidadesaude') && Schema::hasColumn('tbunidadesaude', $coluna)) {
                Schema::table('tbunidadesaude', function (Blueprint $table) use ($coluna) {
                    $table->dropColumn($coluna);
                });
            }
        }
    }
};
