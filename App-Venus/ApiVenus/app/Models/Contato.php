<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Contato extends Model
{
    protected $table = 'tbcontatousuario';

    protected $primaryKey = 'codContato';

    public $timestamps = false;

    protected $fillable = [
        'codUsuario',
        'emailContato',
        'assuntoContato',
        'mensagemContato',
        'statusContato',
    ];

    protected $casts = [
        'dataEnvio' => 'datetime',
    ];
}
