<?php

namespace Database\Seeders\Concerns;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Schema;

/**
 * Deixa os seeders tolerantes a diferenças de esquema: só grava as colunas
 * que existem de verdade na tabela do model. Se alguma coluna opcional
 * (ex.: objetivoConteudo, arquivadoEm) não existir no seu banco, ela é
 * ignorada em vez de quebrar o seeder.
 */
trait UsaColunasExistentes
{
    protected function soColunasExistentes(Model $modelo, array $atributos): array
    {
        $colunas = array_map('strtolower', Schema::getColumnListing($modelo->getTable()));

        return array_filter(
            $atributos,
            fn ($valor, $chave) => in_array(strtolower($chave), $colunas, true),
            ARRAY_FILTER_USE_BOTH
        );
    }

    /** Cria ou atualiza (sem duplicar) ignorando $fillable e colunas inexistentes. */
    protected function gravar(Model $modelo, array $atributos): Model
    {
        $modelo->forceFill($this->soColunasExistentes($modelo, $atributos))->save();

        return $modelo;
    }
}
