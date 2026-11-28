<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RedefinicaoSenha extends Model
{
    public const TABELA = 'tbredefinicaosenha';

    public const TABELA_LEGADA = 'tbRedefinicaoSenha';

    protected $primaryKey = 'codRedefinicaoSenha';

    protected $fillable = [
        'emailUsuario',
        'codigoRedefinicao',
        'expiraEmRedefinicao',
        'usadoRedefinicao',
    ];

    protected $casts = [
        'expiraEmRedefinicao' => 'datetime',
        'usadoRedefinicao' => 'boolean',
    ];

    public function getTable()
    {
        if ($this->table === null) {
            $conexao = $this->getConnection();
            $schema = $conexao->getDriverName() === 'mysql' ? $conexao->getDatabaseName() : null;
            $tabelas = $conexao->getSchemaBuilder()->getTableListing($schema, false);
            $this->table = in_array($conexao->getTablePrefix() . self::TABELA_LEGADA, $tabelas, true)
                ? self::TABELA_LEGADA
                : self::TABELA;
        }

        return parent::getTable();
    }

    public static function invalidar(string $email): void
    {
        static::where('emailUsuario', mb_strtolower($email))
            ->where('usadoRedefinicao', false)
            ->update(['usadoRedefinicao' => true]);
    }
}
