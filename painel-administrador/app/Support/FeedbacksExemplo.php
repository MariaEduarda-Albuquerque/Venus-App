<?php

namespace App\Support;

/**
 * Feedbacks de exemplo.
 * Ainda não existe a tabela de feedbacks no banco, então a tela usa esta lista
 * (os mesmos dados do modelo). TODO (back-end): trocar por uma consulta ao banco.
 */
class FeedbacksExemplo
{
    public static function todos(): array
    {
        return [
            ['FE000008', 'RobertaOli@gmail.com', 'Demoram muito para analisar', '2026-08-30', 'Vocês demoram muito para analisar os conteúdos. Podem, por favor, analisar mais rápido? Nós, profissionais, precisamos. Obrigada!'],
            ['FE000007', 'RicardoN@gmail.com', 'Gostei do site profissional, adicionem modo escuro', '2026-07-06', 'Gostei muito do site profissional. Seria ótimo ter um modo escuro para usar à noite.'],
            ['FE000006', 'AlineSP@gmail.com', 'A interface do app está bugada', '2026-06-12', 'Alguns botões não respondem no app e a tela de perfil trava ao rolar.'],
            ['FE000005', 'JuniorCOR@gmail.com', 'A interface do app está bugada', '2026-06-11', 'A interface do app está bugada, os textos ficam sobrepostos em alguns celulares.'],
            ['FE000004', 'hdhdihjhj@gmail.com', 'Xnsjhwjsjjsssss', '2026-06-11', 'Xnsjhwjsjjsssss'],
            ['FE000003', null, 'Falta só o conteúdo sobre câncer de mama', '2026-05-01', 'Falta só o conteúdo sobre câncer de mama para ficar completo.'],
            ['FE000002', null, 'Problemas demais no app, está ruim!', '2026-02-02', 'Problemas demais no app, está ruim!'],
            ['FE000001', null, 'Ainda está bem incompleto', '2026-01-04', 'Ainda está bem incompleto, faltam várias funções.'],
        ];
    }

    public static function lista(): array
    {
        return array_map(fn ($f) => [
            'id' => $f[0],
            'email' => $f[1],
            'assunto' => $f[2],
            'data' => $f[3],
            'mensagem' => $f[4],
        ], self::todos());
    }

    public static function pendentes(): int
    {
        return count(self::todos());
    }
}
