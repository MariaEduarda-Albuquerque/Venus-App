<?php

namespace App\Http\Controllers;

use App\Models\Chamado;
use App\Models\Denuncia;
use App\Models\Profissional;
use App\Models\Usuaria;
use Carbon\Carbon;
use Illuminate\Support\Collection;

class RelatorioController extends Controller
{
    // Períodos do seletor da tela (em dias). O JavaScript usa estes números como chave.
    private const PERIODOS = [30, 90, 365];

    // Estado (UF) => região do Brasil
    private const REGIOES = [
        'Norte' => ['AC', 'AP', 'AM', 'PA', 'RO', 'RR', 'TO'],
        'Nordeste' => ['AL', 'BA', 'CE', 'MA', 'PB', 'PE', 'PI', 'RN', 'SE'],
        'Centro-Oeste' => ['DF', 'GO', 'MT', 'MS'],
        'Sudeste' => ['ES', 'MG', 'RJ', 'SP'],
        'Sul' => ['PR', 'RS', 'SC'],
    ];

    // Serviços do aplicativo e quantos acessos tiveram em 30 dias.
    // TODO (back-end): ainda não existe registro de uso no banco. Trocar por contagem real de acessos.
    private const SERVICOS = [
        'MapaSUS' => 1840,
        'Comunidade' => 1420,
        'Artigos' => 960,
        'Informativos sobre os serviços que o SUS oferece' => 610,
        'Diário' => 480,
    ];

    // ---------- RELATÓRIO GERAL (reúne as informações do dashboard) ----------

    public function geral()
    {
        $pendencias = [];
        $novos = [];
        $verificacao = [];
        $linha = [];
        $variacao = [];

        foreach (self::PERIODOS as $dias) {
            $inicio = $this->inicio($dias);

            $usuarias = Usuaria::where('dataCadastro', '>=', $inicio)->get();
            $profissionais = Profissional::where('dataCadastro', '>=', $inicio)->get();

            // O que chegou no período e ainda espera uma resposta do administrador
            $pendencias[$dias] = [
                ['Cadastros', Profissional::pendentes()->where('dataCadastro', '>=', $inicio)->count()],
                ['Denúncias', Denuncia::pendentes()->where('dataDenuncia', '>=', $inicio)->count()],
                ['Suporte', Chamado::abertos()->where('dataAbertura', '>=', $inicio)->count()],
            ];

            $novos[$dias] = [
                ['Usuárias', $usuarias->count()],
                ['Profissionais', $profissionais->count()],
            ];

            $verificacao[$dias] = $this->contar($profissionais, fn ($p) => $p->status_rotulo, ['Aprovado', 'Pendente', 'Reenvio solicitado', 'Reprovado']);

            // Crescimento da comunidade: total acumulado (como no gráfico do dashboard)
            $total = [
                Usuaria::where('dataCadastro', '<', $inicio)->count(),
                Profissional::where('dataCadastro', '<', $inicio)->count(),
            ];
            $serie = $this->serieNoTempo($dias, [$usuarias->pluck('dataCadastro'), $profissionais->pluck('dataCadastro')]);
            foreach ($serie as $i => $ponto) {
                $total[0] += $ponto[1];
                $total[1] += $ponto[2];
                $serie[$i] = [$ponto[0], $total[0], $total[1]];
            }
            $linha[$dias] = $serie;

            $anterior = Usuaria::whereBetween('dataCadastro', [$this->inicio($dias * 2), $inicio])->count()
                + Profissional::whereBetween('dataCadastro', [$this->inicio($dias * 2), $inicio])->count();
            $variacao[$dias] = $this->variacao($usuarias->count() + $profissionais->count(), $anterior);
        }

        return $this->pagina('Relatório geral', 'relatorio-geral', ['inbox', 'trending-up', 'user-plus'], [
            'Pendências para analisar', 'Maior pendência', 'Variação de cadastros',
        ], [
            ['t' => 'Pendências', 's' => 'Cadastros, denúncias e chamados aguardando resposta', 'd' => $pendencias],
            ['t' => 'Novos cadastros', 's' => 'Usuárias e profissionais no período', 'd' => $novos],
            ['t' => 'Verificação dos cadastros', 's' => 'Situação dos profissionais cadastrados', 'rosa' => true, 'd' => $verificacao],
            ['t' => 'Crescimento da comunidade', 's' => 'Total acumulado de usuárias e profissionais', 'tipo' => 'linha', 'cheio' => true, 'colunas' => ['Período', 'Usuárias', 'Profissionais'], 'd' => $linha],
        ], $variacao);
    }

