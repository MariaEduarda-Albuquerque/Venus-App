<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class ConfiguracoesController extends Controller
{
    public function atualizar(Request $request)
    {
        $request->validate([
            'idioma' => 'required|in:pt_BR,en,es',
        ]);

        session(['idioma' => $request->idioma]);

        return back()->with('sucesso', 'Configurações atualizadas!');
    }
}