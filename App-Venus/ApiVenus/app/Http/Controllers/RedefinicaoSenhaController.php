<?php

namespace App\Http\Controllers;

use App\Mail\CodigoRedefinicaoSenha;
use App\Models\RedefinicaoSenha;
use App\Models\Usuario;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;

class RedefinicaoSenhaController extends Controller
{
    public function solicitarApi(Request $request)
    {
        $email = $this->email($request);
        $codigo = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $id = Usuario::buscarIdPorEmail($email);
        $registro = DB::transaction(function () use ($email, $codigo, $id) {
            // O mesmo bloqueio é usado ao trocar senha ou e-mail.
            $usuario = $id === null ? null : Usuario::whereKey($id)->lockForUpdate()->first();
            if (!$usuario || !$usuario->temEmail($email) || $usuario->statusUsuario !== 'ativa') {
                return null;
            }
            RedefinicaoSenha::invalidar($email);
            return RedefinicaoSenha::create([
                'emailUsuario' => $email,
                'codigoRedefinicao' => Hash::make($codigo),
                'expiraEmRedefinicao' => now()->addMinutes(15),
                'usadoRedefinicao' => false,
            ]);
        });
        if (!$registro) {
            Log::warning('Redefinição de senha: e-mail não cadastrado ou conta não está ativa; nenhum e-mail enviado.');
        }
        if ($registro) {
            try {
                Mail::to($email)->send(new CodigoRedefinicaoSenha($codigo));
            } catch (\Throwable $erro) {
                $registro->update(['usadoRedefinicao' => true]);
                Log::error('Falha no transporte de redefinição de senha.', ['tipo' => get_class($erro), 'mensagem' => $erro->getMessage()]);
            }
        }
        return response()->json(['message' => 'Se esse e-mail estiver cadastrado, enviamos um código de verificação para ele.']);
    }

    public function verificarApi(Request $request)
    {
        $email = $this->email($request);
        $request->validate(['codigo' => 'required|digits:6']);
        $this->conferirCodigo($email, (string) $request->codigo);
        return response()->json(['message' => 'Código válido.']);
    }

    public function confirmarApi(Request $request)
    {
        $email = $this->email($request);
        $dados = $request->validate([
            'codigo' => 'required|digits:6',
            'novaSenha' => Usuario::regrasSenha(),
        ]);
        $id = Usuario::buscarIdPorEmail($email);
        DB::transaction(function () use ($email, $dados, $id) {
            $usuario = $id === null ? null : Usuario::whereKey($id)->lockForUpdate()->first();
            if (!$usuario || !$usuario->temEmail($email) || $usuario->statusUsuario !== 'ativa') {
                $this->codigoInvalido();
            }
            $this->conferirCodigo($email, (string) $dados['codigo'], true);
            $usuario->definirSenha($dados['novaSenha']);
            $usuario->save();
            $usuario->tokens()->delete();
            RedefinicaoSenha::invalidar($email);
        });
        return response()->json(['message' => 'Senha alterada. Entre novamente.', 'exigeNovoLogin' => true]);
    }

    private function email(Request $request): string
    {
        $dados = $request->validate(['emailUsuario' => 'required|email|max:150']);
        return mb_strtolower(trim($dados['emailUsuario']));
    }

    private function conferirCodigo(string $email, string $codigo, bool $bloquear = false): RedefinicaoSenha
    {
        $consulta = RedefinicaoSenha::where('emailUsuario', $email)->orderByDesc('codRedefinicaoSenha');
        if ($bloquear) $consulta->lockForUpdate();
        $registro = $consulta->first();
        if (!$registro || $registro->usadoRedefinicao || $registro->expiraEmRedefinicao->isPast() || !password_verify($codigo, $registro->codigoRedefinicao)) {
            $this->codigoInvalido();
        }
        return $registro;
    }

    private function codigoInvalido(): never
    {
        throw ValidationException::withMessages(['codigo' => ['Código inválido ou expirado.']]);
    }
}
