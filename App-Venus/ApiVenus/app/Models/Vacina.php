<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Vacina extends Model
{
    use UsaTabelaDiario;

    private const TABELA_DIARIO_ANTIGA = 'tbVacina';
    private const TABELA_DIARIO = 'tbdiariovacina';
    private const COLUNA_DIARIO = 'aplicadaVacina';

    protected $table = self::TABELA_DIARIO_ANTIGA;
    protected $primaryKey = 'codVacina';
    protected $fillable = ['codUsuario', 'nomeVacina', 'doseVacina', 'dataVacina', 'aplicadaVacina'];
    protected $casts = ['aplicadaVacina' => 'boolean'];
    protected $hidden = ['codUsuario'];
}
