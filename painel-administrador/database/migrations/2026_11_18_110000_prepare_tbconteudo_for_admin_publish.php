<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // O administrador pode publicar direto: guarda quem publicou.
        if (!Schema::hasColumn('tbconteudo', 'codAdmin')) {
            Schema::table('tbconteudo', function ($table) {
                $table->unsignedBigInteger('codAdmin')->nullable()->after('codProfissionalSaude');
                $table->foreign('codAdmin', 'tbconteudo_codadmin_foreign')
                    ->references('codAdmin')->on('tbadmin')->nullOnDelete();
            });
        }

        // Formatos do conteúdo (a tela de criar precisa de pelo menos um)
        foreach (['Artigo', 'Vídeo curto', 'Vídeo animado', 'Infográfico', 'Cartilha', 'Card comparativo'] as $formato) {
            DB::table('tbtipoconteudo')->updateOrInsert(['descricaoTipoConteudo' => $formato], []);
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('tbconteudo', 'codAdmin')) {
            Schema::table('tbconteudo', function ($table) {
                $table->dropForeign('tbconteudo_codadmin_foreign');
                $table->dropColumn('codAdmin');
            });
        }
    }
};
