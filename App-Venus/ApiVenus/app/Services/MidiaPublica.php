<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;

class MidiaPublica
{
    public function url(?string $valor, bool $arquivoLocal = true, ?string $origem = null): ?string
    {
        $valor = trim((string) $valor);
        if ($valor === '') {
            return null;
        }
        if (filter_var($valor, FILTER_VALIDATE_URL) &&
            in_array(strtolower(parse_url($valor, PHP_URL_SCHEME) ?? ''), ['http', 'https'], true)) {
            return $valor;
        }

        $caminho = rawurldecode($valor);
        if (! $arquivoLocal || str_contains($caminho, ':') || str_contains($caminho, '\\') ||
            str_starts_with($caminho, '//') || preg_match('~(^|/)\.\.?(/|$)|[\x00-\x1f\x7f]~', $caminho)) {
            return null;
        }
        $caminho = preg_replace('#^(?:/?storage/|/?public/)#', '', $caminho);
        $caminho = ltrim($caminho, '/');
        if ($caminho === '') {
            return null;
        }

        $codificado = implode('/', array_map('rawurlencode', explode('/', $caminho)));
        if (str_starts_with($caminho, 'images/') && is_file(public_path($caminho))) {
            return url($codificado);
        }

        $disco = Storage::disk('public');
        $base = $origem === null ? null : config('filesystems.'.$origem.'_media_base_url');
        $origemExterna = rtrim((string) ($base ?: config('filesystems.content_media_base_url')), '/');
        if (($origemExterna !== '' || str_starts_with($caminho, 'images/')) && ! $disco->exists($caminho)) {
            return $origemExterna !== '' ? $origemExterna.'/'.$codificado : url($codificado);
        }

        $url = $disco->url($codificado);

        return str_starts_with($url, '/') ? url($url) : $url;
    }
}
