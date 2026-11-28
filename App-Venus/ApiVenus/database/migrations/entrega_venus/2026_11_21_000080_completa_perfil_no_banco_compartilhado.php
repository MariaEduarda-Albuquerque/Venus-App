<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $comprimentos = [
            'biografiaUsuario' => 255,
            'pronomesUsuario' => 30,
            'linkUsuario' => 255,
            'telUsuario' => 14,
            'cpfUsuario' => 25,
            'bairroUsuario' => 100,
        ];

        foreach ($comprimentos as $campo => $tamanho) {
            if (! Schema::hasColumn('tbusuario', $campo)) {
                Schema::table('tbusuario', function (Blueprint $table) use ($campo, $tamanho) {
                    $coluna = $table->string($campo, $tamanho)->nullable();
                    if ($campo === 'cpfUsuario') {
                        $coluna->unique();
                    }
                });
            }
        }
    }

    public function down(): void
    {
        // Os dados de perfil passam a pertencer à base compartilhada.
    }
};
