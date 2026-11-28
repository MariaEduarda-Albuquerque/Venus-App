<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MaterialDestaque extends Model
{
    protected $table = 'tbmaterialdestaque';

    protected $primaryKey = 'codMaterialDestaque';

    const CREATED_AT = 'dataCriacao';
    const UPDATED_AT = null;

    protected $fillable = [
        'codDestaque',
        'caminhoMaterialDestaque',
        'nomeMaterialDestaque',
        'tamanhoMaterialDestaque',
    ];
}
