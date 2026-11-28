<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Conteudo extends Model
{
    protected $table = 'tbconteudo';

    protected $primaryKey = 'codConteudo';

    const CREATED_AT = 'dataCriacao';
    const UPDATED_AT = 'dataAtualizacao';

    protected $fillable = [
        'codAdmin',
        'tituloConteudo',
        'objetivoConteudo',
        'corpoConteudo',
        'capaConteudo',
        'tempoLeituraMinutos',
        'codTipoCategoria',
        'codTipoConteudo',
        'codProfissionalSaude',
        'statusConteudo',
        'motivoRecusaConteudo',
        'dataPublicacao',
        'visualizacoesConteudo',
        'curtidasConteudo',
        'inscritasConteudo',
        'arquivadoEm',
        'dataPlanejadaConteudo',
        'dataRevisaoConteudo',
        'publicoAlvoConteudo',
        'periodoInicioConteudo',
        'periodoFimConteudo',
        'tagsConteudo',
        'mensagemPrincipalConteudo',
        'chamadaAcaoConteudo',
        'fontesConteudo',
        'fundoConteudo',
    ];

    protected function casts(): array
    {
        return [
            'dataCriacao' => 'datetime',
            'dataAtualizacao' => 'datetime',
            'dataPublicacao' => 'datetime',
            'arquivadoEm' => 'datetime',
            'dataRevisaoConteudo' => 'datetime',
            'dataPlanejadaConteudo' => 'date',
            'periodoInicioConteudo' => 'date',
            'periodoFimConteudo' => 'date',
            'tempoLeituraMinutos' => 'integer',
            'visualizacoesConteudo' => 'integer',
            'curtidasConteudo' => 'integer',
            'inscritasConteudo' => 'integer',
        ];
    }

    public function categoria()
    {
        return $this->belongsTo(
            CategoriaConteudo::class,
            'codTipoCategoria',
            'codTipoCategoria'
        );
    }

    public function formato()
    {
        return $this->belongsTo(
            TipoConteudo::class,
            'codTipoConteudo',
            'codTipoConteudo'
        );
    }

    public function admin()
    {
        return $this->belongsTo(
            User::class,
            'codAdmin',
            'codAdmin'
        );
    }

    public function profissional()
    {
        return $this->belongsTo(
            Profissional::class,
            'codProfissionalSaude',
            'codProfissionalSaude'
        );
    }

    const GRUPOS = [
        'rascunho' => 'Rascunho',
        'revisao' => 'Em revisão',
        'publicado' => 'Publicado',
        'recusado' => 'Recusado',
    ];

    private const GRUPO_POR_STATUS = [
        'rascunho' => 'rascunho',
        'em_revisao' => 'revisao',
        'publicado' => 'publicado',
        'recusado' => 'recusado',

        'Rascunho' => 'rascunho',
        'Pendente' => 'revisao',
        'Em revisão' => 'revisao',
        'Em análise' => 'revisao',
        'Publicado' => 'publicado',
        'Recusado' => 'recusado',
    ];

    public function grupoStatus(): string
    {
        return self::GRUPO_POR_STATUS[$this->statusConteudo] ?? 'rascunho';
    }

    public function nomeAutor(): string
    {
        return $this->profissional?->nomeProfissionalSaude
            ?? $this->admin?->nomeAdmin
            ?? 'Autor desconhecido';
    }

    // Código mostrado na tela: CO000011
    public function codigo(): string
    {
        return 'CO' . str_pad((string) $this->codConteudo, 6, '0', STR_PAD_LEFT);
    }

    // Fontes: usa a coluna própria (conteúdos do profissional); se vazia, as do fim do texto (conteúdos do admin)
    public function fontesTexto(): string
    {
        $coluna = trim((string) $this->fontesConteudo);

        return $coluna !== '' ? $coluna : $this->fontes();
    }

    public function textoSemFontes(): string
    {
        return trim(
            explode(
                "\n\nFontes e referências:\n",
                (string) $this->corpoConteudo,
                2
            )[0]
        );
    }

    public function fontes(): string
    {
        return trim(
            explode(
                "\n\nFontes e referências:\n",
                (string) $this->corpoConteudo,
                2
            )[1] ?? ''
        );
    }

    public static function calcularTempoLeitura(?string $texto): int
    {
        preg_match_all(
            '/[\p{L}\p{N}]+/u',
            strip_tags($texto ?? ''),
            $palavras
        );

        return max(1, (int) ceil(count($palavras[0]) / 200));
    }
}
