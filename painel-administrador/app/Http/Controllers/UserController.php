<?php

namespace App\Http\Controllers;

use App\Models\Atividade;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    private const UFS = [
        'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
        'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
    ];

    // ---------- LOGIN / LOGOUT ----------

    public function index(Request $request)
    {
        // Quem já está logado vai direto para o painel
        if ($request->session()->has('id')) {
            return redirect()->route('painel.dashboard');
        }

        return view('welcome');
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'senha' => 'required|string',
        ], [
            'email.required' => 'Campo e-mail obrigatório.',
            'email.email' => 'Informe um e-mail válido.',
            'senha.required' => 'Campo senha obrigatório.',
        ]);

        $admin = User::where('emailAdmin', $request->email)->first();

        if (!$admin) {
            return redirect()->route('auth.index')->withInput($request->only('email'))
                ->with('erro', 'E-mail não encontrado.');
        }

        // Conta excluída (suspensa) se comporta como se não existisse
        if ($admin->statusConta === 'Suspensa') {
            return redirect()->route('auth.index')->withInput($request->only('email'))
                ->with('erro', 'Esta conta não existe.');
        }

        if (!Hash::check($request->senha, $admin->senhaAdmin)) {
            return redirect()->route('auth.index')->withInput($request->only('email'))
                ->with('erro', 'Senha incorreta.');
        }

        $request->session()->regenerate();

        session([
            'id' => $admin->codAdmin,
            'nome' => $admin->nomeAdmin,
        ]);

        return redirect()->route('painel.dashboard');
    }

    public function logout(Request $request)
    {
        $request->session()->flush();
        $request->session()->regenerate();

        return redirect()->route('auth.index');
    }

    // Zona de risco: encerra esta sessão e todas as outras do mesmo administrador
    public function logoutTodos(Request $request)
    {
        $codAdmin = $request->session()->get('id');

        // Registra antes de limpar a sessão (a atividade usa o administrador logado)
        Atividade::registrar('Saiu de todos os dispositivos', 'Todas as sessões foram encerradas');

        // As sessões ficam na tabela "sessions" (SESSION_DRIVER=database). O middleware "autenticacao"
        // marca cada uma com o código do administrador, então dá para apagar todas de uma vez.
        if ($codAdmin && config('session.driver') === 'database') {
            try {
                DB::table(config('session.table', 'sessions'))->where('user_id', $codAdmin)->delete();
            } catch (\Throwable $erro) {
                Log::warning('Não foi possível apagar as outras sessões do administrador', ['erro' => $erro->getMessage()]);
            }
        }

        $request->session()->flush();
        $request->session()->regenerate();

        return redirect()->route('auth.index');
    }

    // ---------- PERFIL ----------

    public function perfil()
    {
        $admin = $this->admin();

        // As 4 últimas ações deste administrador ("Atividade recente")
        $atividades = Schema::hasTable((new Atividade)->getTable())
            ? Atividade::where('codAdmin', $admin->codAdmin)->orderByDesc('dataAtividade')->orderByDesc('codAtividade')->limit(4)->get()
            : collect();

        return view('user.perfil-adm', compact('admin', 'atividades'));
    }

    public function configuracoes()
    {
        $admin = $this->admin();

        return view('configuracoes.index', compact('admin'));
    }

    public function editar()
    {
        $admin = $this->admin();
        $ufs = self::UFS;

        return view('user.update-adm', compact('admin', 'ufs'));
    }

    public function atualizar(Request $request)
    {
        $admin = $this->admin();

        // Telefone, CEP e nº fiscal são validados só pelos números
        $request->merge([
            'telAdmin' => preg_replace('/\D/', '', (string) $request->telAdmin),
            'cepAdmin' => preg_replace('/\D/', '', (string) $request->cepAdmin),
            'ufAdmin' => strtoupper(trim((string) $request->ufAdmin)),
        ]);

        $request->validate([
            'nomeAdmin' => ['required', 'string', 'min:2', 'max:120', "regex:/^[\p{L}][\p{L}\s'.\-]*$/u"],
            'emailAdmin' => ['required', 'email', 'max:150', Rule::unique('tbadmin', 'emailAdmin')->ignore($admin->codAdmin, 'codAdmin')],
            'telAdmin' => ['nullable', 'regex:/^\d{10,11}$/'],
            'paisAdmin' => ['nullable', 'string', 'max:60'],
            'cidadeAdmin' => ['nullable', 'string', 'max:100'],
            'ufAdmin' => ['nullable', Rule::in(self::UFS)],
            'cepAdmin' => ['nullable', 'regex:/^\d{8}$/'],
            'ruaAdmin' => ['nullable', 'string', 'max:150'],
            'numeroAdmin' => ['nullable', 'string', 'max:10'],
            'complementoAdmin' => ['nullable', 'string', 'max:100'],
        ], [
            'nomeAdmin.required' => 'Campo nome obrigatório.',
            'nomeAdmin.min' => 'O nome deve ter no mínimo :min letras.',
            'nomeAdmin.max' => 'O nome deve ter no máximo :max caracteres.',
            'nomeAdmin.regex' => 'O nome deve conter apenas letras.',

            'emailAdmin.required' => 'Campo e-mail obrigatório.',
            'emailAdmin.email' => 'Informe um e-mail válido.',
            'emailAdmin.unique' => 'Esse e-mail já está cadastrado.',
            'emailAdmin.max' => 'O e-mail deve ter no máximo :max caracteres.',

            'telAdmin.regex' => 'Informe o telefone com DDD. Ex: 11 99999-9999.',

            'paisAdmin.max' => 'O país deve ter no máximo :max caracteres.',
            'cidadeAdmin.max' => 'A cidade deve ter no máximo :max caracteres.',
            'ufAdmin.in' => 'Estado inválido. Escolha uma das opções.',
            'cepAdmin.regex' => 'Informe o CEP com 8 números. Ex: 01100-000.',
            'ruaAdmin.max' => 'A rua deve ter no máximo :max caracteres.',
            'numeroAdmin.max' => 'O número deve ter no máximo :max caracteres.',
            'complementoAdmin.max' => 'O complemento deve ter no máximo :max caracteres.',
        ]);

        $tel = $request->telAdmin;
        if ($tel !== '') {
            $tel = substr($tel, 0, 2) . ' ' . (strlen($tel) === 11
                ? substr($tel, 2, 5) . '-' . substr($tel, 7)
                : substr($tel, 2, 4) . '-' . substr($tel, 6));
        }

        $cep = $request->cepAdmin;
        if ($cep !== '') {
            $cep = substr($cep, 0, 5) . '-' . substr($cep, 5);
        }

        $admin->nomeAdmin = trim($request->nomeAdmin);
        $admin->emailAdmin = $request->emailAdmin;
        $admin->telAdmin = $tel !== '' ? $tel : null;
        $admin->paisAdmin = $request->filled('paisAdmin') ? trim($request->paisAdmin) : null;
        $admin->cidadeAdmin = $request->filled('cidadeAdmin') ? trim($request->cidadeAdmin) : null;
        $admin->ufAdmin = $request->filled('ufAdmin') ? $request->ufAdmin : null;
        $admin->cepAdmin = $cep !== '' ? $cep : null;
        $admin->ruaAdmin = $request->filled('ruaAdmin') ? trim($request->ruaAdmin) : null;
        $admin->numeroAdmin = $request->filled('numeroAdmin') ? trim($request->numeroAdmin) : null;
        $admin->complementoAdmin = $request->filled('complementoAdmin') ? trim($request->complementoAdmin) : null;
        $admin->save();

        // O nome aparece na barra superior, então atualiza na sessão também
        session(['nome' => $admin->nomeAdmin]);

        Atividade::registrar('Atualizou o perfil', 'Dados pessoais e endereço');

        return redirect()->route('perfil')->with('sucesso', 'Perfil atualizado com sucesso.');
    }

    // ---------- ALTERAR SENHA ----------

    public function senha()
    {
        return view('user.mudar-senha');
    }

    public function atualizarSenha(Request $request)
    {
        $admin = $this->admin();

        $request->validate([
            'senhaAtual' => ['required', 'string'],
            'senhaNova' => [
                'required', 'string', 'min:8', 'max:72', 'confirmed', 'different:senhaAtual',
                'regex:/[A-Z]/', 'regex:/[a-z]/', 'regex:/\d/', 'regex:/[^A-Za-z0-9]/',
            ],
        ], [
            'senhaAtual.required' => 'Informe a sua senha atual.',

            'senhaNova.required' => 'Informe a nova senha.',
            'senhaNova.min' => 'A nova senha deve ter no mínimo :min caracteres.',
            'senhaNova.max' => 'A nova senha deve ter no máximo :max caracteres.',
            'senhaNova.confirmed' => 'A confirmação não é igual à nova senha.',
            'senhaNova.different' => 'A nova senha deve ser diferente da senha atual.',
            'senhaNova.regex' => 'A nova senha não atende a todos os requisitos.',
        ]);

        if (!Hash::check($request->senhaAtual, $admin->senhaAdmin)) {
            return back()->withErrors(['senhaAtual' => 'Senha atual incorreta.']);
        }

        $admin->senhaAdmin = Hash::make($request->senhaNova);
        $admin->save();

        // Confere no banco se a nova senha foi mesmo gravada (é ela que vale no próximo login)
        if (!Hash::check($request->senhaNova, (string) User::whereKey($admin->codAdmin)->value('senhaAdmin'))) {
            return back()->withErrors(['senhaNova' => 'Não foi possível salvar a nova senha. Tente novamente.']);
        }

        Atividade::registrar('Alterou a senha', 'Senha de acesso ao painel');

        // Troca o identificador da sessão por segurança (continua logada)
        $request->session()->regenerate();

        return redirect()->route('perfil')->with('sucesso', 'Senha alterada com sucesso.');
    }

    // ---------- EXCLUIR CONTA (ativa -> suspensa) ----------

    public function excluirConta(Request $request)
    {
        $admin = $this->admin();

        $admin->statusConta = 'Suspensa';
        $admin->save();

        $request->session()->flush();
        $request->session()->regenerate();

        return redirect()->route('auth.index')->with('sucesso', 'Sua conta foi excluída.');
    }

    // ---------- Auxiliar ----------

    private function admin(): User
    {
        return User::findOrFail(session('id'));
    }
}
