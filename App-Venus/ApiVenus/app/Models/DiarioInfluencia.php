<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DiarioInfluencia extends Model
{
    protected $table = 'tbdiarioinfluencia';

    protected $primaryKey = 'codEntrada';

    public $incrementing = false;

    public $timestamps = false;

    protected $fillable = [
        'codEntrada',
        'influencia',
    ];
}
