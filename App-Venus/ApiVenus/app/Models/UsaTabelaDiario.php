<?php

namespace App\Models;

trait UsaTabelaDiario
{
    public function getTable()
    {
        if ($this->table === static::TABELA_DIARIO_ANTIGA &&
            ! $this->getConnection()->getSchemaBuilder()->hasColumn($this->table, static::COLUNA_DIARIO)) {
            $this->setTable(static::TABELA_DIARIO);
        }

        return parent::getTable();
    }
}
