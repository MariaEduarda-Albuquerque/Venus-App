
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Tabela compartilhada com o site do profissional (mesmo banco): se ele já criou, não cria de novo.
        if (Schema::hasTable('tbtipoconteudo')) {
            return;
        }

        Schema::create('tbtipoconteudo', function (Blueprint $table) {
            $table->id('codTipoConteudo');
            $table->string('descricaoTipoConteudo', 60);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tbtipoconteudo');
    }
};
