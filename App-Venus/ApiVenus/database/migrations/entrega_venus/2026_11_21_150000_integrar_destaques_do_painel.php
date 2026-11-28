<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('tbdestaque')) {
            return;
        }

        if (Schema::hasColumn('tbdestaque', 'dataterminoDestaque')) {
            $this->compatibilizarLegado();
        }

        if (! Schema::hasTable('tbmaterialdestaque')) {
            Schema::create('tbmaterialdestaque', function (Blueprint $table) {
                $table->id('codMaterialDestaque');
                $table->unsignedBigInteger('codDestaque');
                $table->string('caminhoMaterialDestaque', 255);
                $table->string('nomeMaterialDestaque', 255);
                $table->unsignedInteger('tamanhoMaterialDestaque')->default(0);
                $table->timestamp('dataCriacao')->useCurrent();

                $table->foreign('codDestaque', 'tbmaterialdestaque_coddestaque_foreign')
                    ->references('codDestaque')->on('tbdestaque')->cascadeOnDelete();
            });
        }
    }

    private function compatibilizarLegado(): void
    {
        $this->compatibilizarColunasLegadas();

        $colunas = [
            'codAdmin' => fn (Blueprint $t) => $t->unsignedBigInteger('codAdmin')->nullable(),
            'codTipoCategoria' => fn (Blueprint $t) => $t->unsignedBigInteger('codTipoCategoria')->nullable(),
            'duracaoDias' => fn (Blueprint $t) => $t->unsignedSmallInteger('duracaoDias')->nullable(),
            'dataFimDestaque' => fn (Blueprint $t) => $t->date('dataFimDestaque')->nullable(),
            'textoDestaque' => fn (Blueprint $t) => $t->text('textoDestaque')->nullable(),
            'chamadaAcaoDestaque' => fn (Blueprint $t) => $t->string('chamadaAcaoDestaque', 30)->nullable(),
            'fontesDestaque' => fn (Blueprint $t) => $t->text('fontesDestaque')->nullable(),
            'pecaPrincipalDestaque' => fn (Blueprint $t) => $t->string('pecaPrincipalDestaque', 255)->nullable(),
            'dataPublicacao' => fn (Blueprint $t) => $t->timestamp('dataPublicacao')->nullable(),
            'dataCriacao' => fn (Blueprint $t) => $t->timestamp('dataCriacao')->nullable(),
            'dataAtualizacao' => fn (Blueprint $t) => $t->timestamp('dataAtualizacao')->nullable(),
        ];

        foreach ($colunas as $nome => $adicionar) {
            if (! Schema::hasColumn('tbdestaque', $nome)) {
                Schema::table('tbdestaque', $adicionar);
            }
        }

        $origens = [
            'codAdmin' => 'admin_id',
            'duracaoDias' => 'duracaoDestaque',
            'dataFimDestaque' => 'dataterminoDestaque',
            'textoDestaque' => 'apresentacaoDestaque',
            'chamadaAcaoDestaque' => 'ctaDestaque',
            'fontesDestaque' => 'fontesreferenciaDestaque',
            'pecaPrincipalDestaque' => 'fotoprincipalDestaque',
            'dataCriacao' => 'created_at',
            'dataAtualizacao' => 'updated_at',
        ];
        foreach ($origens as $destino => $origem) {
            // A duração é ENUM no MariaDB. O texto representa os dias, não a posição no ENUM.
            $valor = $origem === 'duracaoDestaque' ? "CAST(`{$origem}` AS CHAR)" : "`{$origem}`";
            DB::table('tbdestaque')->whereNotNull('dataterminoDestaque')->whereNull($destino)
                ->update([$destino => DB::raw($valor)]);
        }

        $this->preencherOpcoesDoPainel();
    }

    private function compatibilizarColunasLegadas(): void
    {
        // Os nomes com diferença de caixa são devolvidos ao Eloquent como declarados no banco.
        $nomes = [
            'publicoalvoDestaque' => 'publicoAlvoDestaque',
            'faixaetariaDestaque' => 'faixaEtariaDestaque',
            'datainicioDestaque' => 'dataInicioDestaque',
            'mensagemprincipalDestaque' => 'mensagemPrincipalDestaque',
        ];

        if (DB::getDriverName() === 'mysql') {
            DB::statement("ALTER TABLE `tbdestaque`
                CHANGE COLUMN `publicoalvoDestaque` `publicoAlvoDestaque` VARCHAR(60) NOT NULL DEFAULT 'todas_as_usuarias',
                CHANGE COLUMN `faixaetariaDestaque` `faixaEtariaDestaque` VARCHAR(40) NOT NULL DEFAULT 'todas_as_idades',
                CHANGE COLUMN `datainicioDestaque` `dataInicioDestaque` DATE NOT NULL,
                CHANGE COLUMN `mensagemprincipalDestaque` `mensagemPrincipalDestaque` VARCHAR(80) NOT NULL,
                MODIFY COLUMN `statusDestaque` VARCHAR(20) NOT NULL DEFAULT 'ativa',
                MODIFY COLUMN `apresentacaoDestaque` TEXT NULL,
                MODIFY COLUMN `ctaDestaque` VARCHAR(30) NULL,
                MODIFY COLUMN `fontesreferenciaDestaque` TEXT NULL,
                MODIFY COLUMN `fotoprincipalDestaque` VARCHAR(255) NULL,
                MODIFY COLUMN `dataterminoDestaque` DATE NULL");
            return;
        }

        $existentes = Schema::getColumnListing('tbdestaque');
        foreach ($nomes as $origem => $destino) {
            if (in_array($origem, $existentes, true)) {
                Schema::table('tbdestaque', fn (Blueprint $t) => $t->renameColumn($origem, $destino));
            }
        }

        Schema::table('tbdestaque', function (Blueprint $t) {
            $t->string('publicoAlvoDestaque', 60)->default('todas_as_usuarias')->change();
            $t->string('faixaEtariaDestaque', 40)->default('todas_as_idades')->change();
            $t->string('statusDestaque', 20)->default('ativa')->change();
            $t->text('apresentacaoDestaque')->nullable()->change();
            $t->string('ctaDestaque', 30)->nullable()->change();
            $t->text('fontesreferenciaDestaque')->nullable()->change();
            $t->string('fotoprincipalDestaque', 255)->nullable()->change();
            $t->date('dataterminoDestaque')->nullable()->change();
        });
    }

    private function preencherOpcoesDoPainel(): void
    {
        $opcoes = [
            'publicoAlvoDestaque' => [
                'adolescentes_e_jovens' => 'Adolescentes e jovens',
                'mulheres_adultas' => 'Mulheres adultas',
                'gestantes' => 'Gestantes',
                'todas_as_usuarias' => 'Todas as usuárias',
            ],
            'faixaEtariaDestaque' => [
                '14_25' => '14 a 25 anos',
                '26_40' => '26 a 40 anos',
                '41_60' => '41 a 60 anos',
                'todas_as_idades' => 'Todas as idades',
            ],
        ];
        foreach ($opcoes as $coluna => $valores) {
            foreach ($valores as $origem => $rotulo) {
                DB::table('tbdestaque')->whereNotNull('dataterminoDestaque')->where($coluna, $origem)
                    ->update([$coluna => $rotulo]);
            }
        }

        $categorias = DB::table('codtipocategoria')->pluck('codTipoCategoria', 'nomeTipoCategoria')
            ->mapWithKeys(fn ($id, $nome) => [Str::slug($nome, '_') => $id]);
        foreach (['ists', 'saude_mental', 'saude_reprodutiva', 'prevencao_e_exames'] as $nome) {
            $id = $categorias->get($nome) ?? ($nome === 'ists' ? $categorias->get('ists_e_prevencao') : null);
            if ($id !== null) {
                DB::table('tbdestaque')->where('categoriaDestaque', $nome)->whereNotNull('dataterminoDestaque')
                    ->whereNull('codTipoCategoria')->update(['codTipoCategoria' => $id]);
            }
        }
    }

    public function down(): void
    {
        // As campanhas e os materiais são compartilhados com o painel.
    }
};
