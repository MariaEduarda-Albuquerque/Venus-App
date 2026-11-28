<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const NOME = 'venus_revoga_sessao_usuaria_inativa';

    public function up(): void
    {
        if (! in_array(DB::getDriverName(), ['mysql', 'mariadb'], true)) {
            return;
        }

        $existente = DB::table('information_schema.TRIGGERS')
            ->where('TRIGGER_SCHEMA', DB::getDatabaseName())
            ->where('TRIGGER_NAME', self::NOME)
            ->first(['EVENT_OBJECT_TABLE', 'ACTION_TIMING', 'EVENT_MANIPULATION']);
        if ($existente) {
            if ($existente->EVENT_OBJECT_TABLE !== 'tbusuario' || $existente->ACTION_TIMING !== 'AFTER' || $existente->EVENT_MANIPULATION !== 'UPDATE') {
                throw new RuntimeException('Já existe um gatilho incompatível com o nome '.self::NOME.'.');
            }

            return;
        }

        // O painel grava na conta compartilhada, inclusive quando usa a vista tbUsuario.
        DB::unprepared(<<<'SQL'
            CREATE TRIGGER `venus_revoga_sessao_usuaria_inativa`
            AFTER UPDATE ON `tbusuario`
            FOR EACH ROW
            BEGIN
                IF OLD.statusUsuario = 'ativa' AND NEW.statusUsuario IN ('suspensa', 'excluida') THEN
                    DELETE FROM `personal_access_tokens`
                    WHERE tokenable_type = CONCAT('App', CHAR(92), 'Models', CHAR(92), 'Usuario')
                      AND tokenable_id = NEW.codUsuario;
                END IF;
            END
            SQL);
    }

    public function down(): void
    {
        if (in_array(DB::getDriverName(), ['mysql', 'mariadb'], true)) {
            DB::statement('DROP TRIGGER IF EXISTS `'.self::NOME.'`');
        }
    }
};
