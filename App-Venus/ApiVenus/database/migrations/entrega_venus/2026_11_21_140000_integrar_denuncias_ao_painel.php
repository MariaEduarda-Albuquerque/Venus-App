<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const ORIGENS = [
        'forum_publicacao' => 'Fórum publicação',
        'forum_resposta' => 'Fórum resposta',
        'perfil_profissional' => 'Perfil profissional',
        'mensagem_chat' => 'mensagem_chat',
        'conteudo' => 'conteudo',
    ];

    private const STATUS = [
        'pendente' => 'Pendente',
        'em_analise' => 'Em análise',
        'resolvida' => 'Resolvida',
        'arquivada' => 'Arquivada',
    ];

    public function up(): void
    {
        if (! in_array(DB::getDriverName(), ['mysql', 'mariadb'], true)) {
            return;
        }

        $criarVistas = [];
        if ((int) DB::selectOne('SELECT @@lower_case_table_names AS valor')->valor === 0) {
            foreach (['tbusuario' => 'tbUsuario', 'tbdenuncia' => 'tbDenuncia'] as $original => $vista) {
                $objeto = DB::table('information_schema.TABLES')
                    ->where('TABLE_SCHEMA', DB::getDatabaseName())
                    ->whereRaw('BINARY TABLE_NAME = ?', [$vista])
                    ->value('TABLE_TYPE');

                if ($objeto === 'VIEW') {
                    $definicao = (array) DB::selectOne("SHOW CREATE VIEW `{$vista}`");
                    if (! preg_match('/\\bfrom\\s+(?:`[^`]+`\\.)?`'.preg_quote($original, '/').'`(?:\\s|$)/i', $definicao['Create View'])) {
                        throw new RuntimeException("A vista {$vista} já existe com uma origem diferente de {$original}.");
                    }
                } elseif ($objeto !== null) {
                    throw new RuntimeException("Há duas tabelas para a mesma integração, {$original} e {$vista}. Consolide a base compartilhada antes de prosseguir.");
                } else {
                    $criarVistas[$original] = $vista;
                }
            }
        }

        $origens = $this->validarColuna('tipoAlvo', self::ORIGENS);
        $status = $this->validarColuna('statusDenuncia', self::STATUS, 'Pendente');

        if ($origens) {
            $this->normalizarColuna('tipoAlvo', self::ORIGENS, $origens);
        }
        if ($status) {
            $this->normalizarColuna('statusDenuncia', self::STATUS, $status, 'Pendente');
        }

        // Views simples permitem ao painel ler e atualizar as mesmas linhas da API.
        foreach ($criarVistas as $original => $vista) {
            DB::statement("CREATE SQL SECURITY INVOKER VIEW `{$vista}` AS SELECT * FROM `{$original}`");
        }
    }

    private function validarColuna(string $coluna, array $valores, ?string $padrao = null): ?string
    {
        $citados = array_map(fn ($valor) => DB::getPdo()->quote($valor), array_values($valores));
        $enum = 'enum('.implode(',', $citados).')';
        $atual = DB::selectOne("SHOW COLUMNS FROM `tbdenuncia` WHERE Field = '{$coluna}'");
        if (! $atual) {
            throw new RuntimeException("A coluna tbdenuncia.{$coluna} não existe na base compartilhada.");
        }
        if ($atual->Type === $enum && $atual->Default === $padrao) {
            return null;
        }

        $permitidos = array_unique([...array_keys($valores), ...array_values($valores)]);
        $conhecidos = array_map(fn ($valor) => mb_strtolower($valor), $permitidos);
        if (DB::table('tbdenuncia')->whereNotIn(DB::raw("LOWER(`{$coluna}`)"), $conhecidos)->exists()) {
            throw new RuntimeException("A coluna tbdenuncia.{$coluna} contém valores desconhecidos pela instalação.");
        }

        return $enum;
    }

    private function normalizarColuna(string $coluna, array $valores, string $enum, ?string $padrao = null): void
    {
        $valorPadrao = $padrao === null ? '' : ' DEFAULT '.DB::getPdo()->quote($padrao);
        DB::statement("ALTER TABLE `tbdenuncia` MODIFY `{$coluna}` VARCHAR(32) NOT NULL{$valorPadrao}");
        foreach ($valores as $anterior => $novo) {
            if ($anterior !== $novo) {
                DB::table('tbdenuncia')->whereRaw("LOWER(`{$coluna}`) = ?", [$anterior])->update([$coluna => $novo]);
            }
        }
        DB::statement("ALTER TABLE `tbdenuncia` MODIFY `{$coluna}` {$enum} NOT NULL{$valorPadrao}");
    }

    public function down(): void
    {
        // Conserva as denúncias registradas e as vistas utilizadas pelo painel compartilhado.
    }
};
