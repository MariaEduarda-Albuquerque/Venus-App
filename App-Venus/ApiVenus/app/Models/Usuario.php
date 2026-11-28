<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\HasApiTokens;

class Usuario extends Authenticatable
{
    use HasApiTokens;

    protected $table = 'tbusuario';

    protected $primaryKey = 'codUsuario';

    public $timestamps = false;

    protected $fillable = [
        'nomeUsuario',
        'apelidoUsuario',
        'biografiaUsuario',
        'pronomesUsuario',
        'linkUsuario',
        'emailUsuario',
        'telUsuario',
        'cpfUsuario',
        'senhaUsuario',
        'provedorLoginUsuario',
        'googleIdUsuario',
        'dataNascimentoUsuario',
        'cidadeUsuario',
        'bairroUsuario',
        'ufUsuario',
        'fotoPerfilUsuario',
        'temaUsuario',
        'idiomaUsuario',
        'anonimaPadraoUsuario',
        'visibilidadePerfilUsuario',
        'mostrarBioUsuario',
        'permitirApoioUsuario',
        'ocultarSensivelUsuario',
        'tamanhoFonteUsuario',
        'altoContrasteUsuario',
        'statusUsuario',
        'termosAceitosEmUsuario',
    ];

    protected $casts = [
        'anonimaPadraoUsuario' => 'boolean',
        'mostrarBioUsuario' => 'boolean',
        'permitirApoioUsuario' => 'boolean',
        'ocultarSensivelUsuario' => 'boolean',
        'tamanhoFonteUsuario' => 'float',
        'altoContrasteUsuario' => 'boolean',
        'termosAceitosEmUsuario' => 'datetime',
        'senhaUsuario' => 'hashed',
    ];

    protected $hidden = [
        'senhaUsuario',
    ];

    protected $appends = [
        'fotoPerfilUrl',
    ];

    public function getAuthPasswordName(): string
    {
        return 'senhaUsuario';
    }

    public function getAuthPassword(): string
    {
        return $this->senhaUsuario;
    }

    public static function regrasSenha(bool $obrigatoria = true): array
    {
        $regras = $obrigatoria ? ['required'] : [];
        return array_merge($regras, ['bail', 'string', 'min:8', 'confirmed', function ($campo, $senha, $falhar) {
            if (str_contains($senha, "\0")) {
                $falhar('A senha contém um caractere inválido.');
            }
            if (strlen($senha) > 72) {
                $falhar('A senha deve conter no máximo 72 bytes.');
            }
        }]);
    }

    public function conferirSenha(string $senha): bool
    {
        return strlen($senha) <= 72 && !str_contains($senha, "\0")
            && password_verify($senha, (string) $this->senhaUsuario);
    }

    public static function buscarIdPorEmail(string $email)
    {
        return static::whereRaw('LOWER(emailUsuario) = ?', [$email])->value('codUsuario');
    }

    public function temEmail(string $email): bool
    {
        return mb_strtolower((string) $this->emailUsuario) === $email;
    }

    public function definirSenha(string $senha): void
    {
        $this->senhaUsuario = Hash::make($senha);
    }

    public function getFotoPerfilUrlAttribute(): ?string
    {
        $foto = $this->fotoPerfilUsuario;

        if (!$foto) {
            return null;
        }

        if (filter_var($foto, FILTER_VALIDATE_URL)) {
            return $foto;
        }

        return Storage::disk('public')->url($foto);
    }
}
