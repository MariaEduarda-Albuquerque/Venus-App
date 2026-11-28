<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tbusuario', function (Blueprint $table) {
            if (! Schema::hasColumn('tbusuario', 'ocultarSensivelUsuario')) {
                $table->boolean('ocultarSensivelUsuario')
                    ->default(false);
            }

            if (! Schema::hasColumn('tbusuario', 'tamanhoFonteUsuario')) {
                $table->decimal('tamanhoFonteUsuario', 3, 2)
                    ->default(1.00);
            }

            if (! Schema::hasColumn('tbusuario', 'altoContrasteUsuario')) {
                $table->boolean('altoContrasteUsuario')
                    ->default(false);
            }

        });
    }

    public function down(): void
    {
        Schema::table('tbusuario', function (Blueprint $table) {
            $table->dropColumn([
                'ocultarSensivelUsuario',
                'tamanhoFonteUsuario',
                'altoContrasteUsuario',
            ]);

            $table->enum('temaUsuario', [
                'claro',
                'escuro'
            ])->default('claro')->change();
        });
    }
};
