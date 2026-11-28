<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/**
 * Cria profissionais FICTÍCIAS (e-mails @example.invalid) com foto, liga a elas os conteúdos
 * publicados que ainda não têm autora e registra avaliações de contas fictícias para gerar as estrelas.
 * Pode rodar mais de uma vez: nada é duplicado nem sobrescrito.
 *   php artisan db:seed --class=ProfissionaisConteudoSeeder
 */
class ProfissionaisConteudoSeeder extends Seeder
{
    private const PROFISSIONAIS = [
        ['helena.costa@venus.com.br', 'Dra. Helena Costa', 'medico', 'Ginecologia', 'helena', [5, 5, 5, 4, 5]],
        ['marina.alves@example.invalid', 'Dra. Marina Alves', 'medico', 'Adolescência', 'marina', [5, 5, 4, 5, 5]],
        ['camila.rocha@example.invalid', 'Camila Rocha', 'psicologo', 'Saúde mental', 'camila', [5, 4, 5, 4, 5]],
        ['juliana.matos@example.invalid', 'Juliana Matos', 'enfermeiro', 'Prevenção', 'juliana', [4, 5, 4, 4, 5]],
        ['renata.souza@example.invalid', 'Renata Souza', 'assistente_social', 'Direitos', 'renata', [5, 4, 4, 5, 4]],
        ['beatriz.lima@example.invalid', 'Dra. Beatriz Lima', 'medico', 'Pediatria', 'beatriz', [4, 4, 5, 3, 4]],
    ];

    public function run(): void
    {
        $agora = now('UTC');
        $ids = [];
        foreach (self::PROFISSIONAIS as [$email, $nome, $categoria, $especialidade, $foto]) {
            $existente = DB::table('tbprofissionalsaude')->where('emailProfissionalSaude', $email)->first();
            $dados = [
                'categoriaProfissional' => $categoria, 'especialidadeProfissionalSaude' => $especialidade,
                'fotoPerfilProfissional' => "images/profissionais/{$foto}.png",
                'statusVerificacao' => 'aprovado', 'statusConta' => 'ativa',
            ];
            if ($existente) {
                // Mantém o que já foi cadastrado; só completa foto e aprovação.
                DB::table('tbprofissionalsaude')->where('codProfissionalSaude', $existente->codProfissionalSaude)->update(array_filter([
                    'fotoPerfilProfissional' => $existente->fotoPerfilProfissional ?: $dados['fotoPerfilProfissional'],
                    'statusVerificacao' => 'aprovado', 'statusConta' => 'ativa',
                ]));
                $ids[$email] = (int) $existente->codProfissionalSaude;
                continue;
            }
            $ids[$email] = (int) DB::table('tbprofissionalsaude')->insertGetId($dados + [
                'nomeProfissionalSaude' => $nome, 'emailProfissionalSaude' => $email,
                'senhaProfissionalSaude' => Hash::make('VenusDemo!2026'),
                'apresentacaoProfissional' => 'Perfil fictício de demonstração.',
            ], 'codProfissionalSaude');
        }
        $lista = array_values($ids);

        // Distribui os conteúdos publicados sem autora entre as profissionais, em rodízio.
        $conteudos = DB::table('tbconteudo')->where('statusConteudo', 'publicado')->whereNull('codProfissionalSaude')
            ->orderBy('codConteudo')->pluck('codConteudo');
        foreach ($conteudos as $i => $codigo) {
            DB::table('tbconteudo')->where('codConteudo', $codigo)->update(['codProfissionalSaude' => $lista[$i % count($lista)]]);
        }

        // Avaliadoras fictícias: cada conteúdo das profissionais da lista recebe notas do padrão dela.
        $avaliadoras = [];
        foreach (range(1, 5) as $n) {
            $email = "avaliadora{$n}.demo.venus@example.invalid";
            $avaliadoras[] = (int) (DB::table('tbusuario')->where('emailUsuario', $email)->value('codUsuario') ?: DB::table('tbusuario')->insertGetId([
                'nomeUsuario' => "DEMO • Avaliadora {$n}", 'apelidoUsuario' => "DEMO • Avaliadora {$n}", 'emailUsuario' => $email,
                'cpfUsuario' => '0000000010'.$n, 'senhaUsuario' => Hash::make('VenusDemo!2026'),
                'dataNascimentoUsuario' => '1995-01-01', 'statusUsuario' => 'ativa', 'temaUsuario' => 'claro',
            ], 'codUsuario'));
        }
        foreach (self::PROFISSIONAIS as [$email, , , , , $notas]) {
            $codigos = DB::table('tbconteudo')->where('codProfissionalSaude', $ids[$email])->where('statusConteudo', 'publicado')->pluck('codConteudo');
            foreach ($codigos as $codigo) {
                foreach ($avaliadoras as $k => $usuaria) {
                    $existe = DB::table('tbavaliacaoconteudo')->where(['codConteudo' => $codigo, 'codUsuario' => $usuaria])->exists();
                    if (! $existe) {
                        DB::table('tbavaliacaoconteudo')->insert([
                            'codConteudo' => $codigo, 'codUsuario' => $usuaria, 'nota' => $notas[$k], 'util' => true,
                            'motivos' => json_encode(['claro']), 'comentario' => 'DEMO • Avaliação fictícia.', 'dataAvaliacao' => $agora,
                        ]);
                    }
                }
            }
        }
    }
}
