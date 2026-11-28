<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CicloSintoma extends Model
{
    protected $table = 'tbsintomaciclo';

    protected $primaryKey = null;

    public $incrementing = false;

    public $timestamps = false;

    protected $fillable = [
        'codCiclo',
        'dataRegistro',
        'sintoma',
    ];

    protected $casts = [
        'dataRegistro' => 'date:Y-m-d',
    ];
}
