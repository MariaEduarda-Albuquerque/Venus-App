<?php

return [
    // Endereço do site do profissional (usado no link do e-mail de reenvio de documentos).
    // Vazio = mesmo host do admin + porta abaixo (uso local).
    'profissional_url' => env('VENUS_PROFISSIONAL_URL'),
    'profissional_porta' => env('VENUS_PROFISSIONAL_PORTA', 8000),

    // Dias de validade do link de reenvio (o site do profissional recusa links mais antigos).
    // Use o MESMO valor nos dois projetos.
    'reenvio_dias' => (int) env('VENUS_REENVIO_DIAS', 7),

    // Pasta onde os dois projetos guardam os arquivos enviados.
    // Aponte AMBOS os .env para a mesma pasta (a do site do profissional: storage/app/public).
    'storage_publico' => env('VENUS_STORAGE_PUBLIC'),

    // Como "tirar da comunidade" um alvo denunciado do fórum (mensagem ou publicação).
    // acao: "apagar" (padrão) apaga a linha do banco; "ocultar" só preenche a coluna abaixo.
    // Essas tabelas pertencem ao site/app das usuárias; aponte aqui a tabela, a coluna que
    // guarda o id (chave), a coluna que esconde o item (coluna) e o valor gravado (valor;
    // vazio = data e hora atuais). Enquanto não estiver configurado, a remoção fica só
    // registrada na denúncia (status "Resolvida" + histórico).
    // Exemplo no .env do site das usuárias: coluna "removidaEm" do tipo timestamp.
    'remocao' => [
        'Fórum resposta' => [
            'tabela' => env('VENUS_REMOCAO_RESPOSTA_TABELA', 'tbforumresposta'),
            'chave' => env('VENUS_REMOCAO_RESPOSTA_CHAVE', 'codForumResposta'),
            'coluna' => env('VENUS_REMOCAO_RESPOSTA_COLUNA', 'excluidoEm'),
            'acao' => env('VENUS_REMOCAO_ACAO', 'apagar'),
            'valor' => null,
        ],
        'Fórum publicação' => [
            'tabela' => env('VENUS_REMOCAO_PUBLICACAO_TABELA', 'tbforumpublicacao'),
            'chave' => env('VENUS_REMOCAO_PUBLICACAO_CHAVE', 'codForumPublicacao'),
            'coluna' => env('VENUS_REMOCAO_PUBLICACAO_COLUNA', 'excluidoEm'),
            'acao' => env('VENUS_REMOCAO_ACAO', 'apagar'),
            'valor' => null,
        ],
    ],
];
