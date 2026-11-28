<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ConteudoService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ConteudoController extends Controller
{
    public function __construct(private ConteudoService $conteudos) {}

    public function categorias(Request $request): JsonResponse
    {
        $query = DB::table('codtipocategoria')->orderBy('nomeTipoCategoria');
        $usuario = $this->conteudos->usuario($request);
        if (! $usuario || $usuario->ocultarSensivelUsuario) {
            $query->where('sensivel', false);
        }

        return response()->json($this->conteudos->pagina($query, $request, fn ($item) => [
            'id' => (int) $item->codTipoCategoria,
            'nome' => $item->nomeTipoCategoria,
            'descricao' => $item->descricaoTipoCategoria,
            'sensivel' => (bool) $item->sensivel,
        ]));
    }

    /** Profissionais (ativas e aprovadas) com ao menos um conteúdo publicado visível para quem consulta. */
    public function profissionais(Request $request): JsonResponse
    {
        $query = $this->conteudos->publicados($request)->whereNotNull('p.codProfissionalSaude')
            ->reorder()->select('p.codProfissionalSaude', 'p.nomeProfissionalSaude', 'p.categoriaProfissional', 'p.especialidadeProfissionalSaude', 'p.fotoPerfilProfissional', 'pa.profMedia', 'pa.profAvaliacoes')
            ->selectRaw('COUNT(*) as totalConteudos')
            ->groupBy('p.codProfissionalSaude', 'p.nomeProfissionalSaude', 'p.categoriaProfissional', 'p.especialidadeProfissionalSaude', 'p.fotoPerfilProfissional', 'pa.profMedia', 'pa.profAvaliacoes')
            ->orderByDesc('pa.profMedia')->orderBy('p.nomeProfissionalSaude');

        return response()->json($this->conteudos->pagina($query, $request, fn ($item) => $this->conteudos->profissionalDto($item) + [
            'totalConteudos' => (int) $item->totalConteudos,
        ]));
    }

    /** Perfil público: só dados profissionais e a bio; e-mail, telefone, endereço e documentos nunca saem daqui. */
    public function profissional(Request $request, int $id): JsonResponse
    {
        $p = DB::table('tbprofissionalsaude')->where('codProfissionalSaude', $id)
            ->whereRaw('LOWER(statusConta) = ?', ['ativa'])->whereRaw('LOWER(statusVerificacao) = ?', ['aprovado'])->first();
        abort_unless($p, 404, 'Profissional não encontrada.');
        $nota = DB::table('tbconteudo as c')->join('tbavaliacaoconteudo as a', 'a.codConteudo', '=', 'c.codConteudo')
            ->where('c.codProfissionalSaude', $id)->selectRaw('AVG(a.nota) as media, COUNT(*) as quantidade')->first();
        $quantidade = (int) ($nota->quantidade ?? 0);
        $local = trim(($p->cidadeProfissional ?? '').($p->cidadeProfissional && $p->ufProfissional ? ' - ' : '').($p->ufProfissional ?? ''));

        return response()->json([
            'id' => (int) $p->codProfissionalSaude,
            'nome' => $p->nomeProfissionalSaude,
            'categoria' => $this->conteudos->nomeCategoriaProfissional($p->categoriaProfissional),
            'especialidade' => $p->especialidadeProfissionalSaude,
            'bio' => $p->apresentacaoProfissional,
            'local' => $local ?: null,
            'membroDesde' => $p->dataCadastro ? substr($p->dataCadastro, 0, 4) : null,
            'media' => $quantidade ? round((float) $nota->media, 1) : null,
            'quantidadeAvaliacoes' => $quantidade,
            'totalConteudos' => $this->conteudos->publicados($request)->where('c.codProfissionalSaude', $id)->count(),
        ]);
    }

    public function feed(Request $request): JsonResponse
    {
        $query = $this->conteudos->publicados($request, true)
            ->whereIn(DB::raw('LOWER(t.descricaoTipoConteudo)'), ConteudoService::TIPOS['artigo'])
            ->orderByDesc('c.dataPublicacao')->orderByDesc('c.codConteudo');

        return response()->json($this->conteudos->pagina($query, $request, $this->conteudos->dto(...), 4));
    }

    public function index(Request $request): JsonResponse
    {
        $dados = $request->validate([
            'busca' => ['sometimes', 'nullable', 'string', 'max:120'],
            'q' => ['sometimes', 'nullable', 'string', 'max:120'],
            'categoriaId' => ['sometimes', 'integer', 'min:1'],
            'profissionalId' => ['sometimes', 'integer', 'min:1'],
            'tipo' => ['sometimes', Rule::in(array_keys(ConteudoService::TIPOS))],
            'ordem' => ['sometimes', Rule::in(['recentes', 'melhor_avaliados', 'mais_vistos'])],
        ]);
        $query = $this->conteudos->publicados($request);
        if ($busca = trim($dados['busca'] ?? $dados['q'] ?? '')) {
            $query->where(fn ($q) => $q->where('c.tituloConteudo', 'like', '%'.$busca.'%')
                ->orWhere('c.objetivoConteudo', 'like', '%'.$busca.'%')->orWhere('c.tagsConteudo', 'like', '%'.$busca.'%'));
        }
        if (isset($dados['categoriaId'])) {
            $query->where('c.codTipoCategoria', $dados['categoriaId']);
        }
        if (isset($dados['profissionalId'])) {
            $query->where('p.codProfissionalSaude', $dados['profissionalId']);
        }
        if (isset($dados['tipo'])) {
            $query->whereIn(DB::raw('LOWER(t.descricaoTipoConteudo)'), ConteudoService::TIPOS[$dados['tipo']]);
        }
        match ($dados['ordem'] ?? 'recentes') {
            'mais_vistos' => $query->orderByDesc('c.visualizacoesConteudo'),
            'melhor_avaliados' => $query->orderByDesc('avaliacoes.media')->orderByDesc('avaliacoes.quantidadeAvaliacoes'),
            default => $query->orderByDesc('c.dataPublicacao'),
        };

        return response()->json($this->conteudos->pagina($query->orderByDesc('c.codConteudo'), $request, $this->conteudos->dto(...)));
    }

    public function show(Request $request, int $id): JsonResponse
    {
        return response()->json($this->conteudos->detalhe($request, $this->conteudos->encontrar($request, $id)));
    }

    public function sugestoes(Request $request): JsonResponse
    {
        $dados = $request->validate(['q' => ['required', 'string', 'min:2', 'max:120']]);
        $query = $this->conteudos->publicados($request)->where('c.tituloConteudo', 'like', '%'.trim($dados['q']).'%')
            ->orderBy('c.tituloConteudo')->orderBy('c.codConteudo');

        return response()->json($this->conteudos->pagina($query, $request, function ($item) {
            $dto = $this->conteudos->dto($item);

            return array_intersect_key($dto, array_flip(['id', 'titulo', 'tipo', 'categoria']));
        }));
    }
}
