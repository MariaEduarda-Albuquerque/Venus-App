<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UsuarioController;
use App\Http\Controllers\RedefinicaoSenhaController;
use App\Http\Controllers\Api\SaudeController;
use App\Http\Controllers\UnidadeSaudeController;
use App\Http\Controllers\Api\ConteudoController;
use App\Http\Controllers\Api\InteracaoConteudoController;
use App\Http\Controllers\Api\TrilhaController;
use App\Http\Controllers\Api\ComunidadeController;
use App\Http\Controllers\Api\CampanhaController;
use App\Http\Controllers\Api\FeedbackAppController;
use App\Http\Controllers\Api\DiarioController;
use App\Http\Controllers\Api\CicloController;
use App\Http\Controllers\Api\DenunciaController;
use App\Http\Controllers\Api\ContatoController;

// Leitura pública; nenhuma rota contém credenciais do banco.
Route::post('/cadastro', [UsuarioController::class, 'storeApi'])->middleware('throttle:10,1');
Route::post('/login', [UsuarioController::class, 'loginApi'])->middleware('throttle:10,1');
Route::post('/redefinir-senha', [RedefinicaoSenhaController::class, 'solicitarApi'])->middleware('throttle:5,1');
Route::post('/redefinir-senha/verificar', [RedefinicaoSenhaController::class, 'verificarApi'])->middleware('throttle:10,1');
Route::post('/redefinir-senha/confirmar', [RedefinicaoSenhaController::class, 'confirmarApi'])->middleware('throttle:5,1');
Route::post('/feedback-app', [FeedbackAppController::class, 'store'])->middleware('throttle:5,1');
Route::get('/categorias', [ConteudoController::class, 'categorias']);
Route::get('/feed', [ConteudoController::class, 'feed']);
Route::get('/campanhas', [CampanhaController::class, 'index']);
Route::get('/campanhas/{id}/imagem', [CampanhaController::class, 'imagem'])->whereNumber('id')->name('campanhas.imagem');
Route::get('/conteudos', [ConteudoController::class, 'index']);
Route::get('/conteudos/profissionais', [ConteudoController::class, 'profissionais']);
Route::get('/profissionais/{id}', [ConteudoController::class, 'profissional'])->whereNumber('id');
Route::get('/conteudos/{id}', [ConteudoController::class, 'show'])->whereNumber('id');
Route::get('/busca/sugestoes', [ConteudoController::class, 'sugestoes']);
Route::post('/conteudos/{id}/visualizacao', [InteracaoConteudoController::class, 'visualizar'])->whereNumber('id')->middleware('throttle:60,1');

// Mapa e saúde existentes continuam usando os próprios controllers.
Route::middleware('throttle:60,1')->group(function () {
    Route::get('/unidades', [UnidadeSaudeController::class, 'index']);
    Route::get('/unidades/{id}', [UnidadeSaudeController::class, 'show'])->whereNumber('id');
    Route::get('/geocodificar', [UnidadeSaudeController::class, 'geocodificar']);
});

// Sair deve continuar possível mesmo quando a conta foi suspensa.
Route::post('/logout', [UsuarioController::class, 'logoutApi'])->middleware('auth:sanctum');

