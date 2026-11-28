<?php

namespace App\Models\Saude;

use Illuminate\Database\Eloquent\Model;

class ConsultaUsuario extends Model
{
    protected $table = 'tbconsultausuario';
    protected $primaryKey = 'codConsultaUsuario';
    public $timestamps = false;
    protected $guarded = [];
}
