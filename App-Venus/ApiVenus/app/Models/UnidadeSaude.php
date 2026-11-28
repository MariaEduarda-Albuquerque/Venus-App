<?php

namespace App\Models;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;

/**
 * Tabela JÁ EXISTENTE no banco do projeto (tbunidadesaude). Os nomes das colunas
 * originais foram mantidos (endereco, latitude, longitude, telefone, horarioFuncionamento).
 * Colunas acrescentadas pela migration 2026_10_18_120000: abre, fecha, diasUteis,
 * vinteQuatroHoras e ativa.
 *
 * Serviços ficam em tbservicounidade + tbunidadeservico e a lotação vem das
 * avaliações recentes em tbavaliacaounidade (ver UnidadeSaudeController).
 */
class UnidadeSaude extends Model
{
    protected $table = 'tbunidadesaude';
    protected $primaryKey = 'codUnidade';
    public $timestamps = false;

    protected $fillable = [
        'nomeUnidade', 'tipoUnidade', 'endereco', 'latitude', 'longitude', 'telefone',
        'horarioFuncionamento', 'abre', 'fecha', 'diasUteis', 'vinteQuatroHoras', 'ativa',
    ];

    protected $casts = [
        'latitude' => 'float',
        'longitude' => 'float',
        'diasUteis' => 'boolean',
        'vinteQuatroHoras' => 'boolean',
        'ativa' => 'boolean',
    ];

    /**
     * Está aberta agora (horário de Brasília)?
     * true/false quando dá pra saber; null quando a unidade não tem horário utilizável.
     */
    public function abertaAgora(?Carbon $agora = null): ?bool
    {
        $agora = $agora ?? Carbon::now('America/Sao_Paulo');

        if ($this->vinteQuatroHoras) return true;

        $abre = $this->abre;
        $fecha = $this->fecha;
        $soDiasUteis = (bool) $this->diasUteis;

        // Sem horário estruturado: tenta ler do texto livre (ex.: "Seg a sex, 7h às 19h").
        if (!$abre || !$fecha) {
            $texto = (string) $this->horarioFuncionamento;
            if ($texto === '') return null;
            if (preg_match('/24\s*(h|horas)/iu', $texto)) return true;

            if (!preg_match('/(\d{1,2})\s*(?:[:h]\s*(\d{2}))?\s*(?:às|as|-|–|até|a)\s*(\d{1,2})\s*(?:[:h]\s*(\d{2}))?/iu', $texto, $m)) {
                return null;
            }
            $abre = sprintf('%02d:%02d:00', (int) $m[1], (int) ($m[2] ?? 0));
            $fecha = sprintf('%02d:%02d:00', (int) $m[3], (int) ($m[4] ?? 0));
            $soDiasUteis = preg_match('/seg.*sex/iu', $texto) && !preg_match('/s[áa]b|dom|todos/iu', $texto);
        }

        if ($soDiasUteis && $agora->isWeekend()) return false;

        $hora = $agora->format('H:i:s');
        return $hora >= $abre && $hora < $fecha;
    }
}
