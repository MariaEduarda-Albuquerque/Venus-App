<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Tabelas da aba "Saúde" do Diário: exames, vacinas, medicamentos e consultas.
 * Obs.: não usamos foreign key para tbUsuario porque a tabela foi criada fora
 * das migrations (o tipo de codUsuario pode variar). A exclusão dos dados ao
 * apagar a conta é feita no UsuarioController::destroyUserApi.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('tbExame')) {
            Schema::create('tbExame', function (Blueprint $table) {
                $table->id('codExame');
                $table->unsignedBigInteger('codUsuario')->index();
                $table->string('tituloExame', 150);
                $table->date('dataExame')->nullable();
                $table->string('arquivoExame')->nullable(); // caminho no disco "public"
                $table->text('observacaoExame')->nullable();
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('tbVacina')) {
            Schema::create('tbVacina', function (Blueprint $table) {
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

        if (!Schema::hasTable('tbConsulta')) {
            Schema::create('tbConsulta', function (Blueprint $table) {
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
        Schema::dropIfExists('tbConsulta');
        Schema::dropIfExists('tbMedicamento');
        Schema::dropIfExists('tbVacina');
        Schema::dropIfExists('tbExame');
    }
};
