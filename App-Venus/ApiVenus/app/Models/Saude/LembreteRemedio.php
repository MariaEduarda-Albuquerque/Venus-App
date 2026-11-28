<?php

namespace App\Models\Saude;

use Illuminate\Database\Eloquent\Model;

class LembreteRemedio extends Model
{
    protected $table = 'tblembreteremedio';
    protected $primaryKey = 'codLembreteRemedio';
    public $timestamps = false;
    protected $guarded = [];
}
