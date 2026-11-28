<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tbusuario', function (Blueprint $table) {
            if (! Schema::hasColumn('tbusuario', 'visibilidadePerfilUsuario')) {
                $table->enum('visibilidadePerfilUsuario', [
                    'anonima',
                    'comunidade'
                ])->default('anonima');
            }

            if (! Schema::hasColumn('tbusuario', 'mostrarBioUsuario')) {
                $table->boolean('mostrarBioUsuario')
                    ->default(false);
            }

            if (! Schema::hasColumn('tbusuario', 'permitirApoioUsuario')) {
                $table->boolean('permitirApoioUsuario')
                    ->default(true);
            }
        });
    }

    public function down(): void
    {
        Schema::table('tbusuario', function (Blueprint $table) {
            $table->dropColumn([
                'visibilidadePerfilUsuario',
                'mostrarBioUsuario',
                'permitirApoioUsuario',
            ]);
        });
    }
};
