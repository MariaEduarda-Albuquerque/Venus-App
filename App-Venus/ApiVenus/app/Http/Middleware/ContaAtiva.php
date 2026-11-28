<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class ContaAtiva
{
    public function handle(Request $request, Closure $next)
    {
        if ($request->user() && $request->user()->statusUsuario !== 'ativa') {
            return response()->json(['message' => 'Esta conta está inativa.', 'codigo' => 'conta_inativa'], 403);
        }
        return $next($request);
    }
}
