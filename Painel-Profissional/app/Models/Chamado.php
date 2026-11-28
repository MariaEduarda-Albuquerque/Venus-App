<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// Chamado de suporte aberto pelo profissional. A tabela é a mesma que o painel admin lê na tela "Suporte".
class Chamado extends Model
{
    protected $table = 'tbChamadoSuporte';

    protected $primaryKey = 'codChamado';

    // A tabela só tem a data de abertura, não tem "atualizado em"
    const CREATED_AT = 'dataAbertura';
    const UPDATED_AT = null;

    protected $fillable = [
        'codProfissionalSaude',
        'assuntoChamado',
        'descricaoChamado',
        'anexoChamado',
        'statusChamado',
    ];

    protected function casts(): array
    {
        return ['dataAbertura' => 'datetime'];
    }

    public function respostas()
    {
        return $this->hasMany(RespostaChamado::class, 'codChamado', 'codChamado')->orderBy('dataResposta');
    }

    // Código mostrado na tela: ID 12
    public function codigo(): string
    {
        return 'ID ' . $this->codChamado;
    }
}
