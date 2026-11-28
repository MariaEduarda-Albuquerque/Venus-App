<?php

namespace App\Services;

use Illuminate\Database\Query\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TrilhaService
{
    public function __construct(private ConteudoService $conteudos) {}

    public function consulta(Request $request): Builder
    {
        $conteudos = $this->conteudos->publicados($request)->select('c.codConteudo');

        return DB::table('tbtrilhaaprendizado as tr')
            ->leftJoin('codtipocategoria as k', 'k.codTipoCategoria', '=', 'tr.codTipoCategoria')
            ->whereIn('tr.codTrilha', DB::table('tbtrilhaconteudo')->select('codTrilha')->whereIn('codConteudo', $conteudos))
            ->select('tr.*', 'k.nomeTipoCategoria');
    }

    public function encontrar(Request $request, int $id): object
    {
        $trilha = $this->consulta($request)->where('tr.codTrilha', $id)->first();
        abort_unless($trilha, 404, 'Trilha não encontrada.');

        return $trilha;
    }

    public function itens(Request $request, int $id): Builder
    {
        return $this->conteudos->publicados($request)
            ->join('tbtrilhaconteudo as tc', 'tc.codConteudo', '=', 'c.codConteudo')
            ->where('tc.codTrilha', $id)->addSelect('tc.ordem')->orderBy('tc.ordem')->orderBy('c.codConteudo');
    }

    public function dto(Request $request, object $trilha, bool $detalhe = false): array
    {
        $usuarioId = $this->conteudos->usuario($request)->getKey();
        $itens = $this->itens($request, (int) $trilha->codTrilha)->get();
        $concluidos = DB::table('tbprogressotrilha')->where('codUsuario', $usuarioId)
            ->where('codTrilha', $trilha->codTrilha)->pluck('codConteudo')->map(fn ($id) => (int) $id)->all();
        $quantidadeConcluidos = $itens->filter(fn ($item) => in_array((int) $item->codConteudo, $concluidos, true))->count();
        $total = $itens->count();
        $dto = [
            'id' => (int) $trilha->codTrilha,
            'titulo' => $trilha->nomeTrilha,
            'descricao' => $trilha->descricaoTrilha,
            'categoria' => $trilha->nomeTipoCategoria,
            'categoriaId' => $trilha->codTipoCategoria === null ? null : (int) $trilha->codTipoCategoria,
            'totalConteudos' => $total,
            'concluidos' => $quantidadeConcluidos,
            'progresso' => $total ? (int) floor($quantidadeConcluidos * 100 / $total) : 0,
            'concluida' => $total > 0 && $quantidadeConcluidos === $total,
            'conquistada' => DB::table('tbconquistausuario')->where('codUsuario', $usuarioId)->where('codTrilha', $trilha->codTrilha)->exists(),
        ];
        if ($detalhe) {
            $dto['conteudos'] = $itens->map(fn ($item) => $this->conteudos->dto($item) + [
                'ordem' => (int) $item->ordem,
                'concluido' => in_array((int) $item->codConteudo, $concluidos, true),
            ])->all();
        }

        return $dto;
    }

    public function conquistaDto(object $item): array
    {
        return [
            'id' => (int) $item->codTrilha,
            'trilhaId' => (int) $item->codTrilha,
            'titulo' => $item->nomeTrilha,
            'descricao' => $item->descricaoTrilha,
            'conquistadoEm' => $this->conteudos->data($item->conquistadoEm),
        ];
    }
}
