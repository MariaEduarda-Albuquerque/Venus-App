<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // As estrelas (1 a 5) que a usuária deu no app. A tabela da API já tem "nota"; a do painel não tinha.
    public function up(): void
    {
        if (Schema::hasTable('tbfeedback') && !Schema::hasColumn('tbfeedback', 'nota')) {
            Schema::table('tbfeedback', function (Blueprint $table) {
                $table->unsignedTinyInteger('nota')->nullable();
            });
        }
    }

    public function down(): void
    {
        // Não apaga notas já recebidas.
    }
};
