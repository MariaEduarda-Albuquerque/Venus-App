<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Log;

class Atividade extends Model
{
    protected $table = 'tbAtividadeAdmin';

    protected $primaryKey = 'codAtividade';

    // A tabela só tem a data em que a ação aconteceu
    const CREATED_AT = 'dataAtividade';
    const UPDATED_AT = null;

    protected $fillable = [
        'codAdmin',
        'tituloAtividade',
        'detalheAtividade',
    ];

    protected function casts(): array
    {
        return [
            'dataAtividade' => 'datetime',
        ];
    }

    /**
     * Guarda uma ação do administrador que está logado.
     * Ex.: Atividade::registrar('Aprovou cadastro profissional', 'Dra. Helena Rocha · CRM')
     * Se der erro (ex.: a tabela ainda não foi criada), só anota no log: a ação principal nunca falha por causa disso.
     */
    public static function registrar(string $titulo, ?string $detalhe = null): void
    {
        try {
            if (!session()->has('id')) {
                return;
            }

            static::create([
                'codAdmin' => session('id'),
                'tituloAtividade' => $titulo,
                'detalheAtividade' => $detalhe !== null ? mb_substr($detalhe, 0, 255) : null,
            ]);
        } catch (\Throwable $e) {
            Log::warning('Não foi possível registrar a atividade do administrador', ['erro' => $e->getMessage()]);
        }
    }
}