Route::middleware(['auth:sanctum', 'conta.ativa'])->group(function () {
    Route::get('/me', [UsuarioController::class, 'meApi']);
    Route::get('/usuario/{id}', [UsuarioController::class, 'showUserApi']);
    Route::put('/usuario/{id}', [UsuarioController::class, 'updateUserApi']);
    Route::put('/usuario/{id}/preferencias', [UsuarioController::class, 'updatePreferenciasApi']);
    Route::put('/usuario/{id}/dados-pessoais', [UsuarioController::class, 'updateDadosPessoaisApi']);
    Route::put('/usuario/{id}/senha', [UsuarioController::class, 'updateSenhaApi']);
    Route::post('/usuario/{id}/foto', [UsuarioController::class, 'uploadFoto']);
    Route::delete('/usuario/{id}', [UsuarioController::class, 'destroyUserApi']);

    Route::post('/conteudos/{id}/avaliacao', [InteracaoConteudoController::class, 'avaliar'])->whereNumber('id');
    Route::put('/conteudos/{id}/avaliacao', [InteracaoConteudoController::class, 'atualizarAvaliacao'])->whereNumber('id');
    Route::post('/conteudos/{id}/denuncia', [InteracaoConteudoController::class, 'denunciar'])->whereNumber('id');
    Route::put('/conteudos/{id}/salvo', [InteracaoConteudoController::class, 'salvar'])->whereNumber('id');
    Route::delete('/conteudos/{id}/salvo', [InteracaoConteudoController::class, 'removerSalvo'])->whereNumber('id');
    Route::get('/salvos', [InteracaoConteudoController::class, 'salvos']);
    Route::get('/minhas-avaliacoes', [InteracaoConteudoController::class, 'minhasAvaliacoes']);
    Route::get('/trilhas', [TrilhaController::class, 'index']);
    Route::get('/trilhas/{id}', [TrilhaController::class, 'show'])->whereNumber('id');
    Route::put('/trilhas/{trilhaId}/conteudos/{conteudoId}/conclusao', [TrilhaController::class, 'concluir'])->whereNumber(['trilhaId', 'conteudoId']);
    Route::get('/conquistas', [TrilhaController::class, 'conquistas']);

    Route::get('/comunidade/minhas-publicacoes', [ComunidadeController::class, 'mine']);
    Route::get('/comunidade/bloqueios', [ComunidadeController::class, 'blocks']);
    Route::delete('/comunidade/bloqueios/{id}', [ComunidadeController::class, 'unblock'])->whereNumber('id');
    Route::get('/comunidade/publicacoes', [ComunidadeController::class, 'index']);
    Route::post('/comunidade/publicacoes', [ComunidadeController::class, 'store']);
    Route::get('/comunidade/publicacoes/{id}', [ComunidadeController::class, 'show'])->whereNumber('id');
    Route::delete('/comunidade/publicacoes/{id}', [ComunidadeController::class, 'destroy'])->whereNumber('id');
    Route::get('/comunidade/publicacoes/{id}/comentarios', [ComunidadeController::class, 'comments'])->whereNumber('id');
    Route::post('/comunidade/publicacoes/{id}/comentarios', [ComunidadeController::class, 'storeComment'])->whereNumber('id');
    Route::delete('/comunidade/comentarios/{id}', [ComunidadeController::class, 'destroyComment'])->whereNumber('id');
    Route::put('/comunidade/publicacoes/{id}/apoio', [ComunidadeController::class, 'putSupport'])->whereNumber('id');
    Route::delete('/comunidade/publicacoes/{id}/apoio', [ComunidadeController::class, 'deleteSupport'])->whereNumber('id');
    Route::post('/comunidade/publicacoes/{id}/denuncias', [ComunidadeController::class, 'reportPost'])->whereNumber('id');
    Route::post('/comunidade/comentarios/{id}/denuncias', [ComunidadeController::class, 'reportComment'])->whereNumber('id');
    Route::put('/comunidade/publicacoes/{id}/bloqueio-autora', [ComunidadeController::class, 'blockAuthor'])->whereNumber('id');
    Route::delete('/comunidade/publicacoes/{id}/bloqueio-autora', [ComunidadeController::class, 'unblockAuthor'])->whereNumber('id');

    Route::get('/saude', [SaudeController::class, 'index']);

    Route::post('/saude/exames', [SaudeController::class, 'storeExame']);
    Route::put('/saude/exames/{id}', [SaudeController::class, 'updateExame']);
    Route::delete('/saude/exames/{id}', [SaudeController::class, 'destroyExame']);

    Route::post('/saude/vacinas', [SaudeController::class, 'storeVacina']);
    Route::delete('/saude/vacinas/{id}', [SaudeController::class, 'destroyVacina']);

    Route::post('/saude/medicamentos', [SaudeController::class, 'storeMedicamento']);
    Route::put('/saude/medicamentos/{id}', [SaudeController::class, 'updateMedicamento']);
    Route::delete('/saude/medicamentos/{id}', [SaudeController::class, 'destroyMedicamento']);
    Route::post('/saude/medicamentos/{id}/tomadas', [SaudeController::class, 'alternarTomada']);

    Route::post('/saude/metodos-contraceptivos', [SaudeController::class, 'storeMetodoContraceptivo']);
    Route::delete('/saude/metodos-contraceptivos/{id}', [SaudeController::class, 'destroyMetodoContraceptivo']);

    Route::prefix('diario')->controller(DiarioController::class)->group(function () {
        Route::get('/', 'index');
        Route::post('/', 'store');
        Route::get('/{id}', 'show');
        Route::put('/{id}', 'update');
        Route::delete('/{id}', 'destroy');
    });

    Route::prefix('ciclo')->controller(CicloController::class)->group(function () {
        Route::get('/', 'index');
        Route::post('/', 'store');

        Route::put('/{id}', 'update')->whereNumber('id');
        Route::delete('/{id}', 'destroy')->whereNumber('id');

        Route::post('/{id}/sintomas', 'storeSintomas')->whereNumber('id');
        Route::delete('/{id}/sintomas', 'destroySintoma')->whereNumber('id');
    });
    
   Route::post('/fale-conosco', [ContatoController::class, 'store']);
    
});
