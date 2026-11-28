<?php

namespace App\Services;

use Carbon\CarbonImmutable;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ComunidadeService
{
    public const MOTIVOS_DENUNCIA = [
        'assedio', 'discurso_odio', 'desinformacao', 'conteudo_inadequado', 'spam', 'outro',
    ];

    public function publicacoes(int $usuarioId, bool $filtrarBloqueios = true): Builder
    {
        $consulta = DB::table('tbforumpublicacao as p')
            ->join('tbusuario as u', 'u.codUsuario', '=', 'p.codUsuario')
            ->leftJoin('codtipocategoria as c', 'c.codTipoCategoria', '=', 'p.codTipoCategoria')
            ->whereNull('p.excluidoEm')
            ->where('p.statusPublicacao', 'publicado')
            ->where('u.statusUsuario', 'ativa')
            ->select('p.*', 'u.nomeUsuario', 'u.apelidoUsuario', 'u.fotoPerfilUsuario', 'c.nomeTipoCategoria');

        if ($filtrarBloqueios) {
            $this->semBloqueios($consulta, 'p.codUsuario', $usuarioId);
        }

        return $consulta
            ->selectSub($this->apoios($usuarioId)->whereColumn('a.codForumPublicacao', 'p.codForumPublicacao')->selectRaw('COUNT(*)'), 'quantidadeApoios')
            ->selectSub($this->comentarios($usuarioId)->whereColumn('r.codForumPublicacao', 'p.codForumPublicacao')->selectRaw('COUNT(*)'), 'quantidadeComentarios')
            ->selectSub(DB::table('tbforumreacao as minha_reacao')
                ->whereColumn('minha_reacao.codForumPublicacao', 'p.codForumPublicacao')
                ->where('minha_reacao.codUsuario', $usuarioId)->where('minha_reacao.tipoReacao', 'apoio')
                ->selectRaw('COUNT(*)'), 'apoiadoPorMim');
    }

    public function publicacao(int $id, int $usuarioId): object
    {
        $publicacao = $this->publicacoes($usuarioId)->where('p.codForumPublicacao', $id)->first();
        abort_unless($publicacao, 404, 'Publicação não encontrada.');

        return $publicacao;
    }

    public function comentarios(int $usuarioId): Builder
    {
        $consulta = DB::table('tbforumresposta as r')
            ->leftJoin('tbusuario as u', function ($join) {
                $join->on('u.codUsuario', '=', 'r.codUsuario')->where('r.autorTipo', 'usuaria');
            })
            ->leftJoin('tbprofissionalsaude as profissional', function ($join) {
                $join->on('profissional.codProfissionalSaude', '=', 'r.codProfissionalSaude')->where('r.autorTipo', 'profissional');
            })
            ->whereNull('r.excluidoEm')
            ->where('r.statusResposta', 'publicado')
            ->where(function ($query) {
                $query->where(function ($usuaria) {
                    $usuaria->where('r.autorTipo', 'usuaria')->where('u.statusUsuario', 'ativa');
                })->orWhere(function ($profissional) {
                    $profissional->where('r.autorTipo', 'profissional')->where('profissional.statusConta', 'ativa');
                });
            });

        $this->semBloqueios($consulta, 'r.codUsuario', $usuarioId);

        return $consulta;
    }

    public function comentario(int $id, int $usuarioId): object
    {
        $comentario = $this->selecionarComentarios($usuarioId)->where('r.codForumResposta', $id)->first();
        abort_unless($comentario, 404, 'Comentário não encontrado.');
        $this->publicacao((int) $comentario->codForumPublicacao, $usuarioId);

        return $comentario;
    }

    public function selecionarComentarios(int $usuarioId): Builder
    {
        return $this->comentarios($usuarioId)->select(
            'r.*', 'u.nomeUsuario', 'u.apelidoUsuario', 'u.fotoPerfilUsuario',
            'profissional.nomeProfissionalSaude', 'profissional.fotoPerfilProfissional'
        );
    }

    public function apoios(int $usuarioId): Builder
    {
        $consulta = DB::table('tbforumreacao as a')
            ->join('tbusuario as apoiadora', 'apoiadora.codUsuario', '=', 'a.codUsuario')
            ->where('a.tipoReacao', 'apoio')->where('apoiadora.statusUsuario', 'ativa');
        $this->semBloqueios($consulta, 'a.codUsuario', $usuarioId);

        return $consulta;
    }

    public function semBloqueios(Builder $consulta, string $colunaAutora, int $usuarioId): void
    {
        $consulta->whereNotExists(function ($bloqueio) use ($colunaAutora, $usuarioId) {
            $bloqueio->selectRaw('1')->from('tbcomunidadebloqueio as bloqueio')
                ->where(function ($pares) use ($colunaAutora, $usuarioId) {
                    $pares->where(function ($saida) use ($colunaAutora, $usuarioId) {
                        $saida->where('bloqueio.codUsuario', $usuarioId)
                            ->whereColumn('bloqueio.codUsuarioBloqueado', $colunaAutora);
                    })->orWhere(function ($entrada) use ($colunaAutora, $usuarioId) {
                        $entrada->where('bloqueio.codUsuarioBloqueado', $usuarioId)
                            ->whereColumn('bloqueio.codUsuario', $colunaAutora);
                    });
                });
        });
    }

    public function dtoPublicacao(object $publicacao, int $usuarioId): array
    {
        $anonima = (bool) $publicacao->publicadoAnonimo;

        return [
            'id' => (int) $publicacao->codForumPublicacao,
            'texto' => $publicacao->textoPublicacao,
            'categoriaId' => $publicacao->codTipoCategoria === null ? null : (int) $publicacao->codTipoCategoria,
            'categoria' => $publicacao->nomeTipoCategoria,
            'autor' => $anonima
                ? ['nome' => $this->alias('tbforumpublicacao', 'codForumPublicacao', $publicacao->codForumPublicacao, $publicacao->aliasAnonimo), 'foto' => null]
                : ['nome' => $publicacao->apelidoUsuario ?: $publicacao->nomeUsuario, 'foto' => $this->foto($publicacao->fotoPerfilUsuario)],
            'anonima' => $anonima,
            'publicadoEm' => $this->data($publicacao->dataPublicacao),
            'quantidadeApoios' => (int) $publicacao->quantidadeApoios,
            'quantidadeComentarios' => (int) $publicacao->quantidadeComentarios,
            'apoiadoPorMim' => (bool) $publicacao->apoiadoPorMim,
            'minhaPublicacao' => (int) $publicacao->codUsuario === $usuarioId,
            'status' => 'publicado',
        ];
    }

    public function dtoComentario(object $comentario, int $usuarioId): array
    {
        $anonima = (bool) $comentario->anonima;
        $profissional = $comentario->autorTipo === 'profissional';

        return [
            'id' => (int) $comentario->codForumResposta,
            'texto' => $comentario->textoResposta,
            'autor' => $anonima
                ? ['nome' => $this->alias('tbforumresposta', 'codForumResposta', $comentario->codForumResposta, $comentario->aliasAnonimo), 'foto' => null]
                : [
                    'nome' => $profissional ? $comentario->nomeProfissionalSaude : ($comentario->apelidoUsuario ?: $comentario->nomeUsuario),
                    'foto' => $this->foto($profissional ? $comentario->fotoPerfilProfissional : $comentario->fotoPerfilUsuario),
                ],
            'anonima' => $anonima,
            'publicadoEm' => $this->data($comentario->dataResposta),
            'meuComentario' => !$profissional && (int) $comentario->codUsuario === $usuarioId,
        ];
    }

    public function dtoBloqueio(object $bloqueio): array
    {
        return [
            'id' => (int) $bloqueio->codBloqueio,
            'nome' => $bloqueio->nomeExibicao,
            'bloqueadoEm' => $this->data($bloqueio->dataBloqueio),
        ];
    }

    public function novoAlias(): string
    {
        return 'Anônima '.strtoupper(bin2hex(random_bytes(6)));
    }

    private function alias(string $tabela, string $chave, int $id, ?string $alias): string
    {
        if ($alias) {
            return $alias;
        }

        // Publicações antigas também recebem um pseudônimo persistido. A atualização
        // condicional conserva o primeiro valor caso duas leituras ocorram juntas.
        DB::table($tabela)->where($chave, $id)->where(function ($query) {
            $query->whereNull('aliasAnonimo')->orWhere('aliasAnonimo', '');
        })->update(['aliasAnonimo' => $this->novoAlias()]);

        return (string) DB::table($tabela)->where($chave, $id)->value('aliasAnonimo');
    }

    private function foto(?string $foto): ?string
    {
        if (!$foto) {
            return null;
        }

        return filter_var($foto, FILTER_VALIDATE_URL) ? $foto : Storage::disk('public')->url($foto);
    }

    private function data(string $valor): string
    {
        return CarbonImmutable::parse($valor, 'UTC')->utc()->toIso8601String();
    }
}
