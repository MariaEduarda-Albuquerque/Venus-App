<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DiarioEntrada extends Model
{
    protected $table = 'tbdiarioentrada';

    protected $primaryKey = 'codEntrada';

    public $timestamps = false;

    protected $fillable = [
        'codUsuario',
        'dataRegistro',
        'humor',
        'textoDiario',
    ];

    protected $casts = [
        'dataRegistro' => 'datetime',
        'dataAtualizacao' => 'datetime',
    ];

    public function influencias(): HasMany
    {
        return $this->hasMany(
            DiarioInfluencia::class,
            'codEntrada',
            'codEntrada'
        );
    }
}
