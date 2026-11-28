<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * "Artigos para você" (Home). Usa os conteúdos publicados (tbconteudo) e aplica
 * os filtros de interesse e "ocultar conteúdo sensível" da usuária, se ela estiver logada.
 * Rota pública: visitante vê todos os artigos publicados que não são sensíveis.
 */
class FeedController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $consulta = DB::table('tbconteudo as c')
            ->join('codtipocategoria as k', 'k.codTipoCategoria', '=', 'c.codTipoCategoria')
            ->where('c.statusConteudo', 'publicado')
            ->select(
                'c.codConteudo',
                'c.tituloConteudo',
                'c.capaConteudo',
                'c.tempoLeituraMinutos',
                'k.codTipoCategoria',
                'k.nomeTipoCategoria'
            );

        $personalizado = false;
        $usuario = $request->user('sanctum'); // funciona mesmo sem o middleware auth

        if ($usuario) {
            $cod = $usuario->getKey();

            if (DB::table('tbusuario')->where('codUsuario', $cod)->value('ocultarSensivelUsuario')) {
                $consulta->where('k.sensivel', 0);
            }

            $interesses = DB::table('tbinteresseusuario')->where('codUsuario', $cod)->pluck('codTipoCategoria')->all();
            if ($interesses) {
                $consulta->whereIn('k.codTipoCategoria', $interesses);
                $personalizado = true;
            }
        } else {
            $consulta->where('k.sensivel', 0);
        }

        $itens = $consulta->orderByDesc('c.dataCriacao')->limit(10)->get()->map(fn ($r) => [
            'id'                  => (int) $r->codConteudo,
            'titulo'              => $r->tituloConteudo,
            'categoria'           => $r->nomeTipoCategoria,
            'tempoLeituraMinutos' => $r->tempoLeituraMinutos !== null ? (int) $r->tempoLeituraMinutos : null,
            'capa'                => $r->capaConteudo,
        ])->values();

        return response()->json(['itens' => $itens, 'personalizado' => $personalizado]);
    }
}
