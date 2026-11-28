<?php

namespace App\Http\Controllers;

use App\Models\RedefinicaoSenha;
use App\Models\Usuario;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class UsuarioController extends Controller
{

    public function meApi(Request $request)
    {
        $usuario = $request->user();

        return response()->json([
            'usuario' => $this->dadosComPreferencias($usuario),
        ]);
    }

    public function showUserApi(Request $request, string $id)
    {
        $usuario = $this->dono($request, $id);

        return response()->json([
            'usuario' => $this->dadosComPreferencias($usuario),
        ]);
    }

    public function storeApi(Request $request)
    {
        $this->normalizar($request);

        $dados = $request->validate(
            $this->regrasPerfil() + [
                'senhaUsuario' => Usuario::regrasSenha(),
                'termosAceitos' => 'required|accepted',
            ]
        );

        [$usuario, $token] = DB::transaction(function () use ($dados) {
            $dadosUsuario = collect($dados)
                ->except([
                    'termosAceitos',
                    'senhaUsuario',
                    'senhaUsuario_confirmation',
                ])
                ->all();

            $dadosUsuario['temaUsuario'] = 'claro';
            $dadosUsuario['idiomaUsuario'] = 'pt-BR';
            $dadosUsuario['anonimaPadraoUsuario'] = false;
            $dadosUsuario['statusUsuario'] = 'ativa';
            $dadosUsuario['termosAceitosEmUsuario'] = now();

            $usuario = new Usuario($dadosUsuario);
            $usuario->definirSenha($dados['senhaUsuario']);
            $usuario->save();
            RedefinicaoSenha::invalidar($dados['emailUsuario']);

            return [$this->dadosComPreferencias($usuario->fresh()), $this->criarToken($usuario)];
        });

        return response()->json([
            'message' => 'Usuário cadastrado com sucesso.',
            'usuario' => $usuario,
            'token' => $token,
        ], 201);
    }

    public function loginApi(Request $request)
    {
        $this->normalizar($request);

        $dados = $request->validate([
            'emailUsuario' => 'required|email|max:150',
            'senhaUsuario' => 'required|string',
        ]);

        $id = Usuario::buscarIdPorEmail($dados['emailUsuario']);

        return DB::transaction(function () use ($dados, $id) {
            // Serializa login com alterações de senha ou suspensão da mesma conta.
            $usuario = $id === null ? null : Usuario::whereKey($id)->lockForUpdate()->first();
            if (
                !$usuario ||
                !$usuario->temEmail($dados['emailUsuario']) ||
                !$usuario->conferirSenha($dados['senhaUsuario'])
            ) {
                return response()->json([
                    'message' => 'E-mail ou senha incorretos.',
                ], 401);
            }

            if ($usuario->statusUsuario !== 'ativa') {
                return response()->json([
                    'message' => 'Esta conta está inativa.',
                    'codigo' => 'conta_inativa',
                ], 403);
            }

            if (Hash::needsRehash($usuario->senhaUsuario)) {
                $usuario->definirSenha($dados['senhaUsuario']);
                $usuario->save();
            }

            return response()->json([
                'message' => 'Login realizado com sucesso.',
                'usuario' => $this->dadosComPreferencias($usuario),
                'token' => $this->criarToken($usuario),
            ]);
        });
    }

    public function updatePreferenciasApi(Request $request, string $id)
    {
        $usuario = $this->dono($request, $id);

        $dados = $request->validate([
            'temaUsuario' => 'sometimes|in:claro,escuro',
            'idiomaUsuario' => 'sometimes|in:pt-BR,es,en',

            'tamanhoFonteUsuario' => 'sometimes|numeric|min:0|max:1',
            'altoContrasteUsuario' => 'sometimes|boolean',
            'ocultarSensivelUsuario' => 'sometimes|boolean',

            'visibilidadePerfilUsuario' => 'sometimes|in:anonima,comunidade',
            'mostrarBioUsuario' => 'sometimes|boolean',
            'permitirApoioUsuario' => 'sometimes|boolean',
            'anonimaPadraoUsuario' => 'sometimes|boolean',

            'preferenciasNotificacaoUsuario' => [
                'sometimes',
                'array:especialistas,consulta,diarioAtendimento,respostas,atividade,diarioSaude,campanhas',
            ],

            'preferenciasNotificacaoUsuario.*' => 'boolean',

            'filtrosInteresseUsuario' => 'sometimes|array|max:30',
            'filtrosInteresseUsuario.*' => 'string|max:80',
        ]);

        DB::transaction(function () use ($usuario, $dados) {
            $atual = Usuario::whereKey($usuario->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            $this->sincronizarPreferencias($atual, $dados);

            unset(
                $dados['filtrosInteresseUsuario'],
                $dados['preferenciasNotificacaoUsuario']
            );

            if (!empty($dados)) {
                $atual->fill($dados);
                $atual->save();
            }
        });

        $usuarioAtualizado = $usuario->fresh();

        return response()->json([
            'success' => true,
            'message' => 'Preferências salvas com sucesso.',
            'usuario' => $this->dadosComPreferencias($usuarioAtualizado),
            'preferencias' => $this->dadosComPreferencias($usuarioAtualizado),
        ]);
    }

    public function updateUserApi(Request $request, string $id)
    {
        $usuario = $this->dono($request, $id);

        $this->normalizar($request);

        // O CPF não é editável pelo perfil: fica fora da validação e da atualização.
        $regras = $this->regrasPerfil($usuario);
        unset($regras['cpfUsuario']);

        $dados = $request->validate($regras);

        DB::transaction(function () use ($usuario, $dados) {
            $atual = Usuario::whereKey($usuario->getKey())->lockForUpdate()->firstOrFail();
            if (!$atual->temEmail($dados['emailUsuario'])) {
                RedefinicaoSenha::invalidar((string) $atual->emailUsuario);
                RedefinicaoSenha::invalidar($dados['emailUsuario']);
            }
            $atual->update($dados);
        });

        return response()->json([
            'message' => 'Usuário alterado com sucesso.',
            'usuario' => $this->dadosComPreferencias($usuario->fresh()),
        ]);
    }

    public function updateDadosPessoaisApi(Request $request, string $id)
    {
        $usuario = $this->dono($request, $id);

        $this->normalizar($request);

        $dados = $request->validate([
            'emailUsuario' => $this->regrasEmail($usuario),
            'dataNascimentoUsuario' => 'required|date_format:Y-m-d|before_or_equal:today',
            'senhaAtual' => 'nullable|required_with:senhaUsuario|string',
            'senhaUsuario' => array_merge(
                ['nullable', 'required_with:senhaAtual', 'different:senhaAtual'],
                Usuario::regrasSenha(false)
            ),
        ]);

        $trocaSenha = !empty($dados['senhaUsuario']);

        DB::transaction(function () use ($usuario, $dados, $trocaSenha) {
            $atual = Usuario::whereKey($usuario->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            if ($trocaSenha) {
                $this->conferirSenhaAtual(
                    $dados['senhaAtual'],
                    $atual
                );
            }

            $emailAlterado = !$atual->temEmail($dados['emailUsuario']);
            if ($emailAlterado) {
                RedefinicaoSenha::invalidar((string) $atual->emailUsuario);
            }
            if ($trocaSenha || $emailAlterado) {
                RedefinicaoSenha::invalidar($dados['emailUsuario']);
            }

            $atual->fill(
                collect($dados)
                    ->only([
                        'emailUsuario',
                        'dataNascimentoUsuario',
                    ])
                    ->all()
            );

            if ($trocaSenha) {
                $atual->definirSenha($dados['senhaUsuario']);
            }

            $atual->save();

            if ($trocaSenha) {
                $atual->tokens()->delete();
            }
        });

        return response()->json([
            'message' => $trocaSenha
                ? 'Dados e senha atualizados. Entre novamente.'
                : 'Dados pessoais atualizados.',

            'usuario' => $this->dadosComPreferencias($usuario->fresh()),
            'exigeNovoLogin' => $trocaSenha,
        ]);
    }

    public function updateSenhaApi(Request $request, string $id)
    {
        $usuario = $this->dono($request, $id);

        $dados = $request->validate([
            'senhaAtual' => 'required|string',
            'senhaUsuario' => array_merge(['different:senhaAtual'], Usuario::regrasSenha()),
        ]);

        DB::transaction(function () use ($usuario, $dados) {
            $atual = Usuario::whereKey($usuario->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            $this->conferirSenhaAtual(
                $dados['senhaAtual'],
                $atual
            );

            $atual->definirSenha($dados['senhaUsuario']);
            $atual->save();

            RedefinicaoSenha::invalidar((string) $atual->emailUsuario);
            $atual->tokens()->delete();
        });

        return response()->json([
            'message' => 'Senha alterada. Entre novamente.',
            'exigeNovoLogin' => true,
        ]);
    }

    public function destroyUserApi(Request $request, string $id)
    {
        $usuario = $this->dono($request, $id);

        DB::transaction(function () use ($usuario) {
            $atual = Usuario::whereKey($usuario->getKey())->lockForUpdate()->firstOrFail();
            $atual->update(['statusUsuario' => 'excluida']);

            RedefinicaoSenha::invalidar((string) $atual->emailUsuario);
            $atual->tokens()->delete();
        });

        return response()->json([
            'message' => 'Conta excluída com sucesso.',
        ]);
    }

    public function uploadFoto(Request $request, string $id)
    {
        $usuario = $this->dono($request, $id);

        $request->validate([
            'foto' => 'required|image|mimes:jpg,jpeg,png,webp|max:5120',
        ]);

        $fotoAnterior = $usuario->fotoPerfilUsuario;

        try {
            $path = $request->file('foto')->store(
                'perfis',
                'public'
            );
        } catch (\Throwable $erro) {
            report($erro);

            return response()->json([
                'message' => 'Não foi possível salvar a foto. Tente novamente.',
            ], 503);
        }

        if (!$path) {
            return response()->json([
                'message' => 'Não foi possível salvar a foto. Tente novamente.',
            ], 503);
        }

        try {
            $usuario->update([
                'fotoPerfilUsuario' => $path,
            ]);
        } catch (\Throwable $erro) {
            try {
                Storage::disk('public')->delete($path);
            } catch (\Throwable $limpeza) {
                report($limpeza);
            }

            throw $erro;
        }

        if (
            $fotoAnterior &&
            !filter_var($fotoAnterior, FILTER_VALIDATE_URL)
        ) {
            try {
                Storage::disk('public')->delete($fotoAnterior);
            } catch (\Throwable $erro) {
                report($erro);
            }
        }

        return response()->json([
            'message' => 'Foto atualizada.',
            'fotoPerfilUsuario' => $path,
            'usuario' => $this->dadosComPreferencias($usuario->fresh()),
        ]);
    }

    public function logoutApi(Request $request)
    {
        $request->user()?->currentAccessToken()?->delete();

        return response()->json([
            'message' => 'Sessão encerrada.',
        ]);
    }


    private function sincronizarPreferencias(
        Usuario $usuario,
        array &$dados
    ): void {


        if (array_key_exists('filtrosInteresseUsuario', $dados)) {
            $porNome = DB::table('codtipocategoria')
                ->get()
                ->keyBy(
                    fn ($item) => mb_strtolower(
                        trim($item->nomeTipoCategoria)
                    )
                );

            $escolhidas = [];

            foreach ($dados['filtrosInteresseUsuario'] as $nome) {
                $categoria = $porNome->get(
                    mb_strtolower(trim($nome))
                );

                if (!$categoria) {
                    throw ValidationException::withMessages([
                        'filtrosInteresseUsuario' => [
                            'Escolha temas disponíveis na lista.',
                        ],
                    ]);
                }

                $escolhidas[$categoria->codTipoCategoria] = true;
            }

            DB::table('tbinteresseusuario')
                ->where('codUsuario', $usuario->getKey())
                ->delete();

            if (!empty($escolhidas)) {
                $inserir = [];

                foreach (array_keys($escolhidas) as $categoriaId) {
                    $inserir[] = [
                        'codUsuario' => $usuario->getKey(),
                        'codTipoCategoria' => $categoriaId,
                    ];
                }

                DB::table('tbinteresseusuario')->insert($inserir);
            }
        }

        if (array_key_exists('preferenciasNotificacaoUsuario', $dados)) {
            $mapa = [
                'especialistas' => 'notifEspecialistas',
                'consulta' => 'notifConsulta',
                'diarioAtendimento' => 'notifDiarioAtendimento',
                'respostas' => 'notifRespostas',
                'atividade' => 'notifAtividade',
                'diarioSaude' => 'notifDiarioSaude',
                'campanhas' => 'notifCampanhas',
            ];

            $existente = DB::table('tbpreferencianotificacao')
                ->where('codUsuario', $usuario->getKey())
                ->first();

            $valores = [];

            foreach ($mapa as $chave => $coluna) {
                $valores[$coluna] =
                    $dados['preferenciasNotificacaoUsuario'][$chave]
                    ?? ($existente->$coluna ?? true);
            }

            DB::table('tbpreferencianotificacao')->updateOrInsert(
                [
                    'codUsuario' => $usuario->getKey(),
                ],
                $valores
            );
        }
    }

    private function dadosComPreferencias(Usuario $usuario): array
    {
        $dados = $usuario->toArray();

        // Recupera notificações da tabela separada.
        $notificacoes = DB::table('tbpreferencianotificacao')
            ->where('codUsuario', $usuario->getKey())
            ->first();

        $dados['preferenciasNotificacaoUsuario'] = [
            'especialistas' => (bool) ($notificacoes->notifEspecialistas ?? true),
            'consulta' => (bool) ($notificacoes->notifConsulta ?? true),
            'diarioAtendimento' => (bool) ($notificacoes->notifDiarioAtendimento ?? true),
            'respostas' => (bool) ($notificacoes->notifRespostas ?? true),
            'atividade' => (bool) ($notificacoes->notifAtividade ?? true),
            'diarioSaude' => (bool) ($notificacoes->notifDiarioSaude ?? true),
            'campanhas' => (bool) ($notificacoes->notifCampanhas ?? true),
        ];

        // Recupera interesses da tabela separada.
        $interesses = DB::table('tbinteresseusuario as i')
            ->join(
                'codtipocategoria as c',
                'c.codTipoCategoria',
                '=',
                'i.codTipoCategoria'
            )
            ->where('i.codUsuario', $usuario->getKey())
            ->pluck('c.nomeTipoCategoria')
            ->values()
            ->all();

        $dados['filtrosInteresseUsuario'] = $interesses;

        return $dados;
    }

    private function dono(Request $request, string $id): Usuario
    {
        $usuario = $request->user();

        abort_unless(
            $usuario &&
            (string) $usuario->getKey() === $id,
            403,
            'Não autorizado.'
        );

        return $usuario;
    }

    private function normalizar(Request $request): void
    {
        if (is_string($request->input('emailUsuario'))) {
            $request->merge([
                'emailUsuario' => mb_strtolower(
                    trim((string) $request->input('emailUsuario'))
                ),
            ]);
        }

        if (is_string($request->input('cpfUsuario'))) {
            $request->merge([
                'cpfUsuario' => preg_replace(
                    '/\D/',
                    '',
                    (string) $request->input('cpfUsuario')
                ),
            ]);
        }

        if (is_string($request->input('ufUsuario'))) {
            $request->merge([
                'ufUsuario' => strtoupper(
                    (string) $request->input('ufUsuario')
                ),
            ]);
        }
    }

    private function regrasPerfil(?Usuario $usuario = null): array
    {
        return [
            'nomeUsuario' => 'required|string|max:120',
            'apelidoUsuario' => 'nullable|string|max:60',
            'emailUsuario' => $this->regrasEmail($usuario),

            'cpfUsuario' => [
                'bail',
                'required',
                'digits:11',
                Rule::unique('tbusuario', 'cpfUsuario')
                    ->ignore($usuario?->getKey(), 'codUsuario'),

                function ($attribute, $value, $fail) {
                    if (!$this->cpfValido($value)) {
                        $fail('O CPF informado é inválido.');
                    }
                },
            ],

            'dataNascimentoUsuario' => 'required|date_format:Y-m-d|before_or_equal:today',
            'cidadeUsuario' => 'nullable|string|max:100',
            'ufUsuario' => 'nullable|string|size:2',

            'temaUsuario' => 'sometimes|in:claro,escuro',
            'idiomaUsuario' => 'sometimes|in:pt-BR,es,en',
            'anonimaPadraoUsuario' => 'sometimes|boolean',
        ];
    }

    private function regrasEmail(?Usuario $usuario = null): array
    {
        return [
            'bail',
            'required',
            'email',
            'max:150',

            function ($attribute, $value, $fail) use ($usuario) {
                $consulta = Usuario::whereRaw(
                    'LOWER(emailUsuario) = ?',
                    [mb_strtolower($value)]
                );

                if ($usuario) {
                    $consulta->where(
                        'codUsuario',
                        '<>',
                        $usuario->getKey()
                    );
                }

                if ($consulta->exists()) {
                    $fail('Este e-mail já está cadastrado.');
                }
            },
        ];
    }

    private function conferirSenhaAtual(
        string $senha,
        Usuario $usuario
    ): void {
        if (!$usuario->conferirSenha($senha)) {
            throw ValidationException::withMessages([
                'senhaAtual' => [
                    'A senha atual está incorreta.',
                ],
            ]);
        }
    }

    private function criarToken(Usuario $usuario): string
    {
        return $usuario->createToken(
            'venus-mobile',
            ['*'],
            now()->addMinutes(
                (int) config('sanctum.expiration')
            )
        )->plainTextToken;
    }

    private function cpfValido(string $cpf): bool
    {
        if (
            strlen($cpf) !== 11 ||
            preg_match('/^(\d)\1{10}$/', $cpf)
        ) {
            return false;
        }

        for ($digito = 9; $digito <= 10; $digito++) {
            $soma = 0;

            for ($i = 0; $i < $digito; $i++) {
                $soma += (int) $cpf[$i] *
                    (($digito + 1) - $i);
            }

            $resto = ($soma * 10) % 11;

            if (
                ($resto === 10 ? 0 : $resto) !==
                (int) $cpf[$digito]
            ) {
                return false;
            }
        }

        return true;
    }
}
