<?php

namespace App\Support;

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Schema\ColumnDefinition;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

final class ChaveVenus
{
    public static function tipo(string $tabela, string $campo): string
    {
        if (DB::getDriverName() === 'sqlite') {
            return 'int unsigned';
        }

        $tipo = strtolower(Schema::getColumnType($tabela, $campo, true));
        if (! preg_match('/^(tinyint|smallint|mediumint|int|bigint)(?:\(\d+\))?(?: unsigned)?$/', $tipo)) {
            throw new \RuntimeException("Tipo de identificador incompatível em {$tabela}.{$campo}.");
        }

        return $tipo;
    }

    public static function coluna(Blueprint $tabela, string $nome, string $origem, string $chave): ColumnDefinition
    {
        $tipo = self::tipo($origem, $chave);
        $unsigned = str_ends_with($tipo, ' unsigned');
        return match (strtok($tipo, '( ')) {
            'tinyint' => $tabela->tinyInteger($nome, unsigned: $unsigned),
            'smallint' => $tabela->smallInteger($nome, unsigned: $unsigned),
            'mediumint' => $tabela->mediumInteger($nome, unsigned: $unsigned),
            'bigint' => $tabela->bigInteger($nome, unsigned: $unsigned),
            default => $tabela->integer($nome, unsigned: $unsigned),
        };
    }
}
