<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// Resposta que a equipe (admin) escreveu para um chamado de suporte do profissional
class RespostaChamado extends Model
{
    protected $table = 'tbRespostaChamado';

    protected $primaryKey = 'codResposta';

    const CREATED_AT = 'dataResposta';
    const UPDATED_AT = null;

    protected $fillable = ['codChamado', 'codAdmin', 'autorResposta', 'mensagemResposta', 'anexosResposta'];

    protected function casts(): array
    {
        return [
            'dataResposta' => 'datetime',
            'anexosResposta' => 'array',
        ];
    }

    public function chamado()
    {
        return $this->belongsTo(Chamado::class, 'codChamado', 'codChamado');
    }
}
