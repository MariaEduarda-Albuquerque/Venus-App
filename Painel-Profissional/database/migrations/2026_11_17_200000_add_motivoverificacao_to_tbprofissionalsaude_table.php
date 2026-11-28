<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Motivo escrito pelo admin ao pedir reenvio de documentos ou recusar um cadastro.
// O hasColumn evita erro se o projeto admin (mesmo banco) já tiver criado a coluna.
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('tbprofissionalsaude', 'motivoVerificacao')) {
            return;
        }

        Schema::table('tbprofissionalsaude', function (Blueprint $table) {
            $table->text('motivoVerificacao')->nullable();
        });
    }

    public function down(): void
    {
        if (Schema::hasColumn('tbprofissionalsaude', 'motivoVerificacao')) {
            Schema::table('tbprofissionalsaude', function (Blueprint $table) {
                $table->dropColumn('motivoVerificacao');
            });
        }
    }
};
