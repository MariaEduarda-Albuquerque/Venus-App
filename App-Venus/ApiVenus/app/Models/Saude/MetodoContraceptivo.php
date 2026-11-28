<?php

namespace App\Models\Saude;

use Illuminate\Database\Eloquent\Model;

class MetodoContraceptivo extends Model
{
    protected $table = 'tbmetodocontraceptivo';

    protected $primaryKey = 'codMetodoContraceptivo';

    public $timestamps = false;

    protected $guarded = [];
}