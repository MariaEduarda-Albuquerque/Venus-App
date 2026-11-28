<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ChamadoSuporte extends Model
{
    protected $table = 'tbchamadosuporte';
    protected $primaryKey = 'codChamado';

    const CREATED_AT = 'dataCriacao';
    const UPDATED_AT = null;

    protected $fillable = ['codProfissionalSaude', 'descricaoChamado', 'statusChamado'];

    protected $casts = [
        'dataCriacao' => 'datetime',
    ];
}
