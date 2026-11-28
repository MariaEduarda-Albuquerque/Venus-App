<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

// A aba "Mensagens" (conversas diretas entre usuárias) deixou de existir no app.
// Remove as tabelas criadas pela antiga migration 2026_11_19_000100_criar_mensagens_diretas.
return new class extends Migration
{
    public function up(): void
    {
        Schema::dropIfExists('tbmensagemdireta');
        Schema::dropIfExists('tbconversadireta');
        Schema::dropIfExists('tbfilaconversadireta');
        Schema::dropIfExists('tbtemaconversadireta');
    }

    public function down(): void
    {
        // Sem volta: o recurso foi removido.
    }
};
