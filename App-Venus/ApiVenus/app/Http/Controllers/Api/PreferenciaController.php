<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Filtros de interesse (tbinteresseusuario) e preferências de notificação
 * (tbpreferencianotificacao) da usuária logada.
 *
 * O app trabalha com NOMES de tema (ex.: "Gravidez"); aqui convertemos
 * nome <-> codTipoCategoria.
 */
class PreferenciaController extends Controller
{
    /** chave usada no app => coluna no banco */
    private const NOTIFICACOES = [
        'especialistas'     => 'notifEspecialistas',
        'consulta'          => 'notifConsulta',
        'diarioAtendimento' => 'notifDiarioAtendimento',
        'respostas'         => 'notifRespostas',
        'atividade'         => 'notifAtividade',
        'diarioSaude'       => 'notifDiarioSaude',
        'campanhas'         => 'notifCampanhas',
    ];

    /** Mesmos padrões do app (PreferencesContext) e do DEFAULT das colunas. */
    private const NOTIFICACOES_PADRAO = [
        'especialistas'     => true,
        'consulta'          => true,
        'diarioAtendimento' => true,
        'respostas'         => false,
        'atividade'         => false,
        'diarioSaude'       => true,
        'campanhas'         => false,
    ];

    /* ------------------------------------------------------------------ */
    /*  Interesses                                                         */
    /* ------------------------------------------------------------------ */

    /** GET /api/preferencias/interesses */
    public function interesses(Request $request): JsonResponse
    {
        return response()->json($this->respostaInteresses($request->user()->getKey()));
    }

    /** PUT /api/preferencias/interesses — {filtrosInteresseUsuario?: string[], ocultarSensivelUsuario?: bool} */
    public function salvarInteresses(Request $request): JsonResponse
    {
        $cod = $request->user()->getKey();

        $request->validate([
            'filtrosInteresseUsuario'   => ['sometimes', 'array', 'max:50'],
            'filtrosInteresseUsuario.*' => ['string', 'max:60'],
            'ocultarSensivelUsuario'    => ['sometimes', 'boolean'],
        ]);

        DB::transaction(function () use ($request, $cod) {
            if ($request->has('filtrosInteresseUsuario')) {
                $porNome = [];
                foreach ($this->categorias() as $c) {
                    $porNome[mb_strtolower($c->nomeTipoCategoria)] = (int) $c->codTipoCategoria;
                }

                $novos = [];
                foreach ((array) $request->input('filtrosInteresseUsuario') as $nome) {
                    $id = $porNome[mb_strtolower(trim($nome))] ?? null;
                    if ($id === null) {
                        throw ValidationException::withMessages([
                            'filtrosInteresseUsuario' => "Tema desconhecido: {$nome}.",
                        ]);
                    }
                    $novos[$id] = $id;
                }

                $atuais = DB::table('tbinteresseusuario')->where('codUsuario', $cod)
                    ->pluck('codTipoCategoria')->map(fn ($v) => (int) $v)->all();

                $remover = array_diff($atuais, $novos);
                if ($remover) {
                    DB::table('tbinteresseusuario')->where('codUsuario', $cod)
                        ->whereIn('codTipoCategoria', $remover)->delete();
                }

                $inserir = array_diff($novos, $atuais);
                if ($inserir) {
                    DB::table('tbinteresseusuario')->insert(
                        array_map(fn ($id) => ['codUsuario' => $cod, 'codTipoCategoria' => $id], array_values($inserir))
                    );
                }
            }

            if ($request->has('ocultarSensivelUsuario')) {
                DB::table('tbusuario')->where('codUsuario', $cod)
                    ->update(['ocultarSensivelUsuario' => $request->boolean('ocultarSensivelUsuario') ? 1 : 0]);
            }
        });

        return response()->json($this->respostaInteresses($cod));
    }

    private function categorias()
    {
        return DB::table('codtipocategoria')
            ->select('codTipoCategoria', 'nomeTipoCategoria', 'sensivel')
            ->orderBy('codTipoCategoria')
            ->get();
    }

    private function respostaInteresses(int $cod): array
    {
        $categorias = $this->categorias();
        $ids = DB::table('tbinteresseusuario')->where('codUsuario', $cod)
            ->pluck('codTipoCategoria')->map(fn ($v) => (int) $v)->all();

        return [
            'categorias'   => $categorias->map(fn ($c) => [
                'codTipoCategoria'  => (int) $c->codTipoCategoria,
                'nomeTipoCategoria' => $c->nomeTipoCategoria,
                'sensivel'          => (bool) $c->sensivel,
            ])->values(),
            'preferencias' => [
                'filtrosInteresseUsuario' => $categorias
                    ->filter(fn ($c) => in_array((int) $c->codTipoCategoria, $ids, true))
                    ->pluck('nomeTipoCategoria')->values(),
                'ocultarSensivelUsuario'  => (bool) DB::table('tbusuario')->where('codUsuario', $cod)->value('ocultarSensivelUsuario'),
            ],
        ];
    }

    /* ------------------------------------------------------------------ */
    /*  Notificações                                                       */
    /* ------------------------------------------------------------------ */

    /** GET /api/preferencias/notificacoes */
    public function notificacoes(Request $request): JsonResponse
    {
        return response()->json($this->respostaNotificacoes($request->user()->getKey()));
    }

    /** PUT /api/preferencias/notificacoes — {preferenciasNotificacaoUsuario: {chave: bool, ...}} (parcial) */
    public function salvarNotificacoes(Request $request): JsonResponse
    {
        $cod = $request->user()->getKey();

        $request->validate([
            'preferenciasNotificacaoUsuario'   => ['required', 'array'],
            'preferenciasNotificacaoUsuario.*' => ['boolean'],
        ]);

        $recebidas = $request->input('preferenciasNotificacaoUsuario');
        $desconhecidas = array_diff(array_keys($recebidas), array_keys(self::NOTIFICACOES));
        if ($desconhecidas) {
            throw ValidationException::withMessages([
                'preferenciasNotificacaoUsuario' => 'Preferência desconhecida: ' . implode(', ', $desconhecidas) . '.',
            ]);
        }

        $valores = [];
        foreach ($recebidas as $chave => $valor) {
            $valores[self::NOTIFICACOES[$chave]] = filter_var($valor, FILTER_VALIDATE_BOOLEAN) ? 1 : 0;
        }

        if ($valores) {
            DB::table('tbpreferencianotificacao')->updateOrInsert(['codUsuario' => $cod], $valores);
        }

        return response()->json($this->respostaNotificacoes($cod));
    }

    private function respostaNotificacoes(int $cod): array
    {
        $linha = DB::table('tbpreferencianotificacao')->where('codUsuario', $cod)->first();

        $prefs = [];
        foreach (self::NOTIFICACOES as $chave => $coluna) {
            $prefs[$chave] = $linha ? (bool) $linha->{$coluna} : self::NOTIFICACOES_PADRAO[$chave];
        }

        return ['preferencias' => ['preferenciasNotificacaoUsuario' => $prefs]];
    }

    /**
     * Para uso do back-end ao criar notificações (tbnotificacao):
     *   if (PreferenciaController::permite($cod, 'respostas')) { ...cria a notificação... }
     */
    public static function permite(int $codUsuario, string $chave): bool
    {
        if (! isset(self::NOTIFICACOES[$chave])) {
            return false;
        }

        $valor = DB::table('tbpreferencianotificacao')
            ->where('codUsuario', $codUsuario)
            ->value(self::NOTIFICACOES[$chave]);

        return $valor === null ? self::NOTIFICACOES_PADRAO[$chave] : (bool) $valor;
    }
}
