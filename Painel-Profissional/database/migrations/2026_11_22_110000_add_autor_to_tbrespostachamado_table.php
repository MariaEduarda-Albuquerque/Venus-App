<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Quem escreveu a resposta: a equipe (Admin) ou o próprio profissional que abriu o chamado.
// Existe igual nos dois projetos (mesmo banco): o hasColumn evita erro se o outro já a rodou.
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('tbRespostaChamado', 'autorResposta')) {
            return;
        }

        Schema::table('tbRespostaChamado', function (Blueprint $table) {
            $table->enum('autorResposta', ['Admin', 'Profissional'])->default('Admin')->after('codAdmin');
        });
    }

    public function down(): void
    {
        if (Schema::hasColumn('tbRespostaChamado', 'autorResposta')) {
            Schema::table('tbRespostaChamado', function (Blueprint $table) {
                $table->dropColumn('autorResposta');
            });
        }
    }
};
