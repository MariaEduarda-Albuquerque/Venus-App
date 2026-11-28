<?php

namespace App\Models\Saude;

use Illuminate\Database\Eloquent\Model;

class Vacina extends Model
{
    protected $table = 'tbvacina';
    protected $primaryKey = 'codVacina';
    public $timestamps = false;
    protected $guarded = [];
}
