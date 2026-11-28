<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Quando o item denunciado é apagado do banco, a denúncia guarda uma cópia do que foi dito
     * (autora, título e texto) para o histórico continuar legível.
     */
    public function up(): void
    {
        if (!Schema::hasColumn('tbDenuncia', 'tituloAlvoDenuncia')) {
            Schema::table('tbDenuncia', function (Blueprint $table) {
                $table->string('tituloAlvoDenuncia', 255)->nullable();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('tbDenuncia', 'tituloAlvoDenuncia')) {
            Schema::table('tbDenuncia', function (Blueprint $table) {
                $table->dropColumn('tituloAlvoDenuncia');
            });
        }
    }
};
