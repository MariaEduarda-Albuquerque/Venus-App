<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// Resposta do admin a um chamado de suporte
class RespostaChamado extends Model
{
    protected $table = 'tbRespostaChamado';

    protected $primaryKey = 'codResposta';

    const CREATED_AT = 'dataResposta';
    const UPDATED_AT = null;

    protected $fillable = [
        'codChamado',
        'codAdmin',
        'autorResposta',
        'mensagemResposta',
        'anexosResposta',
    ];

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

    // Anexos prontos para a tela: [['nome' => ..., 'url' => ...], ...]
    public function anexosParaTela(): array
    {
        return collect($this->anexosResposta ?? [])->map(fn ($caminho) => [
            'nome' => basename($caminho),
            'url' => route('arquivos.mostrar', ['caminho' => $caminho]),
        ])->values()->all();
    }
}
