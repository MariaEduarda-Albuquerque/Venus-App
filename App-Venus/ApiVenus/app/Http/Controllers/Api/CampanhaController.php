<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\MidiaPublica;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class CampanhaController extends Controller
{
    public function index(MidiaPublica $midia): JsonResponse
    {
        $itens = $this->ativas()?->get()->map(function ($campanha) use ($midia) {
            $imagem = $this->imagemNoPainel($campanha->peca)
                ? route('campanhas.imagem', ['id' => $campanha->id])
                : $midia->url($campanha->peca, true, 'admin');
            $destino = $midia->url($campanha->destino ?? null, false);

            return [
                'id' => (int) $campanha->id,
                'titulo' => $campanha->titulo,
                'descricao' => $campanha->descricao,
                'imagem' => $imagem,
                'link' => $destino,
                'chamada' => $destino ? $campanha->chamada : null,
                'dataInicio' => $campanha->dataInicio,
                'dataFim' => $campanha->dataFim,
            ];
        }) ?? [];

        return response()->json(['itens' => $itens])->header('Cache-Control', 'no-store');
    }

    public function imagem(int $id): BinaryFileResponse
    {
        $campanha = $this->ativas()?->where('codDestaque', $id)->first();
        $imagem = $this->imagemNoPainel($campanha?->peca);
        abort_unless($imagem, 404);

        return response()->file($imagem['caminho'], [
            'Content-Type' => $imagem['tipo'],
            'Cache-Control' => 'no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    private function ativas(): ?Builder
    {
        if (! Schema::hasTable('tbdestaque')) {
            return null;
        }

        // O portal atual escreve no formato publicado; o dump também pode ter o formato ativa.
        $colunas = array_map('strtolower', Schema::getColumnListing('tbdestaque'));
        $atual = in_array('datafimdestaque', $colunas, true);
        $legado = in_array('dataterminodestaque', $colunas, true);
        $campo = fn (string $novo, string $antigo) => match (true) {
            $atual && $legado => "COALESCE($novo, $antigo)",
            $atual => $novo,
            default => $antigo,
        };
        $inicio = $atual ? 'dataInicioDestaque' : 'datainicioDestaque';
        $fim = $campo('dataFimDestaque', 'dataterminoDestaque');
        $descricao = $campo('textoDestaque', 'apresentacaoDestaque');
        $peca = $campo('pecaPrincipalDestaque', 'fotoprincipalDestaque');
        $chamada = $campo('chamadaAcaoDestaque', 'ctaDestaque');
        // O portal registra o início do período usando a data UTC.
        $agora = now('UTC');
        $hoje = $agora->toDateString();

        $campanhas = DB::table('tbdestaque')
            ->select('codDestaque as id', 'tituloDestaque as titulo')
            ->selectRaw("$inicio as dataInicio, $fim as dataFim, $descricao as descricao, $peca as peca, $chamada as chamada")
            ->whereIn('statusDestaque', $atual && $legado ? ['publicado', 'ativa'] : [$atual ? 'publicado' : 'ativa'])
            ->where($inicio, '<=', $hoje)
            ->where(DB::raw($fim), '>=', $hoje)
            ->orderByDesc($inicio)->orderByDesc('codDestaque');

        if (in_array('datapublicacao', $colunas, true)) {
            $campanhas->where(fn ($query) => $query->whereNull('dataPublicacao')->orWhere('dataPublicacao', '<=', $agora));
        }
        if (in_array('linkdestaque', $colunas, true)) {
            $campanhas->addSelect('linkDestaque as destino');
        }

        return $campanhas;
    }

    private function imagemNoPainel(?string $valor): ?array
    {
        $raizConfigurada = config('filesystems.admin_public_storage_path');
        if (! $raizConfigurada || ! $valor) {
            return null;
        }

        $caminho = rawurldecode(trim($valor));
        $caminho = preg_replace('#^(?:/?storage/|/?public/)#', '', $caminho);
        if (! str_starts_with($caminho, 'destaques/') || str_contains($caminho, '\\') ||
            preg_match('~(^|/)\.\.?(/|$)|[\x00-\x1f\x7f:]~', $caminho)) {
            return null;
        }

        $raiz = realpath($raizConfigurada);
        $diretorio = $raiz ? realpath($raiz.DIRECTORY_SEPARATOR.'destaques') : false;
        if (! $diretorio || ! str_starts_with($diretorio, rtrim($raiz, DIRECTORY_SEPARATOR).DIRECTORY_SEPARATOR)) {
            return null;
        }

        $arquivo = realpath($raiz.DIRECTORY_SEPARATOR.$caminho);
        if (! $arquivo || ! str_starts_with($arquivo, $diretorio.DIRECTORY_SEPARATOR) || ! is_file($arquivo) || ! is_readable($arquivo)) {
            return null;
        }

        $tipo = (new \finfo(FILEINFO_MIME_TYPE))->file($arquivo);
        if (! in_array($tipo, ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], true)) {
            return null;
        }

        return ['caminho' => $arquivo, 'tipo' => $tipo];
    }
}
