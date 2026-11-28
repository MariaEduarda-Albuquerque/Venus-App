<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
<<<<<<< HEAD

=======
use Illuminate\Support\Facades\DB;

// Garante o profissional 1 (Dra. Helena Costa) SEM apagar os demais.
// (A versão antiga fazia ->delete() na tabela inteira, o que derrubava
// sessões de quem já estava logado.)
>>>>>>> bd1144e (atualiza tudo)
class TbprofissionalsaudeTableSeeder extends Seeder
{
    public function run(): void
    {
<<<<<<< HEAD
        \DB::table('tbprofissionalsaude')->delete();
        
        \DB::table('tbprofissionalsaude')->insert([
            [
                'codProfissionalSaude' => 1,
=======
        DB::table('tbprofissionalsaude')->updateOrInsert(
            ['codProfissionalSaude' => 1],
            [
>>>>>>> bd1144e (atualiza tudo)
                'nomeProfissionalSaude' => 'Dra. Helena Costa',
                'emailProfissionalSaude' => 'helena.costa@venus.com.br',
                'telProfissionalSaude' => '(11)98888-1234',
                'senhaProfissionalSaude' => '$2y$12$8xu3FNIv0gFLRnBhLwh.ZOesyY2yYqB5A9bduIhR566.8r657vGGG',
                'duasEtapasAtiva' => 0,
                'provedorLoginProfissional' => 'Local',
<<<<<<< HEAD
                'googleIdProfissional' => NULL,
                'categoriaProfissional' => 'Médico',
                'especialidadeProfissionalSaude' => 'Ginecologia',
                'apresentacaoProfissional' => 'Ginecologista com 12 anos de atuacao em saude da mulher e planejamento familiar.',
                'paisProfissional' => NULL,
                'cidadeProfissional' => NULL,
                'ufProfissional' => NULL,
                'cepProfissional' => NULL,
                'nrFiscalProfissional' => NULL,
                'fotoPerfilProfissional' => NULL,
=======
                'googleIdProfissional' => null,
                'categoriaProfissional' => 'Médico',
                'especialidadeProfissionalSaude' => 'Ginecologia',
                'apresentacaoProfissional' => 'Ginecologista com 12 anos de atuacao em saude da mulher e planejamento familiar.',
                'paisProfissional' => null,
                'cidadeProfissional' => null,
                'ufProfissional' => null,
                'cepProfissional' => null,
                'nrFiscalProfissional' => null,
                'fotoPerfilProfissional' => null,
>>>>>>> bd1144e (atualiza tudo)
                'statusVerificacao' => 'Aprovado',
                'statusConta' => 'Ativa',
                'dataCadastro' => '2026-09-17 18:19:08',
                'dataAtualizacao' => '2026-09-17 18:19:08',
<<<<<<< HEAD
            ],
            // ... (copie o resto do array da seeder que você mandou)
        ]);
    }
}
=======
            ]
        );
    }
}
>>>>>>> bd1144e (atualiza tudo)
