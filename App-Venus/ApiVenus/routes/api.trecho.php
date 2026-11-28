<?php

/*
 * COLE ESTE TRECHO no seu routes/api.php (dentro do arquivo, junto das outras rotas).
 * As rotas de login/cadastro/usuario que você já tem continuam como estão.
 */

use App\Http\Controllers\Api\FeedController;
use App\Http\Controllers\Api\PreferenciaController;
use App\Http\Controllers\Api\SaudeController;
use Illuminate\Support\Facades\Route;

// Pública (visitante também vê artigos; logada recebe o feed personalizado)
Route::get('/feed', [FeedController::class, 'index']);

Route::middleware('auth:sanctum')->group(function () {
    // Diário de saúde
    Route::get('/saude', [SaudeController::class, 'index']);
    Route::post('/saude/{tipo}', [SaudeController::class, 'store'])
        ->where('tipo', 'exames|vacinas|medicamentos|consultas');
    Route::put('/saude/{tipo}/{id}', [SaudeController::class, 'update'])
        ->where(['tipo' => 'exames|vacinas|medicamentos|consultas', 'id' => '[0-9]+']);
    Route::delete('/saude/{tipo}/{id}', [SaudeController::class, 'destroy'])
        ->where(['tipo' => 'exames|vacinas|medicamentos|consultas', 'id' => '[0-9]+']);

    // Filtros de interesse e notificações
    Route::get('/preferencias/interesses', [PreferenciaController::class, 'interesses']);
    Route::put('/preferencias/interesses', [PreferenciaController::class, 'salvarInteresses']);
    Route::get('/preferencias/notificacoes', [PreferenciaController::class, 'notificacoes']);
    Route::put('/preferencias/notificacoes', [PreferenciaController::class, 'salvarNotificacoes']);
});
