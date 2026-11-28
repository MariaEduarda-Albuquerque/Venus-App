<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Schema;

/**
 * Feedback enviado pelo app (somente leitura no painel).
 *
 * A tabela tbfeedback é compartilhada com a API do app. Ela pode ter dois formatos:
 *  - o do app:    nota, comentario, dataFeedback ("Avalie este app")
 *  - o do painel: mensagemFeedback, dataEnvio (+ nota, adicionada por migration)
 * Os acessores abaixo leem qualquer um dos dois.
 */
class Feedback extends Model
{
    protected $table = 'tbfeedback';

    protected $primaryKey = 'codFeedback';

    public $timestamps = false;

    protected $guarded = [];

    private static array $colunas = [];

    private static function tem(string $coluna): bool
    {
        if (!self::$colunas) {
            self::$colunas = array_map('strtolower', Schema::getColumnListing('tbfeedback'));
        }

        return in_array(strtolower($coluna), self::$colunas, true);
    }

    // Coluna com a data do envio, conforme o formato da tabela
    public static function colunaData(): string
    {
        return self::tem('dataEnvio') ? 'dataEnvio' : 'dataFeedback';
    }

    // Só os feedbacks das usuárias do app (exclui os de profissionais)
    public function scopeDasUsuarias($query)
    {
        return self::tem('autorTipo')
            ? $query->where('autorTipo', 'usuaria')
            : $query->whereNull('codProfissionalSaude');
    }

    public function usuaria()
    {
        return $this->belongsTo(Usuaria::class, 'codUsuario', 'codUsuario');
    }

    public function profissional()
    {
        return $this->belongsTo(Profissional::class, 'codProfissionalSaude', 'codProfissionalSaude');
    }

    // Código mostrado na tela: FE000008
    public function codigo(): string
    {
        return 'FE' . str_pad((string) $this->codFeedback, 6, '0', STR_PAD_LEFT);
    }

    // E-mail de quem enviou (null = anônimo)
    public function getEmailAttribute(): ?string
    {
        return $this->usuaria?->emailUsuario
            ?: $this->profissional?->emailProfissionalSaude
            ?: null;
    }

    public function getNomeRemetenteAttribute(): ?string
    {
        return $this->usuaria?->nomeUsuario
            ?: $this->profissional?->nomeProfissionalSaude
            ?: null;
    }

    // Estrelas dadas (1 a 5); null quando o feedback não tem nota
    public function getEstrelasAttribute(): ?int
    {
        $nota = $this->attributes['nota'] ?? null;

        return $nota === null ? null : max(0, min(5, (int) $nota));
    }

    public function getMensagemAttribute(): string
    {
        $texto = trim((string) ($this->attributes['mensagemFeedback'] ?? $this->attributes['comentario'] ?? ''));

        return $texto !== '' ? $texto : 'Sem comentário escrito.';
    }

    public function getAssuntoAttribute(): string
    {
        $assunto = trim((string) ($this->attributes['assuntoFeedback'] ?? ''));

        return $assunto !== '' ? $assunto : 'Avaliação do app';
    }

    public function getEnviadoEmAttribute(): ?Carbon
    {
        $valor = $this->attributes['dataEnvio'] ?? $this->attributes['dataFeedback'] ?? null;

        return $valor ? Carbon::parse($valor) : null;
    }
}
