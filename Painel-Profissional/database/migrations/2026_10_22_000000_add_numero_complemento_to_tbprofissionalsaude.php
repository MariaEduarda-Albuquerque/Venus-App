<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tbprofissionalsaude', function (Blueprint $table) {
<<<<<<< HEAD
            $table->string('numeroProfissional', 10)->nullable()->after('ruaProfissional');
            $table->string('complementoProfissional', 100)->nullable()->after('numeroProfissional');
=======
            if (!Schema::hasColumn('tbprofissionalsaude', 'numeroProfissional')) {
                $table->string('numeroProfissional', 10)->nullable()->after('ruaProfissional');
            }
            if (!Schema::hasColumn('tbprofissionalsaude', 'complementoProfissional')) {
                $table->string('complementoProfissional', 100)->nullable()->after('numeroProfissional');
            }
>>>>>>> bd1144e (atualiza tudo)
        });
    }

    public function down(): void
    {
        Schema::table('tbprofissionalsaude', function (Blueprint $table) {
            $table->dropColumn(['numeroProfissional', 'complementoProfissional']);
        });
    }
};
