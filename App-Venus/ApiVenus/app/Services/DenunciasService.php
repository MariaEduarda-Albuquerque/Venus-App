<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class DenunciasService
{
    public const TIPOS = [
        'forum_publicacao' => 'forum_publicacao',
        'forum_resposta' => 'forum_resposta',
        'perfil_profissional' => 'perfil_profissional',
        'mensagem_chat' => 'mensagem_chat',
        'conteudo' => 'conteudo',
    ];

    public static function registrar(
        string $tipo,
        int $alvoId,
        int $usuarioId,
        string $motivo,
        ?string $comentario = null
    ): int {
        $origem = self::TIPOS[$tipo]
            ?? throw new InvalidArgumentException('Tipo de denúncia inválido.');

        return (int) DB::table('tbdenuncia')->insertGetId([
            'tipoAlvo' => $origem,
            'codAlvo' => $alvoId,
            'codUsuarioDenunciante' => $usuarioId,
            'motivoDenuncia' => $motivo,
            'comentarioDenuncia' => $comentario,
            'gravidade' => 'media',
            'statusDenuncia' => 'pendente',
            'dataDenuncia' => now('UTC'),
        ], 'codDenuncia');
    }
}
