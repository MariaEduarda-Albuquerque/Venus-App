<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class Autenticacao
{
    public function handle(Request $request, Closure $next): Response
    {
        if (!$request->session()->has('id')) {
            return redirect()->route('auth.index')
                ->with('erro', 'Você precisa estar logado para acessar essa página.');
        }

        // Se a conta foi suspensa (ou apagada) depois do login, derruba a sessão
        $ativo = User::where('codAdmin', $request->session()->get('id'))
            ->where('statusConta', 'Ativa')
            ->exists();

        if (!$ativo) {
            $request->session()->flush();
            $request->session()->regenerate();

            return redirect()->route('auth.index')
                ->with('erro', 'Esta conta não existe.');
        }

        // Marca a sessão no banco com o código do administrador.
        // É isso que permite "Sair de todos os dispositivos" (Configurações > Zona de risco).
        $this->marcarSessao($request);

        return $next($request);
    }

    private function marcarSessao(Request $request): void
    {
        if (config('session.driver') !== 'database') {
            return;
        }

        try {
            DB::table(config('session.table', 'sessions'))
                ->where('id', $request->session()->getId())
                ->where(fn ($q) => $q->whereNull('user_id')->orWhere('user_id', '!=', $request->session()->get('id')))
                ->update(['user_id' => $request->session()->get('id')]);
        } catch (\Throwable $erro) {
            // Se a tabela não existir ainda, o painel continua funcionando normalmente
        }
    }
}
