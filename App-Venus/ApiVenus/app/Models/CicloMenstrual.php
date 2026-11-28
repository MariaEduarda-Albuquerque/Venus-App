<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CicloMenstrual extends Model
{
    protected $table = 'tbciclomenstrual';

    protected $primaryKey = 'codCiclo';

    public $timestamps = false;

    protected $fillable = [
        'codUsuario',
        'dataInicio',
        'duracaoDias',
    ];

    protected $casts = [
        'dataInicio' => 'date:Y-m-d',
        'duracaoDias' => 'integer',
    ];

    public function sintomas(): HasMany
    {
        return $this->hasMany(
            CicloSintoma::class,
            'codCiclo',
            'codCiclo'
        );
    }
}
