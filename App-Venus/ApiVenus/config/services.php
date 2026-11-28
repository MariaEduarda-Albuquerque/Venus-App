<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'mailgun' => [
        'domain' => env('MAILGUN_DOMAIN'),
        'secret' => env('MAILGUN_SECRET'),
        'endpoint' => env('MAILGUN_ENDPOINT', 'api.mailgun.net'),
        'scheme' => 'https',
    ],

    'postmark' => [
        'token' => env('POSTMARK_TOKEN'),
    ],

    // Busca de CEP/endereço do Mapa SUS. Se aparecer "cURL error 60" no Windows (falta do
    // certificado SSL no PHP), a solução certa é configurar curl.cainfo no php.ini;
    // só para desenvolver, dá para pôr GEOCODIFICACAO_VERIFICAR_SSL=false no .env.
    'geocodificacao' => [
        'verificar_ssl' => env('GEOCODIFICACAO_VERIFICAR_SSL', true),
    ],

    // Importa sozinho as unidades do OpenStreetMap na região de quem busca no Mapa SUS.
    'mapa' => [
        'importar_osm' => env('MAPA_IMPORTAR_OSM', false),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

];
