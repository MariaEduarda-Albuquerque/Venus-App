<?php

namespace App\Models\Saude;

use Illuminate\Database\Eloquent\Model;

class Exame extends Model
{
    protected $table = 'tbexame';
    protected $primaryKey = 'codExame';
    public $timestamps = false;
    protected $guarded = [];
}