    // ---------- RELATÓRIO DE USUÁRIAS ----------

    public function usuarias()
    {
        $faixas = [];
        $status = [];
        $regioes = [];
        $total = [];
        $variacao = [];
        $linha = [];
        $servicos = [];

        foreach (self::PERIODOS as $dias) {
            $inicio = $this->inicio($dias);

            $usuarias = Usuaria::where('dataCadastro', '>=', $inicio)->get();

            // Dados de exemplo: 30 dias x1, 90 dias x2,8, 1 ano x11
            $fator = $dias / 30;
            $servicos[$dias] = array_map(fn ($nome, $qtd) => [$nome, (int) round($qtd * $fator)], array_keys(self::SERVICOS), self::SERVICOS);

            $faixas[$dias] = $this->contar($usuarias->filter(fn ($u) => $u->idade !== null), fn ($u) => $this->faixaEtaria($u->idade), [
                'Até 17 anos', '18 a 25 anos', '26 a 40 anos', '41 a 60 anos', 'Mais de 60 anos',
            ]);

            $status[$dias] = $this->contar($usuarias, fn ($u) => $u->status_rotulo, ['Ativa', 'Suspensa', 'Excluída']);

            $regioes[$dias] = $this->contar($usuarias->filter(fn ($u) => $this->regiao($u->ufUsuario) !== null), fn ($u) => $this->regiao($u->ufUsuario), [
                'Sudeste', 'Nordeste', 'Sul', 'Centro-Oeste', 'Norte',
            ]);

            $linha[$dias] = $this->serieNoTempo($dias, [$usuarias->pluck('dataCadastro')]);

            $anterior = Usuaria::whereBetween('dataCadastro', [$this->inicio($dias * 2), $inicio])->count();
            $variacao[$dias] = $this->variacao($usuarias->count(), $anterior);
        }

        return $this->pagina('Relatório de usuárias', 'relatorio-usuarias', ['users', 'trending-up', 'user-plus'], [
            'Usuárias cadastradas', 'Faixa etária mais comum', 'Variação no período',
        ], [
            ['t' => 'Faixa etária', 's' => 'Idade das usuárias cadastradas', 'd' => $faixas],
            ['t' => 'Situação da conta', 's' => 'Ativas, suspensas e excluídas', 'd' => $status],
            ['t' => 'Região', 's' => 'Onde as usuárias estão', 'rosa' => true, 'd' => $regioes],
            ['t' => 'Serviços mais utilizados', 's' => 'Acessos a cada serviço do aplicativo', 'tipo' => 'ranking', 'cheio' => true, 'unidade' => ['acesso', 'acessos'], 'colunas' => ['Serviço', 'Acessos'], 'd' => $servicos],
            ['t' => 'Novos cadastros', 's' => 'Usuárias cadastradas ao longo do tempo', 'tipo' => 'linha', 'cheio' => true, 'colunas' => ['Período', 'Usuárias'], 'd' => $linha],
        ], $variacao);
    }

    // ---------- RELATÓRIO DE PROFISSIONAIS ----------

    public function profissionais()
    {
        $categorias = [];
        $verificacao = [];
        $conselhos = [];
        $linha = [];
        $variacao = [];

        foreach (self::PERIODOS as $dias) {
            $inicio = $this->inicio($dias);

            $profissionais = Profissional::where('dataCadastro', '>=', $inicio)->get();

            $categorias[$dias] = $this->maisFrequentes($profissionais, fn ($p) => $p->categoriaProfissional === 'Psicologo' ? 'Psicólogo' : (string) $p->categoriaProfissional);
            $verificacao[$dias] = $this->contar($profissionais, fn ($p) => $p->status_rotulo, ['Aprovado', 'Pendente', 'Reenvio solicitado', 'Reprovado']);
            $conselhos[$dias] = $this->maisFrequentes($profissionais, fn ($p) => $p->conselho);
            $linha[$dias] = $this->serieNoTempo($dias, [$profissionais->pluck('dataCadastro')]);

            $anterior = Profissional::whereBetween('dataCadastro', [$this->inicio($dias * 2), $inicio])->count();
            $variacao[$dias] = $this->variacao($profissionais->count(), $anterior);
        }

        return $this->pagina('Relatório de profissionais', 'relatorio-profissionais', ['stethoscope', 'trending-up', 'user-plus'], [
            'Profissionais cadastrados', 'Categoria mais comum', 'Variação no período',
        ], [
            ['t' => 'Categoria profissional', 's' => 'Áreas de atuação dos profissionais', 'd' => $categorias],
            ['t' => 'Verificação do cadastro', 's' => 'Situação da análise dos cadastros', 'd' => $verificacao],
            ['t' => 'Conselho de classe', 's' => 'Conselhos dos profissionais', 'rosa' => true, 'd' => $conselhos],
            ['t' => 'Novos cadastros', 's' => 'Profissionais cadastrados ao longo do tempo', 'tipo' => 'linha', 'cheio' => true, 'colunas' => ['Período', 'Profissionais'], 'd' => $linha],
        ], $variacao);
    }

