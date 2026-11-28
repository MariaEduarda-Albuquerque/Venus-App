<?php

namespace App\Models\Saude;

use Illuminate\Database\Eloquent\Model;

class RegistroDoseRemedio extends Model
{
    protected $table = 'tbregistrodoseremedio';

    protected $primaryKey = 'codRegistroDoseRemedio';

    public $timestamps = false;

    protected $guarded = [];
}