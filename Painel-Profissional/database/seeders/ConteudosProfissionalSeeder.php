<?php

namespace Database\Seeders;

use App\Models\Conteudo;
use App\Models\TipoCategoria;
use App\Models\TipoConteudo;
use App\Models\User;
use Database\Seeders\Concerns\UsaColunasExistentes;
use Illuminate\Database\Seeder;

// php artisan db:seed --class=ConteudosProfissionalSeeder
//
// Alimenta as telas: Painel (dashboard), Conteúdos, Histórico de publicações
// (lista, detalhe e editar), Feedback da moderação e Relatórios.
// Tudo para o profissional 1. Pode rodar várias vezes: cada item é
// identificado por profissional + título (não duplica).
class ConteudosProfissionalSeeder extends Seeder
{
    use UsaColunasExistentes;

    private const PROFISSIONAL = 1;

    public function run(): void
    {
        $this->call(ConteudoSeeder::class);

        if (!User::find(self::PROFISSIONAL)) {
            throw new \RuntimeException('Profissional ' . self::PROFISSIONAL . ' não existe. Rode antes o TbprofissionalsaudeTableSeeder.');
        }

        $tipo = fn (string $nome) => TipoConteudo::firstOrCreate(['descricaoTipoConteudo' => $nome])->codTipoConteudo;
        $cat = fn (string $nome) => TipoCategoria::firstOrCreate(['nomeTipoCategoria' => $nome])->codTipoCategoria;

        $fundos = ['vinho', 'rosa', 'lilas', 'pessego', 'azul', 'grafite'];

        // [título, formato, categoria, status, criado há (dias), revisado há, publicado há,
        //  views, curtidas, inscritas, motivo da recusa, público-alvo, resumo]
        $itens = [
            // ---------- PUBLICADOS (espalhados pelos últimos 6 meses) ----------
            ['Como funciona o ciclo menstrual', 'Artigo', 'Ciclo menstrual', 'publicado', 175, 172, 171, 3420, 612, 0, null, 'Adolescentes e jovens',
                'As fases do ciclo, o que é esperado em cada uma e quando um atraso ou uma variação merece atenção.'],
            ['Métodos contraceptivos: guia rápido', 'Vídeo', 'Contraceptivos', 'publicado', 150, 147, 146, 2860, 401, 0, null, 'Mulheres em planejamento familiar',
                'Um panorama dos métodos disponíveis, como cada um funciona e como escolher com acompanhamento.'],
            ['Pílula do dia seguinte: mitos e verdades', 'Artigo', 'Contraceptivos', 'publicado', 128, 125, 124, 2105, 330, 0, null, 'Todas as mulheres',
                'Quando usar, até quando funciona e o que não é verdade sobre a contracepção de emergência.'],
            ['Sinais de alerta na gravidez', 'Infográfico', 'Gravidez', 'publicado', 110, 108, 107, 1720, 258, 0, null, 'Gestantes',
                'Sintomas que pedem atendimento imediato durante a gestação e como agir.'],
            ['Pré-natal: exames de cada trimestre', 'Artigo', 'Pré-natal', 'publicado', 92, 90, 89, 1490, 219, 0, null, 'Gestantes',
                'O que costuma ser solicitado em cada fase do pré-natal e por quê.'],
            ['Campanha Outubro Rosa', 'Campanha', 'Prevenção de câncer', 'publicado', 62, 59, 58, 4180, 712, 256, null, 'Mulheres adultas',
                'Autoconhecimento, mamografia e quando procurar atendimento. Inscreva-se para receber lembretes.'],
            ['Autoexame das mamas passo a passo', 'Infográfico', 'Prevenção de câncer', 'publicado', 55, 53, 52, 2640, 433, 0, null, 'Mulheres adultas',
                'Como observar e palpar as mamas e quais mudanças devem ser levadas ao médico.'],
            ['Prevenção de ISTs: o que você precisa saber', 'Infográfico', 'ISTs', 'publicado', 41, 39, 38, 1980, 287, 0, null, 'Todas as mulheres',
                'Preservativo, testagem, PrEP e PEP: formas de prevenção e onde conseguir atendimento.'],
            ['Amamentação: primeiros dias', 'Artigo', 'Pós-parto', 'publicado', 29, 27, 26, 1210, 190, 0, null, 'Puérperas e mães de recém-nascidos',
                'Pega correta, dificuldades comuns e como buscar apoio nas primeiras semanas.'],
            ['Endometriose: quando investigar', 'Artigo', 'Endometriose', 'publicado', 20, 18, 17, 960, 142, 0, null, 'Mulheres adultas',
                'Cólica incapacitante, dor na relação e dificuldade para engravidar: sinais que merecem avaliação.'],
            ['Campanha Novembro Roxo', 'Campanha', 'Gravidez', 'publicado', 14, 12, 11, 1530, 231, 98, null, 'Gestantes',
                'Prematuridade: fatores de risco, pré-natal de qualidade e cuidados com o bebê prematuro.'],
            ['Menopausa sem tabu', 'Vídeo', 'Menopausa', 'publicado', 8, 6, 5, 540, 87, 0, null, 'Mulheres na menopausa',
                'Sintomas, tratamentos disponíveis e como conversar com a equipe de saúde.'],
            ['Saúde mental no pós-parto', 'Artigo', 'Saúde mental', 'publicado', 4, 3, 2, 188, 29, 0, null, 'Puérperas e mães de recém-nascidos',
                'Tristeza materna, depressão pós-parto e quando buscar ajuda profissional.'],

            // ---------- RECUSADOS ----------
            ['Como identificar sinais de ansiedade', 'Artigo', 'Saúde mental', 'recusado', 24, 21, null, 0, 0, 0,
                "O texto afirma que a ansiedade \"tem cura rápida\", o que não é recomendado.\nAjuste a linguagem, inclua a fonte dos dados citados e reforce a orientação de procurar ajuda profissional.",
                'Todas as mulheres', 'Sinais de ansiedade no dia a dia e estratégias de cuidado.'],
            ['Mitos sobre o uso da pílula anticoncepcional', 'Vídeo', 'Contraceptivos', 'recusado', 70, 66, null, 0, 0, 0,
                'O vídeo cita marcas comerciais. Remova as menções e envie novamente.',
                'Adolescentes e jovens', 'O que é mito e o que é verdade sobre a pílula.'],
            ['Campanha de prevenção às ISTs', 'Campanha', 'ISTs', 'recusado', 33, 30, null, 0, 0, 0,
                'O texto cita dados sem fonte. Inclua as referências e envie novamente para revisão.',
                'Todas as mulheres', 'Campanha de testagem e prevenção de infecções sexualmente transmissíveis.'],
            ['Dieta e fertilidade: o que a ciência diz', 'Artigo', 'Ovário Policístico', 'recusado', 100, 96, null, 0, 0, 0,
                null, // sem motivo: testa "A moderação não informou o motivo."
                'Mulheres que desejam engravidar', 'Alimentação, peso e fertilidade em mulheres com SOP.'],

            // ---------- EM REVISÃO ----------
            ['Alimentação saudável na gravidez', 'Artigo', 'Gravidez', 'em_revisao', 3, null, null, 0, 0, 0, null, 'Gestantes',
                'O que priorizar no prato, alimentos a evitar e como lidar com enjoos.'],
            ['Direitos da mulher no pré-natal', 'Artigo', 'Direitos', 'em_revisao', 1, null, null, 0, 0, 0, null, 'Gestantes',
                'Acompanhante, consultas, licença e outros direitos garantidos por lei.'],
            ['Campanha Dezembro Vermelho', 'Campanha', 'ISTs', 'em_revisao', 2, null, null, 0, 0, 0, null, 'Todas as mulheres',
                'HIV/Aids e outras ISTs: prevenção, testagem e tratamento.'],

            // ---------- RASCUNHOS ----------
            ['Direitos da gestante no trabalho', 'Artigo', 'Direitos', 'rascunho', 6, null, null, 0, 0, 0, null, 'Gestantes',
                'Estabilidade, licença-maternidade e adaptações no ambiente de trabalho.'],
            ['Exercícios para o pós-parto', 'Vídeo', 'Pós-parto', 'rascunho', 9, null, null, 0, 0, 0, null, 'Puérperas e mães de recém-nascidos',
                'Quando voltar a se exercitar e quais atividades são indicadas.'],
            ['Ovário policístico: sintomas e tratamento', 'Artigo', 'Ovário Policístico', 'rascunho', 12, null, null, 0, 0, 0, null, 'Mulheres adultas',
                'Ciclo irregular, acne e excesso de pelos: como é feito o diagnóstico.'],
        ];

        // Este item publicado aparece como "Arquivado" no histórico
        $arquivados = ['Pílula do dia seguinte: mitos e verdades' => 5];

        $data = fn (?int $dias) => $dias === null ? null : now()->subDays($dias);

        foreach ($itens as $k => [$titulo, $formato, $categoria, $status, $criadoHa, $revisadoHa, $publicadoHa, $views, $curtidas, $inscritas, $motivo, $publico, $resumo]) {
            $corpo = $resumo . "\n\n"
                . "Este é um conteúdo de exemplo gerado para testar o painel. Ele traz orientações práticas sobre o tema, "
                . "em linguagem simples, e indica onde buscar atendimento quando necessário.\n\n"
                . "Converse sempre com um profissional de saúde para orientações individualizadas.";

            $c = Conteudo::firstOrNew([
                'codProfissionalSaude' => self::PROFISSIONAL,
                'tituloConteudo' => $titulo,
            ]);

            $this->gravar($c, [
                'codProfissionalSaude' => self::PROFISSIONAL,
                'tituloConteudo' => $titulo,
                'corpoConteudo' => $corpo,
                'tempoLeituraMinutos' => method_exists(Conteudo::class, 'calcularTempoLeitura') ? Conteudo::calcularTempoLeitura($corpo) : 3,
                'codTipoCategoria' => $cat($categoria),
                'codTipoConteudo' => $tipo($formato),
                'statusConteudo' => $status,
                'motivoRecusaConteudo' => $motivo,
                'dataRevisaoConteudo' => $data($revisadoHa),
                'dataPublicacao' => $data($publicadoHa),
                'visualizacoesConteudo' => $views,
                'curtidasConteudo' => $curtidas,
                'inscritasConteudo' => $inscritas,
                'arquivadoEm' => isset($arquivados[$titulo]) ? now()->subDays($arquivados[$titulo]) : null,

                // campos do assistente de criação (Conteúdos)
                'objetivoConteudo' => $resumo,
                'publicoAlvoConteudo' => $publico,
                'tagsConteudo' => mb_strtolower($categoria) . ', saúde da mulher',
                'mensagemPrincipalConteudo' => $titulo,
                'chamadaAcaoConteudo' => $formato === 'Campanha' ? 'Inscreva-se na campanha' : 'Converse com um profissional de saúde',
                'fontesConteudo' => 'Ministério da Saúde; Febrasgo',
                'fundoConteudo' => $fundos[$k % count($fundos)],

                'dataCriacao' => $data($criadoHa),
                'dataAtualizacao' => $data($revisadoHa ?? $criadoHa),
                'created_at' => $data($criadoHa),
                'updated_at' => $data($revisadoHa ?? $criadoHa),
            ]);
        }
    }
}
