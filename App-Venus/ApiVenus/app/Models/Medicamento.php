<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Medicamento extends Model
{
    protected $table = 'tbMedicamento';
    protected $primaryKey = 'codMedicamento';
    protected $fillable = ['codUsuario', 'nomeMedicamento', 'frequenciaMedicamento', 'horarioMedicamento', 'lembreteMedicamento'];
    protected $casts = ['lembreteMedicamento' => 'boolean'];
    protected $hidden = ['codUsuario'];
}
