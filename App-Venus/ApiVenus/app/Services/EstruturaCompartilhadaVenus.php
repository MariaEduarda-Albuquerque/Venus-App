<?php

namespace App\Services;

use App\Support\ChaveVenus;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use RuntimeException;

/** Instala somente tabelas do app que faltam numa base já criada pelos painéis. */
final class EstruturaCompartilhadaVenus
{
    private const TABELAS = [
        'personal_access_tokens', 'tbavaliacaoconteudo', 'tbconteudosalvo',
        'tbtrilhaaprendizado', 'tbtrilhaconteudo', 'tbprogressotrilha',
        'tbforumpublicacao', 'tbforumresposta', 'tbforumreacao', 'tbinteresseusuario',
        'tbservicounidade', 'tbunidadesaude', 'tbavaliacaounidade',
        'tbciclomenstrual', 'tbsintomaciclo', 'tbexame', 'tbvacina', 'tblembreteremedio',
    ];

    public function completar(string $sql, string $categorias): void
    {
        foreach (self::TABELAS as $nome) {
            if (! Schema::hasTable($nome)) {
                DB::unprepared($this->definicao($sql, $nome, $categorias));
            }
        }
    }

    private function definicao(string $sql, string $nome, string $categorias): string
    {
        if (! preg_match('/CREATE TABLE `'.$nome.'` \((.*?)\) (ENGINE=[^;]+);/s', $sql, $definicao)) {
            throw new RuntimeException("A estrutura da tabela {$nome} está ausente.");
        }

        $colunas = [];
        foreach (explode("\n", trim($definicao[1])) as $linha) {
            $linha = rtrim(trim($linha), ',');
            if (preg_match('/^`([^`]+)` /', $linha, $campo)) {
                $colunas[$campo[1]] = $linha;
            }
        }

        preg_match_all('/ALTER TABLE `'.$nome.'`\s+([^;]+);/', $sql, $alteracoes);
        $indices = [];
        foreach ($alteracoes[1] as $alteracao) {
            foreach (explode("\n", $alteracao) as $linha) {
                $linha = rtrim(trim($linha), ',');
                if (preg_match('/^MODIFY `([^`]+)` (.+?) AUTO_INCREMENT(?:, AUTO_INCREMENT=\d+)?$/', $linha, $campo)) {
                    $colunas[$campo[1]] = "`{$campo[1]}` {$campo[2]} AUTO_INCREMENT";
                    continue;
                }
                if (str_starts_with($linha, 'ADD ')) {
                    $indices[] = substr($linha, 4);
                }
            }
        }

        foreach ($indices as &$indice) {
            if (! preg_match('/FOREIGN KEY \(`([^`]+)`\) REFERENCES `([^`]+)` \(`([^`]+)`\)/', $indice, $fk)) {
                continue;
            }
            [, $chave, $referencia, $campo] = $fk;
            if ($referencia === 'codtipocategoria') {
                $indice = str_replace('REFERENCES `codtipocategoria`', "REFERENCES `{$categorias}`", $indice);
                $referencia = $categorias;
            }
            $tipo = ChaveVenus::tipo($referencia, $campo);
            $colunas[$chave] = preg_replace(
                '/^(`[^`]+` )\w+(?:\(\d+\))?(?: UNSIGNED)?/i',
                '$1'.$tipo,
                $colunas[$chave]
            );
        }
        unset($indice);

        return "CREATE TABLE `{$nome}` (".implode(",\n", [...array_values($colunas), ...$indices]).') '.$definicao[2];
    }
}
