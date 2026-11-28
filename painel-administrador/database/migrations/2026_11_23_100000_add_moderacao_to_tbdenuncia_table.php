<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Prepara a tbDenuncia para a moderação:
     *  - guarda uma cópia do texto denunciado e o nome de quem escreveu (a mensagem some da comunidade,
     *    mas a denúncia continua mostrando o que foi dito);
     *  - guarda quando a decisão foi tomada;
     *  - aceita denúncias de um conteúdo do catálogo (tbconteudo).
     */
    public function up(): void
    {
        Schema::table('tbDenuncia', function (Blueprint $table) {
            if (!Schema::hasColumn('tbDenuncia', 'autorAlvoDenuncia')) {
                $table->string('autorAlvoDenuncia', 120)->nullable()->after('codAlvo');
            }
            if (!Schema::hasColumn('tbDenuncia', 'textoAlvoDenuncia')) {
                $table->text('textoAlvoDenuncia')->nullable()->after('autorAlvoDenuncia');
            }
            if (!Schema::hasColumn('tbDenuncia', 'dataDecisaoDenuncia')) {
                $table->timestamp('dataDecisaoDenuncia')->nullable();
            }
        });

        // Novo tipo de alvo: "Conteúdo" (artigo, vídeo etc. do catálogo).
        // A coluna deixa de ser ENUM e vira texto: assim aceita o novo tipo e também qualquer valor
        // que o app das usuárias já tenha gravado (o ENUM travava com "Data truncated").
        // Só o MySQL/MariaDB precisa do ALTER.
        if (in_array(DB::getDriverName(), ['mysql', 'mariadb'], true)) {
            DB::statement("ALTER TABLE tbDenuncia MODIFY tipoAlvo VARCHAR(40) NOT NULL");
        }
    }

    public function down(): void
    {
        Schema::table('tbDenuncia', function (Blueprint $table) {
            foreach (['autorAlvoDenuncia', 'textoAlvoDenuncia', 'dataDecisaoDenuncia'] as $coluna) {
                if (Schema::hasColumn('tbDenuncia', $coluna)) {
                    $table->dropColumn($coluna);
                }
            }
        });

    }
};
