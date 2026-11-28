
<?php

use App\Support\ChaveVenus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {

        Schema::table('tbexame', function (Blueprint $table) {
            if (! Schema::hasColumn('tbexame', 'tipoExame')) {
                $table->string('tipoExame', 50)->nullable();
            }
            if (! Schema::hasColumn('tbexame', 'situacaoExame')) {
                $table->string('situacaoExame', 30)->default('Aguardando');
            }

            // O formulário do aplicativo não exige arquivo.
            $table->string('arquivoExame', 255)
                ->nullable()
                ->change();
        });

        Schema::table('tbvacina', function (Blueprint $table) {
            if (! Schema::hasColumn('tbvacina', 'localVacina')) {
                $table->string('localVacina', 150)->nullable();
            }
        });

        Schema::table('tblembreteremedio', function (Blueprint $table) {
            if (! Schema::hasColumn('tblembreteremedio', 'tipoMedicamento')) {
                $table->string('tipoMedicamento', 40)->nullable();
            }
            if (! Schema::hasColumn('tblembreteremedio', 'frequenciaLembreteRemedio')) {
                $table->string('frequenciaLembreteRemedio', 120)->nullable();
            }

            $table->string('dosagemLembreteRemedio', 60)
                ->nullable()
                ->change();

            $table->time('horarioLembreteRemedio')
                ->nullable()
                ->change();
        });

        if (! Schema::hasTable('tbregistrodoseremedio')) {
            Schema::create('tbregistrodoseremedio', function (Blueprint $table) {
                $table->increments('codRegistroDoseRemedio');

                ChaveVenus::coluna($table, 'codLembreteRemedio', 'tblembreteremedio', 'codLembreteRemedio');

                $table->date('dataTomada');

                $table->dateTime('dataRegistro')
                    ->useCurrent();

                $table->unique(
                    ['codLembreteRemedio', 'dataTomada'],
                    'uk_registro_dose_data'
                );

                $table->foreign('codLembreteRemedio')
                    ->references('codLembreteRemedio')
                    ->on('tblembreteremedio')
                    ->onDelete('cascade');
            });
        }

        if (! Schema::hasTable('tbmetodocontraceptivo')) {
            Schema::create('tbmetodocontraceptivo', function (Blueprint $table) {
                $table->increments('codMetodoContraceptivo');

                ChaveVenus::coluna($table, 'codUsuario', 'tbusuario', 'codUsuario');

                $table->string('modeloMetodo', 100);

                $table->date('dataColocacao');

                $table->unsignedTinyInteger('anosDuracao');

                $table->date('dataValidadeEstimada');

                $table->dateTime('dataRegistro')
                    ->useCurrent();

                $table->index('codUsuario');

                $table->foreign('codUsuario')
                    ->references('codUsuario')
                    ->on('tbusuario')
                    ->onDelete('cascade');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('tbregistrodoseremedio');
        Schema::dropIfExists('tbmetodocontraceptivo');

        Schema::table('tbexame', function (Blueprint $table) {
            $table->dropColumn([
                'tipoExame',
                'situacaoExame',
            ]);
        });

        Schema::table('tbvacina', function (Blueprint $table) {
            $table->dropColumn('localVacina');
        });

        Schema::table('tblembreteremedio', function (Blueprint $table) {
            $table->dropColumn([
                'tipoMedicamento',
                'frequenciaLembreteRemedio',
            ]);
        });

    }
};
