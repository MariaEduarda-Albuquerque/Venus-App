<?php

use App\Models\RedefinicaoSenha;
use App\Support\ChaveVenus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Não escolher silenciosamente qual avaliação de uma base existente manter.
        $duplicada = DB::table('tbavaliacaoconteudo')
            ->select('codUsuario', 'codConteudo')->selectRaw('COUNT(*) AS quantidade')
            ->groupBy('codUsuario', 'codConteudo')->havingRaw('COUNT(*) > 1')->first();
        if ($duplicada) {
            throw new RuntimeException(
                "Existem avaliações duplicadas para codUsuario={$duplicada->codUsuario} e " .
                "codConteudo={$duplicada->codConteudo}. Revise as avaliações com a equipe responsável, " .
                'preserve o histórico necessário e execute php artisan venus:instalar novamente. Nenhuma avaliação foi removida.'
            );
        }

        if (! $this->hasIndex('tbavaliacaoconteudo', 'uq_avaliacao_usuario_conteudo')) {
            Schema::table('tbavaliacaoconteudo', fn (Blueprint $t) =>
                $t->unique(['codUsuario', 'codConteudo'], 'uq_avaliacao_usuario_conteudo'));
        }

        $preferencias = [
            'preferenciasNotificacaoUsuario' => fn (Blueprint $t) => $t->json('preferenciasNotificacaoUsuario')->nullable(),
            'filtrosInteresseUsuario' => fn (Blueprint $t) => $t->json('filtrosInteresseUsuario')->nullable(),
            'visibilidadePerfilUsuario' => fn (Blueprint $t) => $t->string('visibilidadePerfilUsuario', 20)->default('anonima'),
            'mostrarBioUsuario' => fn (Blueprint $t) => $t->boolean('mostrarBioUsuario')->default(false),
            'permitirApoioUsuario' => fn (Blueprint $t) => $t->boolean('permitirApoioUsuario')->default(true),
            'ocultarSensivelUsuario' => fn (Blueprint $t) => $t->boolean('ocultarSensivelUsuario')->default(false),
            'tamanhoFonteUsuario' => fn (Blueprint $t) => $t->decimal('tamanhoFonteUsuario', 3, 2)->default(0.25),
            'altoContrasteUsuario' => fn (Blueprint $t) => $t->boolean('altoContrasteUsuario')->default(false),
            'termosAceitosEmUsuario' => fn (Blueprint $t) => $t->timestamp('termosAceitosEmUsuario')->nullable(),
        ];
        foreach ($preferencias as $coluna => $definicao) {
            $this->addColumn('tbusuario', $coluna, $definicao);
        }

        if (DB::getDriverName() === 'mysql') {
            $tema = DB::selectOne("SHOW COLUMNS FROM `tbusuario` WHERE Field = 'temaUsuario'");
            if ($tema && str_starts_with($tema->Type, 'enum(') && ! str_contains($tema->Type, "'sistema'")) {
                $tipo = substr($tema->Type, 0, -1) . ",'sistema')";
                $padrao = DB::getPdo()->quote($tema->Default ?? 'claro');
                DB::statement("ALTER TABLE `tbusuario` MODIFY `temaUsuario` {$tipo} NOT NULL DEFAULT {$padrao}");
            }
            $alvo = DB::selectOne("SHOW COLUMNS FROM `tbdenuncia` WHERE Field = 'tipoAlvo'");
            if ($alvo && str_starts_with($alvo->Type, 'enum(') && ! str_contains($alvo->Type, "'conteudo'")) {
                $tipo = substr($alvo->Type, 0, -1) . ",'conteudo')";
                DB::statement("ALTER TABLE `tbdenuncia` MODIFY `tipoAlvo` {$tipo} NOT NULL");
            }
        }

        if (! Schema::hasTable(RedefinicaoSenha::TABELA) && ! Schema::hasTable(RedefinicaoSenha::TABELA_LEGADA)) {
            Schema::create(RedefinicaoSenha::TABELA, function (Blueprint $t) {
                $t->increments('codRedefinicaoSenha');
                $t->string('emailUsuario', 150)->index();
                $t->string('codigoRedefinicao', 255);
                $t->timestamp('expiraEmRedefinicao');
                $t->boolean('usadoRedefinicao')->default(false);
                $t->timestamps();
            });
        }

        if (! Schema::hasTable('tbvisualizacaoconteudo')) {
            Schema::create('tbvisualizacaoconteudo', function (Blueprint $t) {
                ChaveVenus::coluna($t, 'codConteudo', 'tbconteudo', 'codConteudo');
                $t->char('identificadorVisualizacao', 64);
                $t->dateTime('ultimaVisualizacaoEm');
                $t->primary(['codConteudo', 'identificadorVisualizacao'], 'pk_visualizacao_conteudo');
                $t->foreign('codConteudo')->references('codConteudo')->on('tbconteudo')->cascadeOnDelete();
            });
        }

        if (! Schema::hasTable('tbconquistausuario')) {
            Schema::create('tbconquistausuario', function (Blueprint $t) {
                ChaveVenus::coluna($t, 'codUsuario', 'tbusuario', 'codUsuario');
                ChaveVenus::coluna($t, 'codTrilha', 'tbtrilhaaprendizado', 'codTrilha');
                $t->dateTime('conquistadoEm');
                $t->primary(['codUsuario', 'codTrilha'], 'pk_conquista_usuario');
                $t->foreign('codUsuario')->references('codUsuario')->on('tbusuario')->cascadeOnDelete();
                $t->foreign('codTrilha')->references('codTrilha')->on('tbtrilhaaprendizado')->cascadeOnDelete();
            });
        }

        $this->addColumn('tbforumpublicacao', 'aliasAnonimo', fn (Blueprint $t) => $t->string('aliasAnonimo', 80)->nullable());
        $this->addColumn('tbforumpublicacao', 'statusPublicacao', fn (Blueprint $t) => $t->string('statusPublicacao', 20)->default('publicado'));
        $this->addColumn('tbforumpublicacao', 'excluidoEm', fn (Blueprint $t) => $t->dateTime('excluidoEm')->nullable());
        $this->addColumn('tbforumresposta', 'anonima', fn (Blueprint $t) => $t->boolean('anonima')->default(false));
        $this->addColumn('tbforumresposta', 'aliasAnonimo', fn (Blueprint $t) => $t->string('aliasAnonimo', 80)->nullable());
        $this->addColumn('tbforumresposta', 'statusResposta', fn (Blueprint $t) => $t->string('statusResposta', 20)->default('publicado'));
        $this->addColumn('tbforumresposta', 'excluidoEm', fn (Blueprint $t) => $t->dateTime('excluidoEm')->nullable());

        if (! Schema::hasTable('tbcomunidadebloqueio')) {
            Schema::create('tbcomunidadebloqueio', function (Blueprint $t) {
                $t->increments('codBloqueio');
                ChaveVenus::coluna($t, 'codUsuario', 'tbusuario', 'codUsuario');
                ChaveVenus::coluna($t, 'codUsuarioBloqueado', 'tbusuario', 'codUsuario');
                $t->string('nomeExibicao', 120);
                $t->dateTime('dataBloqueio')->useCurrent();
                $t->unique(['codUsuario', 'codUsuarioBloqueado'], 'uq_bloqueio_usuario_alvo');
                $t->index('codUsuarioBloqueado');
                $t->foreign('codUsuario')->references('codUsuario')->on('tbusuario')->cascadeOnDelete();
                $t->foreign('codUsuarioBloqueado')->references('codUsuario')->on('tbusuario')->cascadeOnDelete();
            });
        }
    }

    private function addColumn(string $tabela, string $coluna, Closure $definicao): void
    {
        if (! Schema::hasColumn($tabela, $coluna)) {
            Schema::table($tabela, $definicao);
        }
    }

    private function hasIndex(string $tabela, string $indice): bool
    {
        if (DB::getDriverName() === 'sqlite') {
            return collect(DB::select('PRAGMA index_list("' . $tabela . '")'))->contains('name', $indice);
        }

        return DB::table('information_schema.statistics')->where('table_schema', DB::getDatabaseName())
            ->where('table_name', $tabela)->where('index_name', $indice)->exists();
    }

    public function down(): void
    {
        // Migração de compatibilidade: rollback não apaga dados nem campos já existentes.
    }
};
