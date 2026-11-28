<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

/** Todos os nomes, contas e relatos abaixo são fictícios e identificados como DEMO. */
class VenusDemoSeeder extends Seeder
{
    public function run(): void
    {
        $agora = now('UTC');
        $arquivoDemo = 'demo/infografico-autocuidado.svg';
        if (! Storage::disk('public')->exists($arquivoDemo)) {
            Storage::disk('public')->put($arquivoDemo, <<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <rect width="800" height="600" rx="24" fill="#fff4f5"/>
  <text x="60" y="100" font-family="sans-serif" font-size="34" fill="#6c2943">DEMO • Pequenos cuidados</text>
  <text x="60" y="200" font-family="sans-serif" font-size="25" fill="#442f39">1. Reserve um momento para você.</text>
  <text x="60" y="285" font-family="sans-serif" font-size="25" fill="#442f39">2. Anote suas dúvidas.</text>
  <text x="60" y="370" font-family="sans-serif" font-size="25" fill="#442f39">3. Converse com sua rede de apoio.</text>
  <text x="60" y="510" font-family="sans-serif" font-size="18" fill="#735c67">Material fictício de demonstração. Sem orientação clínica.</text>
</svg>
SVG);
        }
        $usuaria = $this->conta('demo.venus@example.invalid', 'DEMO • Usuária Vênus', '00000000000');
        $amiga = $this->conta('amiga.demo.venus@example.invalid', 'DEMO • Amiga Vênus', '00000000001');

        $categorias = [];
        foreach ([
            ['DEMO • Ciclo menstrual', 'Conteúdos fictícios para testar a navegação sobre o ciclo.'],
            ['DEMO • Bem-estar', 'Conteúdos fictícios de demonstração de autocuidado.'],
            ['DEMO • Prevenção', 'Conteúdos fictícios para testar filtros e pesquisa.'],
        ] as [$nome, $descricao]) {
            $categorias[] = $this->id('codtipocategoria', 'codTipoCategoria', ['nomeTipoCategoria' => $nome], [
                'descricaoTipoCategoria' => $descricao, 'sensivel' => false,
            ]);
        }
        $tipos = [];
        foreach (['Artigo', 'Vídeo', 'Infográfico'] as $nome) {
            $tipos[] = $this->id('tbtipoconteudo', 'codTipoConteudo', ['descricaoTipoConteudo' => $nome]);
        }

        $titulos = [
            'Conheça seu ciclo com calma', 'Como registrar suas dúvidas para uma consulta',
            'Pequenos cuidados na rotina', 'Uma pausa para respirar',
            'Prepare sua próxima conversa sobre saúde', 'Informação e acolhimento no dia a dia',
            'Organize lembretes de autocuidado', 'Reconheça sua rede de apoio',
            'Aprender sobre prevenção em pequenos passos',
        ];
        $conteudos = [];
        foreach ($titulos as $indice => $titulo) {
            $conteudos[] = $this->id('tbconteudo', 'codConteudo', ['tituloConteudo' => 'DEMO • ' . $titulo], [
                'objetivoConteudo' => 'Exemplo fictício de artigo para explorar o aplicativo Vênus.',
                'corpoConteudo' => "Este é um texto fictício de demonstração.\n\nUse este exemplo para testar a leitura, os salvos e as avaliações. " .
                    'Anote suas dúvidas e converse com uma profissional de saúde quando precisar de orientação individual.',
                'fontesConteudo' => 'Material fictício de demonstração; não é orientação clínica.',
                'codTipoCategoria' => $categorias[$indice % count($categorias)],
                'codTipoConteudo' => $tipos[0],
                'tempoLeituraMinutos' => 3 + ($indice % 4),
                'statusConteudo' => 'publicado',
                'dataPublicacao' => $agora->copy()->subDays($indice + 1),
                'dataCriacao' => $agora->copy()->subDays($indice + 2),
                'visualizacoesConteudo' => 0,
            ]);
        }

        foreach ([
            ['DEMO • Vídeo de acolhimento', $tipos[1], 'publicado', $agora->copy()->subHours(2), null],
            ['DEMO • Guia visual de autocuidado', $tipos[2], 'publicado', $agora->copy()->subHours(3), null],
            ['DEMO • Rascunho oculto', $tipos[0], 'rascunho', null, null],
            ['DEMO • Publicação futura oculta', $tipos[0], 'publicado', $agora->copy()->addDays(7), null],
            ['DEMO • Artigo arquivado oculto', $tipos[0], 'publicado', $agora->copy()->subDays(5), $agora],
        ] as [$titulo, $tipo, $status, $publicacao, $arquivo]) {
            $this->id('tbconteudo', 'codConteudo', ['tituloConteudo' => $titulo], [
                'objetivoConteudo' => 'Exemplo fictício para testar formatos e visibilidade.',
                'corpoConteudo' => 'Conteúdo fictício de demonstração do aplicativo Vênus.',
                'fontesConteudo' => 'Demonstração fictícia.',
                'codTipoCategoria' => $categorias[1], 'codTipoConteudo' => $tipo,
                'statusConteudo' => $status, 'dataPublicacao' => $publicacao,
                'arquivadoEm' => $arquivo, 'tempoLeituraMinutos' => 2,
                'videoUrlConteudo' => $tipo === $tipos[1] ? 'https://www.youtube.com/watch?v=aqz-KE-bpKQ' : null,
                'arquivoConteudo' => $tipo === $tipos[2] ? 'demo/infografico-autocuidado.svg' : null,
            ]);
        }

        $trilha = $this->id('tbtrilhaaprendizado', 'codTrilha', ['nomeTrilha' => 'DEMO • Primeiros passos no autocuidado'], [
            'descricaoTrilha' => 'Trilha fictícia com três leituras curtas para demonstrar o progresso.',
            'codTipoCategoria' => $categorias[1],
        ]);
        foreach (array_slice($conteudos, 0, 3) as $ordem => $conteudo) {
            $this->inserirSeAusente('tbtrilhaconteudo', ['codTrilha' => $trilha, 'codConteudo' => $conteudo], ['ordem' => $ordem + 1]);
        }
        $this->inserirSeAusente('tbconteudosalvo', ['codUsuario' => $usuaria, 'codConteudo' => $conteudos[0]], ['dataSalvo' => $agora]);
        $this->inserirSeAusente('tbavaliacaoconteudo', ['codUsuario' => $usuaria, 'codConteudo' => $conteudos[0]], [
            'nota' => 5, 'util' => true, 'motivos' => json_encode(['claro']),
            'comentario' => 'DEMO • Avaliação fictícia para testar o histórico.', 'dataAvaliacao' => $agora,
        ]);

        $publicacao = $this->id('tbforumpublicacao', 'codForumPublicacao', [
            'codUsuario' => $usuaria, 'tituloPublicacao' => 'DEMO • Primeira conversa da comunidade',
        ], [
            'textoPublicacao' => 'DEMO • Relato fictício: estou aprendendo a reservar um momento de cuidado na minha rotina. O que ajuda vocês?',
            'codTipoCategoria' => $categorias[1], 'publicadoAnonimo' => false,
            'statusPublicacao' => 'publicado', 'dataPublicacao' => $agora->copy()->subHour(),
        ]);
        $anonima = $this->id('tbforumpublicacao', 'codForumPublicacao', [
            'codUsuario' => $amiga, 'tituloPublicacao' => 'DEMO • Conversa anônima fictícia',
        ], [
            'textoPublicacao' => 'DEMO • Exemplo fictício de publicação anônima com acolhimento e respeito.',
            'codTipoCategoria' => $categorias[0], 'publicadoAnonimo' => true,
            'aliasAnonimo' => 'Violeta ' . Str::lower(Str::random(8)),
            'statusPublicacao' => 'publicado', 'dataPublicacao' => $agora,
        ]);
        $this->id('tbforumresposta', 'codForumResposta', [
            'codForumPublicacao' => $publicacao, 'codUsuario' => $amiga,
            'textoResposta' => 'DEMO • Comentário fictício: pequenos passos também contam. Obrigada por compartilhar!',
        ], ['autorTipo' => 'usuaria', 'anonima' => false, 'statusResposta' => 'publicado', 'dataResposta' => $agora]);
        $this->inserirSeAusente('tbforumreacao', ['codForumPublicacao' => $anonima, 'codUsuario' => $usuaria], ['tipoReacao' => 'apoio']);
    }

