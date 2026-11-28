<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Histórico de cada denúncia: quem decidiu o quê, quando e por quê.
     */
    public function up(): void
    {
        if (Schema::hasTable('tbDenunciaAcao')) {
            return;
        }

        Schema::create('tbDenunciaAcao', function (Blueprint $table) {
            $table->id();
            $table->foreignId('idDenuncia')->constrained('tbDenuncia', 'codDenuncia')->cascadeOnDelete();
            $table->unsignedBigInteger('idAdmin')->nullable();
            $table->string('acaoTomada', 60);
            $table->text('justificativa')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tbDenunciaAcao');
    }
};