    // ---------- RELATÓRIO DE ATENDIMENTO ----------

    public function atendimento()
    {
        $status = [];
        $assuntos = [];
        $linha = [];
        $resolucao = [];

        foreach (self::PERIODOS as $dias) {
            $chamados = Chamado::where('dataAbertura', '>=', $this->inicio($dias))->get();

            $status[$dias] = $this->contar($chamados, fn ($c) => $c->statusChamado, ['Aberto', 'Em atendimento', 'Resolvido']);
            $assuntos[$dias] = $this->maisFrequentes($chamados, fn ($c) => $c->assuntoChamado);
            $linha[$dias] = $this->serieNoTempo($dias, [$chamados->pluck('dataAbertura')]);

            $resolvidos = $chamados->where('statusChamado', 'Resolvido')->count();
            $resolucao[$dias] = $chamados->count() > 0
                ? number_format($resolvidos / $chamados->count() * 100, 0, ',', '.') . '% resolvidos'
                : '—';
        }

        return $this->pagina('Relatório de atendimento', 'relatorio-atendimento', ['headset', 'trending-up', 'check-circle-2'], [
            'Chamados abertos', 'Situação mais comum', 'Taxa de resolução',
        ], [
            ['t' => 'Situação dos chamados', 's' => 'Como estão os chamados do suporte', 'd' => $status],
            ['t' => 'Assuntos dos chamados', 's' => 'Assuntos mais comuns', 'rosa' => true, 'd' => $assuntos],
            ['t' => 'Chamados ao longo do tempo', 's' => 'Chamados abertos pelos profissionais', 'tipo' => 'linha', 'colunas' => ['Período', 'Chamados'], 'd' => $linha],
        ], $resolucao);
    }

    // ---------- RELATÓRIO DE DENÚNCIAS ----------

    public function denuncias()
    {
        $motivos = [];
        $status = [];
        $origem = [];
        $variacao = [];

        foreach (self::PERIODOS as $dias) {
            $inicio = $this->inicio($dias);

            $denuncias = Denuncia::where('dataDenuncia', '>=', $inicio)->get();

            $motivos[$dias] = $this->maisFrequentes($denuncias, fn ($d) => $d->motivoDenuncia);
            $status[$dias] = $this->contar($denuncias, fn ($d) => $d->statusDenuncia, ['Pendente', 'Em análise', 'Resolvida', 'Arquivada']);
            $origem[$dias] = $this->contar($denuncias, fn ($d) => $d->tipoAlvo, ['Fórum publicação', 'Fórum resposta', 'Perfil profissional']);

            $anterior = Denuncia::whereBetween('dataDenuncia', [$this->inicio($dias * 2), $inicio])->count();
            $variacao[$dias] = $this->variacao($denuncias->count(), $anterior);
        }

        return $this->pagina('Relatório de denúncias', 'relatorio-denuncias', ['flag', 'trending-up', 'target'], [
            'Total de denúncias', 'Motivo mais frequente', 'Variação no período',
        ], [
            ['t' => 'Denúncias por motivo', 's' => 'Motivos mais citados', 'rosa' => true, 'd' => $motivos],
            ['t' => 'Denúncias por status', 's' => 'Situação atual', 'd' => $status],
            ['t' => 'Denúncias por origem', 's' => 'Onde aconteceram', 'd' => $origem],
        ], $variacao);
    }

