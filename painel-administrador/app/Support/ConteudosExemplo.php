<?php

namespace App\Support;

use App\Models\CategoriaConteudo;
use App\Models\Conteudo;
use App\Models\TipoConteudo;
use App\Models\User;
use Illuminate\Support\Collection;

/**
 * Conteúdos de exemplo (um por categoria), só para visualizar a tela "Todos os conteúdos".
 * Nada aqui é salvo no banco. A tela só usa esta lista quando ainda não existe nenhum conteúdo real.
 * TODO (back-end): remover quando a tela já tiver conteúdos de verdade.
 */
class ConteudosExemplo
{
    // Categorias usadas quando a tabela de categorias ainda está vazia
    private const CATEGORIAS = [
        'Menopausa',
        'Contraceptivos',
        'Saúde mental',
        'Corpo',
        'Pré-natal e pós-parto',
        'Violência e Lei Maria da Penha',
    ];

    // nome da categoria => [título, formato, status, resumo, texto da capa, autor, visualizações, mês-dia (data)]
    private const MODELOS = [
        'Menopausa' => ['Menopausa: o que muda no corpo e na rotina', 'Artigo', 'Rascunho', 'Rascunho sobre sintomas e cuidados na menopausa.', 'Menopausa', 'Clodo Almeida', null, [5, 22]],
        'Contraceptivos' => ['Anticoncepcionais: mitos e verdades', 'Artigo', 'Publicado', 'Artigo educativo para o catálogo da Vênus', 'Anticoncepcionais', 'Vitória Souza', 7477, [5, 20]],
        'Saúde mental' => ['Como conversar sobre seu corpo sem tabu', 'Artigo', 'Em revisão', 'Conteúdo em revisão editorial.', 'Conversar sem medo', 'Vitória Souza', null, [5, 19]],
        'Corpo' => ['Saúde menstrual: tudo que você precisa saber', 'Artigo', 'Publicado', 'Artigo educativo para o catálogo da Vênus', 'Saúde Menstrual', 'Vitória Souza', 3210, [5, 18]],
        'Pré-natal e pós-parto' => ['Pré-natal: consultas e exames essenciais', 'Artigo', 'Publicado', 'Guia das consultas e exames de cada trimestre.', 'Pré-natal', 'Aline Souza', 1895, [5, 16]],
        'Violência e Lei Maria da Penha' => ['Violência doméstica: como pedir ajuda', 'Vídeo', 'Em revisão', 'Vídeo sobre canais de denúncia e a rede de apoio.', 'Pedir ajuda', 'Roberta Oliveira', null, [5, 15]],
    ];

    /**
     * Categorias para o filtro: as do banco ou, se estiver vazio, as de exemplo.
     */
    public static function categorias(Collection $doBanco): Collection
    {
        if ($doBanco->isNotEmpty()) {
            return $doBanco;
        }

        return collect(self::CATEGORIAS)->map(function ($nome, $i) {
            $c = new CategoriaConteudo;
            $c->forceFill(['codTipoCategoria' => $i + 1, 'nomeTipoCategoria' => $nome]);

            return $c;
        })->values();
    }

    /**
     * Um conteúdo por categoria, já com as relações montadas para a tela.
     */
    public static function gerar(Collection $categorias): Collection
    {
        return $categorias->values()->map(function ($categoria, $i) {
            [$titulo, $formato, $status, $resumo, $textoCapa, $autor, $visualizacoes, $diaMes] = self::MODELOS[$categoria->nomeTipoCategoria]
                ?? ['Conteúdo sobre ' . mb_strtolower($categoria->nomeTipoCategoria), 'Artigo', 'Publicado', 'Conteúdo de exemplo para visualizar como a categoria aparece na lista.', $categoria->nomeTipoCategoria, 'Equipe Vênus', null, [5, 10]];

            $data = now()->setDate(now()->year, $diaMes[0], $diaMes[1])->startOfDay();
            $admin = (new User)->forceFill(['nomeAdmin' => $autor]);

            $c = new Conteudo;
            $c->forceFill([
                'codConteudo' => $i + 1,
                'codTipoCategoria' => $categoria->codTipoCategoria,
                'tituloConteudo' => $titulo,
                'tituloCapa' => $textoCapa,
                'visualizacoes' => $visualizacoes,
                'corpoConteudo' => $resumo . "\n\nFontes e referências:\nMinistério da Saúde; Organização Mundial da Saúde (OMS).",
                'tempoLeituraMinutos' => 3,
                'statusConteudo' => $status,
                'dataCriacao' => $data,
                'dataAtualizacao' => $data,
            ]);

            $c->setRelation('categoria', $categoria);
            $c->setRelation('formato', (new TipoConteudo)->forceFill(['descricaoTipoConteudo' => $formato]));
            $c->setRelation('admin', $admin);
            $c->setRelation('profissional', null);

            return $c;
        });
    }
}
