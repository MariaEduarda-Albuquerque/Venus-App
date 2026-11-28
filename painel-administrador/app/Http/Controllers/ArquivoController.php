<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Storage;

/**
 * Entrega arquivos salvos no disco "public" (storage/app/public), inclusive os enviados pelo site do profissional, sem depender
 * do atalho public/storage (php artisan storage:link), que no Windows/XAMPP
 * muitas vezes não existe ou fica quebrado.
 */
class ArquivoController extends Controller
{
    // Só estas pastas são entregues
    private const PASTAS = [
        'destaques/',
        'capas-conteudos/',      // capas de conteúdos criados no admin
        'conteudos/',            // capas de conteúdos enviados pelos profissionais
        'fotos-profissionais/',  // foto de perfil do profissional
        'documentos-profissionais/', // comprovante do conselho e documento complementar
        'chamados-suporte/',     // anexos dos chamados de suporte
    ];

    public function mostrar(string $caminho)
{
    $liberado = !str_contains($caminho, '..')
        && collect(self::PASTAS)->contains(fn ($pasta) => str_starts_with($caminho, $pasta));

    abort_unless($liberado, 404);

    // Procura primeiro no storage do admin e depois no do profissional
    foreach (['public', 'profissional'] as $disco) {
        if (Storage::disk($disco)->exists($caminho)) {
            return Storage::disk($disco)->response($caminho);
        }
    }

    abort(404);
}
}