    // ---------- APOIO ----------

    // Monta a tela. O JavaScript (relatorio.js) lê tudo de window.RELATORIO.
    private function pagina(string $titulo, string $arquivo, array $icones, array $rotulos, array $graficos, array $extra)
    {
        $config = [
            'titulo' => $titulo,
            'arquivo' => $arquivo,
            'rotulos' => $rotulos,
            'graficos' => $graficos,
            'extra' => $extra,
        ];

        return view('relatorios.show', compact('titulo', 'icones', 'rotulos', 'config'));
    }

    // Data de início do período (os últimos N dias, contando hoje)
    private function inicio(int $dias): Carbon
    {
        return now()->subDays($dias)->startOfDay();
    }

    // Conta os itens por grupo e devolve [['Nome', 3], ['Outro', 1]].
    // Se "$ordem" vier, os grupos aparecem nessa ordem (mesmo com zero); senão, do maior para o menor.
    private function contar(Collection $itens, callable $grupo, array $ordem = []): array
    {
        $contagem = $itens->countBy($grupo)->all();

        if ($ordem) {
            return array_map(fn ($nome) => [$nome, $contagem[$nome] ?? 0], $ordem);
        }

        arsort($contagem);

        return array_map(fn ($nome, $qtd) => [(string) $nome, $qtd], array_keys($contagem), $contagem);
    }

    // Os 4 grupos que mais aparecem; o resto vira "Outros"
    private function maisFrequentes(Collection $itens, callable $grupo): array
    {
        $lista = $this->contar($itens, $grupo);

        if (count($lista) <= 5) {
            return $lista;
        }

        $outros = array_sum(array_column(array_slice($lista, 4), 1));

        return array_merge(array_slice($lista, 0, 4), [['Outros', $outros]]);
    }

    // Quantidade por período de tempo: por semana (30 e 90 dias) ou por mês (1 ano).
    // Recebe uma lista de datas para cada linha do gráfico e devolve [['rótulo', linha1, linha2...]].
    private function serieNoTempo(int $dias, array $datas): array
    {
        $hoje = now()->startOfDay();
        $rotulos = [];

        if ($dias > 90) {
            // 12 meses, do mais antigo ao mais novo
            for ($i = 11; $i >= 0; $i--) {
                $mes = now()->startOfMonth()->subMonths($i);
                $rotulos[$mes->format('Y-m')] = $mes->format('m/Y');
            }
            $chave = fn (Carbon $data) => $data->format('Y-m');
        } else {
            // Semanas terminando hoje (a chave é quantas semanas atrás)
            $semanas = (int) ceil($dias / 7);
            for ($i = $semanas - 1; $i >= 0; $i--) {
                $rotulos[$i] = $hoje->copy()->subDays($i * 7 + 6)->format('d/m');
            }
            $chave = fn (Carbon $data) => (int) floor($data->copy()->startOfDay()->diffInDays($hoje) / 7);
        }

        $linhas = [];
        foreach ($rotulos as $k => $rotulo) {
            $linha = [$rotulo];
            foreach ($datas as $lista) {
                $linha[] = $lista->filter(fn ($d) => $chave($d) === $k)->count();
            }
            $linhas[] = $linha;
        }

        return $linhas;
    }

    // "+8,2%" / "-3,0%" comparando com o período anterior de mesmo tamanho
    private function variacao(int $atual, int $anterior): string
    {
        if ($anterior === 0) {
            return '—';
        }

        $percentual = ($atual - $anterior) / $anterior * 100;

        return ($percentual >= 0 ? '+' : '-') . number_format(abs($percentual), 1, ',', '.') . '%';
    }

    private function faixaEtaria(int $idade): string
    {
        return match (true) {
            $idade <= 17 => 'Até 17 anos',
            $idade <= 25 => '18 a 25 anos',
            $idade <= 40 => '26 a 40 anos',
            $idade <= 60 => '41 a 60 anos',
            default => 'Mais de 60 anos',
        };
    }

    // Região da usuária (null se o estado não foi informado ou não existe)
    private function regiao(?string $uf): ?string
    {
        foreach (self::REGIOES as $regiao => $ufs) {
            if (in_array(strtoupper((string) $uf), $ufs, true)) {
                return $regiao;
            }
        }

        return null;
    }
}
