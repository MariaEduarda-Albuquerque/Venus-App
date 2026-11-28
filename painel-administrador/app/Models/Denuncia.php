<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class Denuncia extends Model
{
    protected $table = 'tbDenuncia';

    protected $primaryKey = 'codDenuncia';

    // A tabela só tem a data de criação (dataDenuncia), não tem "atualizado em"
    const CREATED_AT = 'dataDenuncia';
    const UPDATED_AT = null;

    // Fluxo do status:
    //   Pendente    → chegou e ninguém decidiu ainda
    //   Em análise  → (só conteúdo) denúncia aceita, falta decidir se remove ou mantém
    //   Resolvida   → houve ação: a mensagem ou o conteúdo foi removido
    //   Arquivada   → nada foi removido: denúncia recusada ou conteúdo mantido
    const ABERTAS = ['Pendente', 'Em análise'];
    const ENCERRADAS = ['Resolvida', 'Arquivada'];

    // Comunidade (fórum das usuárias) = publicações e respostas. É a tela "Mensagens denunciadas comunidade".
    // O app grava "forum_publicacao" / "forum_resposta"; o seeder antigo usava "Fórum publicação" / "Fórum resposta". Todos valem.
    const TIPOS_MENSAGEM = ['Fórum publicação', 'forum_publicacao', 'Fórum resposta', 'forum_resposta'];

    // Lado profissional = o que o(a) profissional publica (conteúdos do catálogo) e o perfil dele(a).
    // É a tela "Conteúdo denunciado". O app grava "conteudo" em minúsculas.
    const TIPOS_CONTEUDO = ['Conteúdo', 'conteudo', 'Perfil profissional', 'perfil_profissional'];

    // Nomes que a tela mostra para cada tipo de alvo (aceita os dois jeitos de gravar)
    const TIPOS = [
        'conteudo' => 'Conteúdo',
        'forumpublicacao' => 'Fórum publicação',
        'forumresposta' => 'Fórum resposta',
        'perfilprofissional' => 'Perfil profissional',
    ];

    const MOTIVOS = [
        'conteudo_inadequado' => 'Conteúdo inadequado',
        'desinformacao' => 'Desinformação',
        'discurso_odio' => 'Discurso de ódio',
        'outro' => 'Outro',
    ];

    protected $fillable = [
        'codDenuncia',
        'tipoAlvo',
        'codAlvo',
        'autorAlvoDenuncia',
        'textoAlvoDenuncia',
        'tituloAlvoDenuncia',
        'codUsuarioDenunciante',
        'motivoDenuncia',
        'comentarioDenuncia',
        'gravidade',
        'statusDenuncia',
        'dataDenuncia',
        'dataDecisaoDenuncia',
    ];

    protected function casts(): array
    {
        return [
            'dataDenuncia' => 'datetime',
            'dataDecisaoDenuncia' => 'datetime',
        ];
    }

    // ---------- Relações ----------

    public function usuaria()
    {
        return $this->belongsTo(Usuaria::class, 'codUsuarioDenunciante', 'codUsuario');
    }

    public function acoes()
    {
        return $this->hasMany(DenunciaAcao::class, 'idDenuncia', 'codDenuncia')->orderBy('id');
    }

    // ---------- Filtros ----------

    public function scopePendentes($query)
    {
        return $query->whereIn('statusDenuncia', self::ABERTAS);
    }

    public function scopeResolvidas($query)
    {
        return $query->whereIn('statusDenuncia', self::ENCERRADAS);
    }

    public function scopeDeMensagens($query)
    {
        return $query->whereIn('tipoAlvo', self::TIPOS_MENSAGEM);
    }

    public function scopeDeConteudos($query)
    {
        return $query->whereIn('tipoAlvo', self::TIPOS_CONTEUDO);
    }

    // ---------- Apoio para a tela ----------

    public function ehMensagem(): bool
    {
        return in_array($this->tipoLegivel(), ['Fórum publicação', 'Fórum resposta'], true);
    }

    // "forum_publicacao" e "Fórum publicação" viram o mesmo nome: "Fórum publicação"
    public function tipoLegivel(): string
    {
        $chave = preg_replace('/[^a-z]/', '', strtolower(\Illuminate\Support\Str::ascii((string) $this->tipoAlvo)));

        return self::TIPOS[$chave] ?? (string) $this->tipoAlvo;
    }

    public function ehConteudoDoCatalogo(): bool
    {
        return $this->tipoLegivel() === 'Conteúdo';
    }

    // "conteudo_inadequado" vira "Conteúdo inadequado"
    public function motivoLegivel(): string
    {
        $motivo = (string) $this->motivoDenuncia;

        return self::MOTIVOS[$motivo]
            ?? (preg_match('/^[a-z0-9_]+$/', $motivo) ? ucfirst(str_replace('_', ' ', $motivo)) : $motivo);
    }

    // O app grava "baixa", "media", "alta"; a tela mostra "Baixa", "Média", "Alta"
    public function gravidadeLegivel(): string
    {
        $chave = strtolower(\Illuminate\Support\Str::ascii((string) $this->gravidade));

        return ['baixa' => 'Baixa', 'media' => 'Média', 'alta' => 'Alta'][$chave] ?? ($chave !== '' ? ucfirst($chave) : 'Média');
    }

    /**
     * O que foi denunciado fora do catálogo, lido direto das tabelas do app das usuárias.
     * O app só grava o código do alvo na denúncia, então o texto e a autora vêm daqui.
     * Retorna ['autor' => ..., 'titulo' => ..., 'texto' => ...] ou null se o alvo não existe mais.
     */
    public function alvoExterno(): ?array
    {
        $tipo = $this->tipoLegivel();
        $id = $this->codAlvo;

        if ($tipo === 'Fórum publicação' && Schema::hasTable('tbforumpublicacao')) {
            $l = DB::table('tbforumpublicacao as p')
                ->leftJoin('tbusuario as u', 'u.codUsuario', '=', 'p.codUsuario')
                ->where('p.codForumPublicacao', $id)
                ->first(['p.tituloPublicacao', 'p.textoPublicacao', 'p.publicadoAnonimo', 'p.aliasAnonimo', 'u.nomeUsuario']);

            return $l ? [
                'autor' => $l->publicadoAnonimo ? ($l->aliasAnonimo ?: 'Anônima') : $l->nomeUsuario,
                'titulo' => $l->tituloPublicacao,
                'texto' => $l->textoPublicacao,
            ] : null;
        }

        if ($tipo === 'Fórum resposta' && Schema::hasTable('tbforumresposta')) {
            $l = DB::table('tbforumresposta as r')
                ->leftJoin('tbusuario as u', 'u.codUsuario', '=', 'r.codUsuario')
                ->leftJoin('tbprofissionalsaude as pr', 'pr.codProfissionalSaude', '=', 'r.codProfissionalSaude')
                ->where('r.codForumResposta', $id)
                ->first(['r.textoResposta', 'r.anonima', 'r.aliasAnonimo', 'r.autorTipo', 'u.nomeUsuario', 'pr.nomeProfissionalSaude']);

            return $l ? [
                'autor' => $l->anonima
                    ? ($l->aliasAnonimo ?: 'Anônima')
                    : ($l->autorTipo === 'profissional' ? $l->nomeProfissionalSaude : $l->nomeUsuario),
                'titulo' => null,
                'texto' => $l->textoResposta,
            ] : null;
        }

        if ($tipo === 'Perfil profissional' && Schema::hasTable('tbprofissionalsaude')) {
            $l = DB::table('tbprofissionalsaude')
                ->where('codProfissionalSaude', $id)
                ->first(['nomeProfissionalSaude', 'especialidadeProfissionalSaude', 'conselhoClasseProfissionalSaude', 'apresentacaoProfissional']);

            return $l ? [
                'autor' => $l->nomeProfissionalSaude,
                'titulo' => trim(($l->especialidadeProfissionalSaude ?: '') . ' ' . ($l->conselhoClasseProfissionalSaude ? '· ' . $l->conselhoClasseProfissionalSaude : '')) ?: null,
                'texto' => $l->apresentacaoProfissional,
            ] : null;
        }

        return null;
    }

    public function estaAberta(): bool
    {
        return in_array($this->statusDenuncia, self::ABERTAS, true);
    }

    // Código mostrado na tela: DE000012
    public function codigo(): string
    {
        return 'DE' . str_pad((string) $this->codDenuncia, 6, '0', STR_PAD_LEFT);
    }

    /**
     * O conteúdo do catálogo que foi denunciado (só existe quando tipoAlvo = "Conteúdo").
     */
    public function conteudoAlvo(): ?Conteudo
    {
        if (!$this->ehConteudoDoCatalogo() || !Schema::hasTable('tbconteudo')) {
            return null;
        }

        return Conteudo::with(['profissional', 'categoria', 'formato'])->find($this->codAlvo);
    }

    /**
     * Tira o alvo denunciado do banco (apaga a linha de verdade).
     *  - "Conteúdo": apaga o conteúdo do catálogo (avaliações, salvos e visualizações dele saem junto).
     *  - "Fórum publicação" / "Fórum resposta": apaga a linha do fórum do app. Apagar uma publicação
     *    apaga também as respostas e os apoios dela.
     *  - "Perfil profissional": NÃO é apagado (apagar o perfil apagaria a conta inteira da pessoa);
     *    fica só registrado na denúncia.
     *
     * Antes de apagar, guarda uma cópia (autora, título e texto) na própria denúncia,
     * para o histórico continuar mostrando o que foi denunciado.
     *
     * Em config/venus.php dá para trocar "apagar" por "ocultar" (preenche uma coluna em vez de apagar).
     *
     * Retorna true quando alguma coisa foi alterada fora da tbDenuncia.
     */
    public function removerAlvo(string $motivo): bool
    {
        if ($this->ehConteudoDoCatalogo()) {
            $conteudo = Conteudo::with(['profissional'])->find($this->codAlvo);
            if (!$conteudo) {
                return false;
            }

            $this->guardarCopia($conteudo->nomeAutor(), $conteudo->tituloConteudo, $conteudo->textoSemFontes());

            return (bool) $conteudo->delete();
        }

        $config = config('venus.remocao.' . $this->tipoLegivel());
        if (!is_array($config) || empty($config['tabela']) || empty($config['chave'])) {
            return false;
        }

        if (!Schema::hasTable($config['tabela'])) {
            return false;
        }

        $alvo = $this->alvoExterno();
        if ($alvo) {
            $this->guardarCopia($alvo['autor'], $alvo['titulo'], $alvo['texto']);
        }

        $consulta = DB::table($config['tabela'])->where($config['chave'], $this->codAlvo);

        if (($config['acao'] ?? 'apagar') === 'ocultar') {
            if (empty($config['coluna']) || !Schema::hasColumn($config['tabela'], $config['coluna'])) {
                return false;
            }

            return $consulta->update([$config['coluna'] => $config['valor'] ?? now()]) > 0;
        }

        return $consulta->delete() > 0;
    }

    // Copia o que foi denunciado para a denúncia (a linha original vai ser apagada)
    private function guardarCopia(?string $autor, ?string $titulo, ?string $texto): void
    {
        $this->autorAlvoDenuncia = $autor !== null ? mb_substr($autor, 0, 120) : null;
        $this->textoAlvoDenuncia = $texto;

        if (Schema::hasColumn($this->getTable(), 'tituloAlvoDenuncia')) {
            $this->tituloAlvoDenuncia = $titulo !== null ? mb_substr($titulo, 0, 255) : null;
        }
    }
}
