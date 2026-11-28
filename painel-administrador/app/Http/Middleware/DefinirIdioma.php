<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;

class DefinirIdioma
{
public function handle(Request $request, Closure $next)
{
    App::setLocale(session('idioma', 'pt_BR'));

    return $next($request);
}
}