<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Exame extends Model
{
    use UsaTabelaDiario;

    private const TABELA_DIARIO_ANTIGA = 'tbExame';
    private const TABELA_DIARIO = 'tbdiarioexame';
    private const COLUNA_DIARIO = 'tituloExame';

    protected $table = self::TABELA_DIARIO_ANTIGA;
    protected $primaryKey = 'codExame';
    protected $fillable = ['codUsuario', 'tituloExame', 'dataExame', 'arquivoExame', 'observacaoExame'];
    protected $hidden = ['codUsuario'];
}
