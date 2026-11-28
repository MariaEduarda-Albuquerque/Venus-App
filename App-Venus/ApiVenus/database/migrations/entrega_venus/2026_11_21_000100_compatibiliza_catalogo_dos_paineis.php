<?php

use App\Services\ConteudoService;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $categoria = Schema::hasTable('codtipocategoria') ? 'codtipocategoria' : 'tbtipocategoria';
        $apelido = $categoria === 'codtipocategoria' ? 'tbtipocategoria' : 'codtipocategoria';

        if (! Schema::hasColumn($categoria, 'sensivel')) {
            Schema::table($categoria, fn (Blueprint $t) => $t->boolean('sensivel')->default(false));
        }

        if (Schema::hasTable($apelido)) {
            // Tabelas físicas de origens diferentes podem reutilizar o mesmo ID para nomes distintos.
            $nomes = DB::table($categoria)->pluck('nomeTipoCategoria', 'codTipoCategoria')->all();
            $nomesAlternativos = DB::table($apelido)->pluck('nomeTipoCategoria', 'codTipoCategoria')->all();
            if ($nomes != $nomesAlternativos) {
                throw new RuntimeException('As duas tabelas de categorias têm dados diferentes. Unifique os IDs antes de conectar os painéis.');
            }
        } elseif (! Schema::hasView($apelido)) {
            DB::statement("CREATE VIEW `{$apelido}` AS SELECT codTipoCategoria, nomeTipoCategoria, descricaoTipoCategoria, sensivel FROM `{$categoria}`");
        }

        $campos = [
            'arquivoConteudo' => fn (Blueprint $t) => $t->string('arquivoConteudo', 255)->nullable(),
            'videoUrlConteudo' => fn (Blueprint $t) => $t->string('videoUrlConteudo', 2048)->nullable(),
        ];
        foreach ($campos as $coluna => $adicionar) {
            if (! Schema::hasColumn('tbconteudo', $coluna)) {
                Schema::table('tbconteudo', $adicionar);
            }
        }

        if (! Schema::hasColumn('tbconteudo', 'codAdmin') && Schema::hasTable('tbadmin')) {
            $adminUsaBigint = Schema::getColumnType('tbadmin', 'codAdmin') === 'bigint';
            Schema::table('tbconteudo', function (Blueprint $t) use ($adminUsaBigint) {
                $campo = $adminUsaBigint ? $t->unsignedBigInteger('codAdmin') : $t->unsignedInteger('codAdmin');
                $campo->nullable();
                $t->foreign('codAdmin', 'venus_conteudo_admin_fk')->references('codAdmin')->on('tbadmin')->nullOnDelete();
            });
            if (Schema::hasColumn('tbconteudo', 'codAdminCriador')) {
                DB::table('tbconteudo')->whereNotNull('codAdminCriador')->update(['codAdmin' => DB::raw('codAdminCriador')]);
            }
        }

        foreach (['artigo' => 'Artigo', 'video' => 'Vídeo', 'infografico' => 'Infográfico'] as $tipo => $nome) {
            if (! DB::table('tbtipoconteudo')->whereIn(DB::raw('LOWER(descricaoTipoConteudo)'), ConteudoService::TIPOS[$tipo])->exists()) {
                DB::table('tbtipoconteudo')->insert(['descricaoTipoConteudo' => $nome]);
            }
        }

        if (! DB::table($categoria)->exists()) {
            $categorias = ['Contraceptivos', 'Gravidez', 'Pré-natal', 'Pós-parto', 'ISTs', 'Direitos', 'Corpo', 'Saúde sexual', 'Saúde mental', 'Rede de Apoio', 'Ciclo menstrual', 'Menopausa', 'Prevenção de câncer', 'Endometriose', 'Ovário Policístico'];
            DB::table($categoria)->insert(array_map(fn ($nome) => ['nomeTipoCategoria' => $nome], $categorias));
        }
    }

    public function down(): void
    {
        // Preserve a integração e os dados de catálogo compartilhados pelos sistemas.
    }
};
