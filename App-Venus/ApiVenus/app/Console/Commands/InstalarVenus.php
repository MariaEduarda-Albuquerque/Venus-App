<?php

namespace App\Console\Commands;

use App\Services\EstruturaCompartilhadaVenus;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use RuntimeException;

class InstalarVenus extends Command
{
    protected $signature = 'venus:instalar';

    protected $description = 'Instala apenas a estrutura Vênus e as migrações aditivas da entrega Venus, preservando dados existentes';

    public function handle(EstruturaCompartilhadaVenus $estrutura): int
    {
        try {
            if (! in_array(DB::getDriverName(), ['mysql', 'sqlite'], true)) {
                throw new RuntimeException('Esta entrega suporta MySQL/MariaDB e SQLite em memória para testes.');
            }

            // Laravel 12 pode listar outros bancos acessíveis se o schema não for
            // informado. A instalação considera somente o banco desta conexão.
            $schema = DB::getDriverName() === 'mysql' ? DB::getDatabaseName() : null;
            $sql = file_get_contents(database_path('schema/venus-base.sql'));
            if (Schema::getTableListing($schema) === []) {
                if (DB::getDriverName() === 'sqlite') {
                    if (DB::getDatabaseName() !== ':memory:') {
                        throw new RuntimeException('A importação SQLite é exclusiva dos testes com DB_DATABASE=:memory:.');
                    }
                    $this->importarSqlite($sql);
                } else {
                    foreach (explode(';', $sql) as $instrucao) {
                        $instrucao = trim($instrucao);
                        if ($instrucao === '') {
                            continue;
                        }
                        if (! preg_match('/^(CREATE TABLE|ALTER TABLE)\s/i', $instrucao)) {
                            throw new RuntimeException('O arquivo base deve conter somente CREATE TABLE e ALTER TABLE, sem dados.');
                        }
                        DB::unprepared($instrucao);
                    }
                }
                $this->info('Estrutura base criada sem importar registros.');
            } else {
                $this->info('Base existente preservada; a estrutura base não será reimportada.');
            }

            foreach (['tbusuario', 'tbconteudo', 'tbtipoconteudo', 'tbdenuncia'] as $tabela) {
                if (! Schema::hasTable($tabela)) {
                    throw new RuntimeException("A base não contém {$tabela}. Confira a conexão do Vênus.");
                }
            }
            $categorias = Schema::hasTable('codtipocategoria') ? 'codtipocategoria' : 'tbtipocategoria';
            if (! Schema::hasTable($categorias)) {
                throw new RuntimeException('A tabela compartilhada de categorias não foi encontrada.');
            }
            if (Schema::hasTable('codtipocategoria') && Schema::hasTable('tbtipocategoria')) {
                $categoriasApp = DB::table('codtipocategoria')->pluck('nomeTipoCategoria', 'codTipoCategoria')->all();
                $categoriasPainel = DB::table('tbtipocategoria')->pluck('nomeTipoCategoria', 'codTipoCategoria')->all();
                if ($categoriasApp != $categoriasPainel) {
                    throw new RuntimeException('As tabelas de categorias têm IDs diferentes. Confira a base compartilhada antes de instalar.');
                }
            }
            if (DB::getDriverName() === 'mysql') {
                $estrutura->completar($sql, $categorias);
            }

            // A migração do mapa é aditiva mesmo quando a base já contém as unidades.
            $resultado = $this->call('migrate', [
                '--path' => [
                    'database/migrations/2026_10_18_120000_alinha_mapa_sus_ao_banco.php',
                    'database/migrations/entrega_venus',
                    'database/migrations/2026_11_20_165617_create_tbdiarioentrada_table.php',
                    'database/migrations/2026_11_20_165654_create_tbdiarioinfluencia_table.php',
                    'database/migrations/2026_11_20_190557_adaptar_tabelas_saude_para_api.php',
                    'database/migrations/2026_11_20_210648_add_campos_privacidade_to_tbusuario_table.php',
                    'database/migrations/2026_11_20_211342_add_preferencias_extras_to_tbusuario_table.php',
                    'database/migrations/2026_11_20_211611_create_tbpreferencianotificacao_table.php',
                ],
                '--force' => true,
            ]);
            if ($resultado !== self::SUCCESS) {
                return $resultado;
            }
            $this->info('Entrega Venus instalada. Dados demonstrativos são opcionais: php artisan venus:demo.');

            return self::SUCCESS;
        } catch (\Throwable $erro) {
            $this->error($erro->getMessage());

            return self::FAILURE;
        }
    }

    /**
     * Adapta o mesmo DDL somente para testes: SQLite exige PK/FK no CREATE TABLE.
     * Produção usa o arquivo MySQL original integral, sem esta conversão.
     */
    private function importarSqlite(string $sql): void
    {
        preg_match_all('/CREATE TABLE `([^`]+)` \((.*?)\) ENGINE=.*?;/s', $sql, $tabelas, PREG_SET_ORDER);
        foreach ($tabelas as $tabela) {
            [, $nome, $corpo] = $tabela;
            preg_match_all('/ALTER TABLE `' . preg_quote($nome, '/') . '`\s+(.*?);/s', $sql, $alteracoes);
            $alter = implode("\n", $alteracoes[1]);
            preg_match('/ADD PRIMARY KEY\s*\(([^)]+)\)/', $alter, $primaria);
            preg_match('/MODIFY `([^`]+)`[^;\n]*AUTO_INCREMENT/', $alter, $incremento);

            $colunas = [];
            foreach (explode("\n", $corpo) as $linha) {
                $linha = rtrim(trim($linha), ',');
                if ($linha === '') {
                    continue;
                }
                if ($incremento && str_starts_with($linha, '`' . $incremento[1] . '` ')) {
                    $linha = '`' . $incremento[1] . '` INTEGER PRIMARY KEY AUTOINCREMENT';
                } else {
                    $linha = preg_replace("/enum\((?:'[^']*'(?:,)?)+\)/i", 'TEXT', $linha);
                    $linha = preg_replace('/\s+UNSIGNED\b/i', '', $linha);
                    $linha = preg_replace('/\s+ON UPDATE current_timestamp\(\)/i', '', $linha);
                    $linha = str_ireplace('current_timestamp()', 'CURRENT_TIMESTAMP', $linha);
                }
                $colunas[] = $linha;
            }
            if ($primaria && ! $incremento) {
                $colunas[] = 'PRIMARY KEY (' . $primaria[1] . ')';
            }
            preg_match_all('/ADD UNIQUE KEY `[^`]+`\s*\(([^)]+)\)/', $alter, $unicos);
            foreach ($unicos[1] as $coluna) {
                $colunas[] = 'UNIQUE (' . $coluna . ')';
            }
            preg_match_all('/ADD CONSTRAINT `[^`]+` (FOREIGN KEY[^;\n]+)/', $alter, $estrangeiras);
            foreach ($estrangeiras[1] as $estrangeira) {
                $colunas[] = rtrim(trim($estrangeira), ',');
            }
            DB::statement('CREATE TABLE `' . $nome . '` (' . implode(', ', $colunas) . ')');
        }
    }
}
