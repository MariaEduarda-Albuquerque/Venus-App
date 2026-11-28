<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Destaque extends Model
{
    protected $table = 'tbdestaque';

    protected $primaryKey = 'codDestaque';

    const CREATED_AT = 'dataCriacao';
    const UPDATED_AT = 'dataAtualizacao';

    protected $fillable = [
        'codAdmin',
        'tituloDestaque',
        'objetivoDestaque',
        'publicoAlvoDestaque',
        'faixaEtariaDestaque',
        'codTipoCategoria',
        'duracaoDias',
        'dataInicioDestaque',
        'dataFimDestaque',
        'mensagemPrincipalDestaque',
        'textoDestaque',
        'chamadaAcaoDestaque',
        'fontesDestaque',
        'tagsDestaque',
        'pecaPrincipalDestaque',
        'statusDestaque',
        'dataPublicacao',
    ];

    protected function casts(): array
    {
        return [
            'dataInicioDestaque' => 'date',
            'dataFimDestaque' => 'date',
            'dataPublicacao' => 'datetime',
            'dataCriacao' => 'datetime',
            'dataAtualizacao' => 'datetime',
        ];
    }

    public function categoria()
    {
        return $this->belongsTo(CategoriaConteudo::class, 'codTipoCategoria', 'codTipoCategoria');
    }

    public function admin()
    {
        return $this->belongsTo(User::class, 'codAdmin', 'codAdmin');
    }

    public function materiais()
    {
        return $this->hasMany(MaterialDestaque::class, 'codDestaque', 'codDestaque');
    }

    // As tags ficam no banco como JSON; aqui vira lista
    public function tags(): array
    {
        $lista = json_decode((string) $this->tagsDestaque, true);

        return is_array($lista) ? $lista : [];
    }

    // Passou da data final? Então a ação está encerrada.
    public function encerrado(): bool
    {
        return $this->dataFimDestaque !== null && now()->startOfDay()->gt($this->dataFimDestaque);
    }

    public function urlPeca(): ?string
    {
        return $this->pecaPrincipalDestaque ? route('arquivos.mostrar', ['caminho' => $this->pecaPrincipalDestaque]) : null;
    }
}
