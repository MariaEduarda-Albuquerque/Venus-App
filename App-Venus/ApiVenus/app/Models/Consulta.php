<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Consulta extends Model
{
    use UsaTabelaDiario;

    private const TABELA_DIARIO_ANTIGA = 'tbConsulta';
    private const TABELA_DIARIO = 'tbdiarioconsulta';
    private const COLUNA_DIARIO = 'especialidadeConsulta';

    protected $table = self::TABELA_DIARIO_ANTIGA;
    protected $primaryKey = 'codConsulta';
    protected $fillable = ['codUsuario', 'especialidadeConsulta', 'profissionalConsulta', 'localConsulta', 'dataConsulta', 'motivoConsulta'];
    protected $hidden = ['codUsuario'];
}
