<?php

return [
    // Dias de validade do link de reenvio de documentos (o painel admin usa o mesmo valor no e-mail)
    'reenvio_dias' => (int) env('VENUS_REENVIO_DIAS', 7),

    // Pasta onde os dois projetos (admin e profissional) guardam os arquivos enviados.
    // Vazio = usa storage/app/public deste projeto. Para o admin enxergar fotos, documentos,
    // capas e anexos do profissional, aponte AMBOS os .env para a mesma pasta.
    'storage_publico' => env('VENUS_STORAGE_PUBLIC'),
];