    private function conta(string $email, string $nome, string $cpf): int
    {
        $existente = DB::table('tbusuario')->where('emailUsuario', $email)->first();
        if ($existente) {
            if ($existente->nomeUsuario !== $nome || ! Hash::check('VenusDemo!2026', $existente->senhaUsuario)) {
                throw new RuntimeException("A conta {$email} já existe com dados diferentes. Nada foi alterado; reserve outro banco para a demonstração.");
            }

            return (int) $existente->codUsuario;
        }

        return DB::table('tbusuario')->insertGetId([
            'nomeUsuario' => $nome, 'apelidoUsuario' => $nome, 'emailUsuario' => $email,
            'cpfUsuario' => $cpf, 'senhaUsuario' => Hash::make('VenusDemo!2026'),
            'dataNascimentoUsuario' => '1995-01-01', 'statusUsuario' => 'ativa',
            'temaUsuario' => 'sistema', 'termosAceitosEmUsuario' => now('UTC'),
        ], 'codUsuario');
    }

    private function id(string $tabela, string $chave, array $busca, array $dados = []): int
    {
        $existente = DB::table($tabela)->where($busca)->value($chave);

        return $existente !== null ? (int) $existente : (int) DB::table($tabela)->insertGetId($busca + $dados, $chave);
    }

    private function inserirSeAusente(string $tabela, array $busca, array $dados): void
    {
        if (! DB::table($tabela)->where($busca)->exists()) {
            DB::table($tabela)->insert($busca + $dados);
        }
    }
}
