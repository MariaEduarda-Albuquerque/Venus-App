<?php

use App\Models\Consulta;
use App\Models\Exame;
use App\Models\Vacina;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Mantém tabelas do diário já utilizadas e cria tabelas próprias quando
// o nome antigo corresponde a uma tabela de outro módulo da base Vênus.
return new class extends Migration
{
    public function up(): void
    {
        $tabelaExame = (new Exame)->getTable();
        if (!Schema::hasTable($tabelaExame)) {
            Schema::create($tabelaExame, function (Blueprint $table) {
                $table->id('codExame');
                $table->unsignedBigInteger('codUsuario')->index();
                $table->string('tituloExame', 150);
                $table->date('dataExame')->nullable();
                $table->string('arquivoExame')->nullable(); // caminho no disco "public"
                $table->text('observacaoExame')->nullable();
                $table->timestamps();
            });
        }

        $tabelaVacina = (new Vacina)->getTable();
        if (!Schema::hasTable($tabelaVacina)) {
            Schema::create($tabelaVacina, function (Blueprint $table) {
                $table->id('codVacina');
                $table->unsignedBigInteger('codUsuario')->index();
                $table->string('nomeVacina', 120);
                $table->string('doseVacina', 60)->nullable();      // ex.: "2ª dose"
                $table->date('dataVacina')->nullable();             // aplicada em / prevista para
                $table->boolean('aplicadaVacina')->default(false);
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('tbMedicamento')) {
            Schema::create('tbMedicamento', function (Blueprint $table) {
                $table->id('codMedicamento');
                $table->unsignedBigInteger('codUsuario')->index();
                $table->string('nomeMedicamento', 120);
                $table->string('frequenciaMedicamento', 80)->nullable(); // "Todo dia", "Domingo"...
                $table->string('horarioMedicamento', 5)->nullable();     // "21:00"
                $table->boolean('lembreteMedicamento')->default(true);
                $table->timestamps();
            });
        }

        $tabelaConsulta = (new Consulta)->getTable();
        if (!Schema::hasTable($tabelaConsulta)) {
            Schema::create($tabelaConsulta, function (Blueprint $table) {
                $table->id('codConsulta');
                $table->unsignedBigInteger('codUsuario')->index();
                $table->string('especialidadeConsulta', 120);   // "Ginecologia"
                $table->string('profissionalConsulta', 120)->nullable(); // "Dra. Marina"
                $table->string('localConsulta', 150)->nullable();        // "UBS Jardim Ipê"
                $table->date('dataConsulta');
                $table->string('motivoConsulta', 150)->nullable();       // "Pré-natal"
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        // As tabelas podem ter sido reaproveitadas de uma instalação existente.
    }
};
