<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * Seeder da Comunidade Vênus.
 *
 * Cria autoras fictícias, publicações, comentários, apoios e denúncias.
 * Pode ser executado várias vezes sem duplicar os registros.
 *
 * Uso:
 * php artisan db:seed --class=ComunidadeSeeder
 */
class ComunidadeSeeder extends Seeder
{
    /** Tabela de categorias referenciada pela FK de tbforumpublicacao.codTipoCategoria. */
    private const TABELA_CATEGORIA = 'codtipocategoria';

    /** Categorias oficiais de conteúdo. */
    private const CATEGORIAS = [
        'Câncer de mama',
        'Câncer do colo do útero',
        'ISTs e prevenção',
        'Vacinação e HPV',
        'Saúde sexual e reprodutiva',
        'Planejamento familiar e contracepção',
        'Gravidez e pré-natal',
        'Pós-parto e amamentação',
        'Menopausa',
        'Endometriose e SOP',
        'Saúde íntima e ginecológica',
        'Saúde mental',
        'Nutrição e bem-estar',
        'Violência contra a mulher',
    ];

    public function run(): void
    {
        // Garante as categorias na tabela que a chave estrangeira do fórum exige.
        // Não depende de outro seeder: se já existirem, nada é duplicado.
        foreach (self::CATEGORIAS as $nomeCategoria) {
            $this->categoriaId($nomeCategoria);
        }

        $agora = now('UTC');

        // 10 autoras fictícias.
        $dadosAutoras = [
            ['luana', 'Luana Prado', '90000000001'],
            ['marina', 'Marina Costa', '90000000002'],
            ['bia', 'Bia Nascimento', '90000000003'],
            ['helena', 'Helena Duarte', '90000000004'],
            ['rafaela', 'Rafaela Matos', '90000000005'],
            ['camila', 'Camila Ferreira', '90000000006'],
            ['isabela', 'Isabela Martins', '90000000007'],
            ['clara', 'Clara Oliveira', '90000000008'],
            ['sofia', 'Sofia Almeida', '90000000009'],
            ['julia', 'Julia Ribeiro', '90000000010'],
        ];

        $autoras = [];

        foreach ($dadosAutoras as [$chave, $nome, $cpf]) {
            $autoras[$chave] = $this->autora(
                "{$chave}@seed.venus.invalid",
                $nome,
                $cpf
            );
        }

        /*
         * Estrutura:
         * autora, categoria, anônima, título, texto,
         * horas atrás, apoiadoras, comentários.
         */

        $publicacoes = [

            // 1
            [
                'luana', 'Saúde mental', false,
                'Como vocês lidam com a ansiedade antes de consultas?',
                'Toda vez que tenho uma consulta ginecológica fico muito ansiosa. Gostaria de saber como vocês lidam com esse sentimento e o que ajuda a passar por esse momento com mais tranquilidade.',
                3,
                ['marina', 'bia', 'helena', 'camila'],
                [
                    ['marina', 'Eu costumo anotar todas as minhas dúvidas antes da consulta. Assim não esqueço de perguntar nada. 💛'],
                    ['helena', 'Ir acompanhada de alguém de confiança também pode trazer mais segurança.'],
                    ['bia', 'O importante é lembrar que você tem direito de perguntar e ser ouvida!'],
                ],
            ],

            // 2
            [
                'marina', 'Câncer de mama', false,
                'Um lembrete importante sobre a saúde das mamas',
                'Precisamos falar cada vez mais sobre a saúde das mamas. Conhecer o próprio corpo e procurar atendimento quando perceber alguma mudança são atitudes importantes de cuidado.',
                5,
                ['luana', 'rafaela', 'helena', 'bia', 'sofia'],
                [
                    ['rafaela', 'Obrigada por compartilhar esse lembrete! Informação também é prevenção.'],
                    ['luana', 'É muito importante incentivar essas conversas dentro da família.'],
                    ['sofia', 'Precisamos falar sobre isso durante todo o ano, não somente em outubro.'],
                ],
            ],

            // 3
            [
                'bia', 'Endometriose e SOP', true,
                'Gostaria de conversar sobre cólicas intensas',
                'Desde muito nova tenho cólicas fortes e muitas vezes sinto que as pessoas não entendem o quanto isso pode atrapalhar a rotina. Gostaria de ouvir experiências de outras mulheres.',
                7,
                ['marina', 'luana', 'camila'],
                [
                    ['marina', 'Você merece ser ouvida e acolhida. Não tenha vergonha de procurar avaliação profissional.'],
                    ['helena', 'Também acho importante não normalizar dores que atrapalham a rotina.'],
                    ['camila', 'Uma conversa com uma profissional pode ajudar a entender melhor o que está acontecendo.'],
                ],
            ],

            // 4
            [
                'helena', 'Gravidez e pré-natal', false,
                'Minha primeira consulta de pré-natal',
                'Vou iniciar meu acompanhamento pré-natal e estou um pouco nervosa. É uma experiência nova para mim e gostaria de saber como foi esse primeiro contato de vocês com a equipe de saúde.',
                9,
                ['luana', 'marina', 'rafaela', 'julia'],
                [
                    ['luana', 'Levei meus documentos e anotei todas as perguntas que queria fazer.'],
                    ['rafaela', 'A equipe da unidade de saúde pode orientar sobre cada etapa.'],
                    ['julia', 'Espero que sua experiência seja muito acolhedora! 💗'],
                ],
            ],

            // 5
            [
                'rafaela', 'Vacinação e HPV', false,
                'Vamos conversar sobre a vacinação contra o HPV?',
                'Tenho visto várias campanhas sobre a vacinação contra o HPV e acredito que precisamos compartilhar mais informações sobre a importância de manter a vacinação em dia.',
                12,
                ['bia', 'helena', 'marina', 'isabela'],
                [
                    ['bia', 'Informação importante! Vale consultar a unidade de saúde sobre o calendário de vacinação.'],
                    ['isabela', 'A prevenção começa também pelo acesso à informação.'],
                    ['marina', 'Compartilhei com minha família!'],
                ],
            ],

            // 6
            [
                'camila', 'Saúde sexual e reprodutiva', true,
                'Tenho vergonha de conversar sobre saúde sexual',
                'Às vezes tenho dúvidas sobre prevenção, mas sinto vergonha de perguntar. Acho que precisamos criar espaços onde todas possam conversar sem medo de julgamentos.',
                15,
                ['luana', 'bia', 'helena', 'rafaela', 'clara'],
                [
                    ['luana', 'Você merece receber informações sem julgamentos.'],
                    ['rafaela', 'Os profissionais de saúde estão preparados para acolher essas dúvidas.'],
                    ['clara', 'Precisamos normalizar essas conversas! 💛'],
                ],
            ],

            // 7
            [
                'isabela', 'Menopausa', false,
                'Como apoiar uma mulher durante a menopausa?',
                'Minha mãe está passando por mudanças relacionadas à menopausa e quero aprender como posso apoiá-la melhor. Acredito que informação e acolhimento fazem muita diferença.',
                18,
                ['helena', 'marina', 'sofia'],
                [
                    ['helena', 'Escutar sem diminuir o que ela sente já é uma forma importante de apoio.'],
                    ['marina', 'Acompanhar as consultas, quando ela desejar, também pode ajudar.'],
                ],
            ],

            // 8
            [
                'clara', 'Planejamento familiar e contracepção', false,
                'Quero conhecer melhor os métodos contraceptivos',
                'Estou procurando informações sobre os métodos contraceptivos disponíveis pelo SUS. Gostaria de saber como funciona o atendimento e onde posso receber orientação.',
                20,
                ['bia', 'luana', 'rafaela', 'julia'],
                [
                    ['bia', 'Procure a UBS do seu bairro. A equipe pode explicar as opções disponíveis.'],
                    ['luana', 'É importante conversar com um profissional para entender qual opção atende às suas necessidades.'],
                    ['julia', 'Também tenho procurado informações sobre isso!'],
                ],
            ],

            // 9
            [
                'helena', 'Pós-parto e amamentação', true,
                'O acolhimento durante o pós-parto',
                'O pós-parto é um período de muitas mudanças. Às vezes parece que todo mundo pergunta sobre o bebê, mas poucas pessoas perguntam como a mãe está se sentindo.',
                23,
                ['luana', 'marina', 'bia', 'rafaela', 'sofia'],
                [
                    ['luana', 'A mãe também precisa de cuidado, atenção e acolhimento.'],
                    ['rafaela', 'É muito importante ter uma rede de apoio nesse período.'],
                    ['marina', 'Que essa conversa ajude mais pessoas a perceberem isso! 🤍'],
                ],
            ],

            // 10
            [
                'rafaela', 'Câncer do colo do útero', false,
                'A importância de manter o preventivo em dia',
                'Hoje quero incentivar outras mulheres a conversarem com a equipe de saúde sobre o exame preventivo. Ter acesso à informação é essencial para cuidar da nossa saúde.',
                26,
                ['bia', 'helena', 'luana', 'camila'],
                [
                    ['bia', 'Obrigada pelo incentivo! Vou procurar informações na minha UBS.'],
                    ['helena', 'Precisamos falar mais sobre a prevenção.'],
                ],
            ],

            // 11
            [
                'julia', 'Saúde mental', false,
                'Precisamos falar mais sobre autocuidado',
                'Na correria do dia a dia, muitas vezes deixamos nossas necessidades para depois. Tenho tentado reservar um tempo para descansar e cuidar de mim.',
                30,
                ['marina', 'clara', 'isabela'],
                [
                    ['marina', 'Autocuidado também é respeitar os próprios limites.'],
                    ['clara', 'Às vezes descansar é exatamente o que precisamos.'],
                    ['isabela', 'Adorei essa reflexão!'],
                ],
            ],

            // 12
            [
                'sofia', 'Saúde sexual e reprodutiva', true,
                'Onde conseguir informações confiáveis sobre ISTs?',
                'Tenho percebido que muitas pessoas ainda possuem dúvidas sobre infecções sexualmente transmissíveis. Gostaria de saber quais serviços públicos oferecem informações e atendimento.',
                34,
                ['camila', 'rafaela', 'bia', 'luana'],
                [
                    ['camila', 'As UBS podem orientar sobre prevenção, testes e atendimento.'],
                    ['rafaela', 'Também existem serviços de testagem oferecidos pelo SUS.'],
                    ['bia', 'Compartilhar informação confiável faz toda a diferença!'],
                ],
            ],

            // 13
            [
                'marina', 'Câncer de mama', false,
                'Informação sobre mamografia',
                'Gostaria de incentivar outras mulheres a procurarem informações sobre os exames de rastreamento e os serviços disponíveis na rede pública de saúde.',
                38,
                ['helena', 'sofia', 'julia'],
                [
                    ['helena', 'A UBS pode orientar sobre a necessidade e o encaminhamento para o exame.'],
                    ['julia', 'É muito bom ter um espaço para compartilhar essas informações.'],
                ],
            ],

            // 14
            [
                'camila', 'Gravidez e pré-natal', true,
                'A importância de ter uma rede de apoio',
                'Durante a gravidez, percebi como é importante ter pessoas que escutem, apoiem e respeitem nossas decisões. Nem sempre é um período simples, e acolhimento faz diferença.',
                42,
                ['luana', 'marina', 'isabela', 'clara'],
                [
                    ['luana', 'Uma rede de apoio respeitosa é muito importante.'],
                    ['isabela', 'Ninguém deveria passar por esse período sem acolhimento.'],
                    ['clara', 'Que mensagem necessária! 💗'],
                ],
            ],

            // 15
            [
                'bia', 'Planejamento familiar e contracepção', false,
                'Dúvidas sobre atendimento de planejamento familiar',
                'Gostaria de entender melhor como funciona o atendimento de planejamento familiar nas unidades públicas. É importante que todas tenham acesso a informações sobre suas possibilidades.',
                46,
                ['rafaela', 'marina', 'sofia'],
                [
                    ['rafaela', 'Na UBS você pode solicitar orientações sobre os métodos disponíveis.'],
                    ['marina', 'O atendimento deve considerar as dúvidas e necessidades de cada pessoa.'],
                ],
            ],

            // 16
            [
                'isabela', 'Endometriose e SOP', false,
                'A importância de ouvir as queixas das mulheres',
                'Acredito que precisamos falar mais sobre a importância de levar a sério as queixas de saúde das mulheres. Ninguém deveria se sentir constrangida por procurar atendimento.',
                50,
                ['bia', 'helena', 'luana', 'julia'],
                [
                    ['bia', 'Ser ouvida é fundamental em qualquer atendimento.'],
                    ['helena', 'Precisamos combater a ideia de que sentir dor é sempre normal.'],
                    ['julia', 'Concordo muito com essa reflexão!'],
                ],
            ],

            // 17
            [
                'clara', 'Vacinação e HPV', false,
                'Informação também é uma forma de prevenção',
                'Quero incentivar as famílias a conversarem sobre vacinação. Muitas dúvidas podem ser esclarecidas diretamente nas unidades de saúde.',
                55,
                ['sofia', 'rafaela', 'marina'],
                [
                    ['sofia', 'As campanhas de vacinação precisam alcançar cada vez mais pessoas.'],
                    ['rafaela', 'Compartilhar informações corretas é muito importante.'],
                ],
            ],

            // 18
            [
                'luana', 'Menopausa', true,
                'Mudanças na menopausa e acolhimento',
                'Tenho acompanhado mulheres da minha família passando pela menopausa e percebo que ainda existem muitos tabus. Precisamos falar sobre essa fase com naturalidade e respeito.',
                60,
                ['helena', 'isabela', 'camila'],
                [
                    ['helena', 'É uma fase da vida que merece atenção e acolhimento.'],
                    ['isabela', 'Conversar sobre o assunto ajuda a diminuir os tabus.'],
                    ['camila', 'Informação de qualidade é sempre bem-vinda!'],
                ],
            ],

            // 19
            [
                'rafaela', 'Câncer do colo do útero', false,
                'Vamos incentivar a prevenção?',
                'Acredito que muitas mulheres deixam de procurar informações por falta de tempo ou por não saberem onde encontrar atendimento. Vamos compartilhar os serviços disponíveis!',
                65,
                ['bia', 'julia', 'marina', 'clara'],
                [
                    ['bia', 'A UBS pode orientar sobre o exame preventivo e os encaminhamentos.'],
                    ['julia', 'Precisamos divulgar mais os serviços gratuitos.'],
                    ['marina', 'Essa comunidade é muito importante para isso!'],
                ],
            ],

            // 20
            [
                'sofia', 'Saúde mental', false,
                'Como vocês encontram equilíbrio na rotina?',
                'Entre estudos, trabalho e responsabilidades, às vezes parece difícil encontrar tempo para nós mesmas. Gostaria de saber como vocês organizam a rotina sem esquecer do próprio bem-estar.',
                70,
                ['luana', 'clara', 'helena', 'bia'],
                [
                    ['luana', 'Tenho tentado organizar minhas tarefas e respeitar meus momentos de descanso.'],
                    ['clara', 'Pequenas pausas durante o dia já ajudam bastante na minha rotina.'],
                ],
            ],

            // 21
            [
                'marina', 'Saúde sexual e reprodutiva', true,
                'Testagem gratuita: onde encontrar?',
                'Gostaria de divulgar a importância de conhecer os serviços gratuitos de testagem oferecidos pelo SUS. Muitas pessoas não sabem que podem procurar atendimento nas unidades de saúde.',
                76,
                ['rafaela', 'camila', 'julia'],
                [
                    ['rafaela', 'As UBS podem informar sobre a disponibilidade dos testes rápidos.'],
                    ['camila', 'Também é possível buscar informações nos serviços especializados.'],
                    ['julia', 'Compartilhem essa informação com quem precisa!'],
                ],
            ],

            // 22
            [
                'helena', 'Pós-parto e amamentação', false,
                'A mãe também precisa de atenção',
                'Durante o pós-parto, toda a atenção costuma ficar voltada para o bebê. Mas a mulher também precisa de acompanhamento, descanso e apoio.',
                82,
                ['luana', 'sofia', 'bia', 'isabela'],
                [
                    ['luana', 'É importante que a família também cuide de quem está cuidando.'],
                    ['sofia', 'A saúde da mãe não pode ser esquecida.'],
                    ['bia', 'Uma reflexão muito necessária!'],
                ],
            ],

            // 23
            [
                'julia', 'Gravidez e pré-natal', false,
                'Acompanhamento pré-natal pelo SUS',
                'Muitas mulheres ainda têm dúvidas sobre como começar o pré-natal na rede pública. Acho importante divulgar que as unidades de saúde podem orientar sobre o acompanhamento.',
                88,
                ['marina', 'camila', 'rafaela'],
                [
                    ['marina', 'A UBS é uma boa porta de entrada para iniciar o acompanhamento.'],
                    ['camila', 'Informação acessível pode fazer muita diferença.'],
                ],
            ],

            // 24
            [
                'bia', 'Endometriose e SOP', true,
                'Compartilhando experiências sobre SOP',
                'Tenho interesse em conhecer mais sobre a síndrome dos ovários policísticos e gostaria de conversar com outras mulheres que também procuram informações sobre o assunto.',
                94,
                ['isabela', 'clara', 'helena'],
                [
                    ['isabela', 'É importante buscar informações com profissionais qualificados.'],
                    ['clara', 'Também gostaria de aprender mais sobre esse tema.'],
                ],
            ],

            // 25
            [
                'camila', 'Planejamento familiar e contracepção', false,
                'O direito de escolher e receber orientação',
                'Acredito que toda mulher deve ter acesso a informações claras sobre planejamento familiar e métodos contraceptivos. Poder conversar sem julgamentos é essencial.',
                100,
                ['marina', 'luana', 'sofia', 'rafaela'],
                [
                    ['marina', 'O atendimento precisa respeitar as escolhas individuais.'],
                    ['luana', 'Todas merecem ter acesso a informações de qualidade.'],
                    ['sofia', 'Concordo! Informação e autonomia caminham juntas.'],
                ],
            ],

            // 26
            [
                'isabela', 'Câncer de mama', false,
                'Outubro Rosa: a conscientização continua',
                'A campanha do Outubro Rosa é muito importante, mas o cuidado com a saúde das mamas deve ser lembrado durante todo o ano. Vamos continuar compartilhando informações!',
                108,
                ['bia', 'julia', 'helena', 'clara'],
                [
                    ['bia', 'A conscientização não pode ficar restrita a um mês.'],
                    ['julia', 'Precisamos falar sobre acesso aos exames também.'],
                    ['helena', 'Excelente lembrete! 💗'],
                ],
            ],

            // 27
            [
                'clara', 'Vacinação e HPV', true,
                'Como conversar com a família sobre vacinação?',
                'Quero incentivar uma conversa sobre a importância da vacinação contra o HPV. Ainda existem muitas dúvidas e informações incorretas circulando.',
                116,
                ['rafaela', 'camila', 'luana'],
                [
                    ['rafaela', 'Consultar os materiais oficiais do Ministério da Saúde é um bom começo.'],
                    ['camila', 'A equipe da UBS também pode esclarecer dúvidas.'],
                ],
            ],

            // 28
            [
                'sofia', 'Saúde mental', false,
                'A importância de pedir ajuda',
                'Precisamos construir uma comunidade onde ninguém tenha medo de falar sobre suas dificuldades. Pedir acolhimento e procurar apoio profissional também são formas de cuidado.',
                124,
                ['marina', 'bia', 'helena', 'julia'],
                [
                    ['marina', 'Ninguém precisa enfrentar tudo sozinho.'],
                    ['bia', 'Um espaço acolhedor faz toda a diferença.'],
                    ['helena', 'Que possamos sempre respeitar e ouvir umas às outras.'],
                ],
            ],

            // 29
            [
                'rafaela', 'Saúde sexual e reprodutiva', false,
                'Precisamos falar sobre prevenção sem tabus',
                'Ainda existe muita vergonha quando o assunto é saúde sexual. Acredito que conversar abertamente e compartilhar informações confiáveis ajuda a combater preconceitos.',
                132,
                ['camila', 'isabela', 'luana', 'sofia'],
                [
                    ['camila', 'A informação precisa chegar a todas as pessoas.'],
                    ['isabela', 'Prevenção também significa ter acesso a atendimento.'],
                    ['luana', 'Adorei o tema da publicação!'],
                ],
            ],

            // 30
            [
                'julia', 'Câncer do colo do útero', true,
                'Compartilhar informação pode transformar vidas',
                'Quero finalizar minha participação com um lembrete: não devemos ter vergonha de procurar informações sobre nossa saúde. Os serviços públicos existem e precisamos conhecer nossos direitos.',
                140,
                ['marina', 'helena', 'bia', 'clara', 'rafaela'],
                [
                    ['marina', 'Conhecer nossos direitos é muito importante.'],
                    ['helena', 'A informação precisa ser acessível para todas.'],
                    ['bia', 'Que essa comunidade continue crescendo! 💛'],
                ],
            ],
        ];

        $idsPublicacoes = [];

        foreach ($publicacoes as $i => $dados) {
            [
                $autora,
                $categoria,
                $anonima,
                $titulo,
                $texto,
                $horas,
                $apoiadoras,
                $comentarios
            ] = $dados;

            $dataPublicacao = $agora->copy()->subHours($horas);

            $publicacaoId = $this->publicacao(
                $autoras[$autora],
                $categoria,
                $anonima,
                $titulo,
                $texto,
                $dataPublicacao
            );

            $idsPublicacoes[$i] = $publicacaoId;

            // Apoios.
            foreach ($apoiadoras as $apoiadora) {
                $this->inserirSeAusente(
                    'tbforumreacao',
                    [
                        'codForumPublicacao' => $publicacaoId,
                        'codUsuario' => $autoras[$apoiadora],
                    ],
                    [
                        'tipoReacao' => 'apoio',
                    ]
                );
            }

            // Comentários.
            foreach ($comentarios as $j => $comentario) {
                [$quem, $textoComentario] = $comentario;

                $this->comentario(
                    $publicacaoId,
                    $autoras[$quem],
                    $textoComentario,
                    $dataPublicacao->copy()->addMinutes(20 * ($j + 1))
                );
            }
        }

        // Denúncias para testar o painel administrativo.
        $this->denuncia(
            'forum_publicacao',
            $idsPublicacoes[5],
            $autoras['rafaela'],
            'conteudo_inadequado',
            'Denúncia fictícia para teste do painel administrativo.'
        );

        $this->denuncia(
            'forum_publicacao',
            $idsPublicacoes[20],
            $autoras['clara'],
            'outro',
            'Registro fictício para testar a análise de denúncias.'
        );

        $comentarioDenunciado = DB::table('tbforumresposta')
            ->where('codForumPublicacao', $idsPublicacoes[2])
            ->orderBy('codForumResposta')
            ->value('codForumResposta');

        if ($comentarioDenunciado) {
            $this->denuncia(
                'forum_resposta',
                (int) $comentarioDenunciado,
                $autoras['luana'],
                'desinformacao',
                'Denúncia fictícia de comentário para teste.'
            );
        }

        $this->command?->info(
            'Comunidade Vênus populada: 30 publicações, 10 autoras e interações de exemplo.'
        );
    }

    /**
     * Cria ou recupera uma autora fictícia.
     */
    private function autora(string $email, string $nome, string $cpf): int
    {
        $existente = DB::table('tbusuario')
            ->where('emailUsuario', $email)
            ->value('codUsuario');

        if ($existente) {
            return (int) $existente;
        }

        return (int) DB::table('tbusuario')->insertGetId([
            'nomeUsuario' => $nome,
            'apelidoUsuario' => explode(' ', $nome)[0],
            'emailUsuario' => $email,
            'cpfUsuario' => $cpf,
            'senhaUsuario' => Hash::make(Str::random(32)),
            'dataNascimentoUsuario' => '1998-05-10',
            'statusUsuario' => 'ativa',
            'temaUsuario' => 'sistema',
            'termosAceitosEmUsuario' => now('UTC'),
        ], 'codUsuario');
    }

    /**
     * Cria ou recupera uma publicação.
     */
    private function publicacao(
        int $autora,
        string $categoria,
        bool $anonima,
        string $titulo,
        string $texto,
        $data
    ): int {
        $existente = DB::table('tbforumpublicacao')
            ->where('codUsuario', $autora)
            ->where('tituloPublicacao', $titulo)
            ->value('codForumPublicacao');

        if ($existente) {
            return (int) $existente;
        }

        $codCategoria = $this->categoriaId($categoria);

        return (int) DB::table('tbforumpublicacao')->insertGetId([
            'codUsuario' => $autora,
            'codTipoCategoria' => $codCategoria,
            'tituloPublicacao' => $titulo,
            'textoPublicacao' => $texto,
            'publicadoAnonimo' => $anonima,
            'aliasAnonimo' => $anonima
                ? 'Anônima ' . strtoupper(substr(md5($titulo), 0, 8))
                : null,
            'statusPublicacao' => 'publicado',
            'dataPublicacao' => $data,
        ], 'codForumPublicacao');
    }

    /**
     * Devolve o código da categoria na tabela exigida pela FK do fórum (cria se não existir).
     */
    private function categoriaId(string $nome): int
    {
        $cod = DB::table(self::TABELA_CATEGORIA)
            ->where('nomeTipoCategoria', $nome)
            ->value('codTipoCategoria');

        if (!$cod) {
            $cod = DB::table(self::TABELA_CATEGORIA)
                ->insertGetId(['nomeTipoCategoria' => $nome], 'codTipoCategoria');
        }

        return (int) $cod;
    }

    /**
     * Cria comentário sem duplicar.
     */
    private function comentario(
        int $publicacao,
        int $autora,
        string $texto,
        $data
    ): void {
        $this->inserirSeAusente(
            'tbforumresposta',
            [
                'codForumPublicacao' => $publicacao,
                'codUsuario' => $autora,
                'textoResposta' => $texto,
            ],
            [
                'autorTipo' => 'usuaria',
                'anonima' => false,
                'statusResposta' => 'publicado',
                'dataResposta' => $data,
            ]
        );
    }

    /**
     * Cria denúncia sem duplicar.
     */
    private function denuncia(
        string $tipoAlvo,
        int $alvo,
        int $denunciante,
        string $motivo,
        string $comentario
    ): void {
        $this->inserirSeAusente(
            'tbdenuncia',
            [
                'tipoAlvo' => $tipoAlvo,
                'codAlvo' => (string) $alvo,
                'codUsuarioDenunciante' => $denunciante,
                'motivoDenuncia' => $motivo,
            ],
            [
                'comentarioDenuncia' => $comentario,
                'gravidade' => 'Média',
                'statusDenuncia' => 'Pendente',
                'dataDenuncia' => now('UTC'),
            ]
        );
    }

    /**
     * Insere apenas quando o registro ainda não existe.
     */
    private function inserirSeAusente(
        string $tabela,
        array $busca,
        array $dados
    ): void {
        if (!DB::table($tabela)->where($busca)->exists()) {
            DB::table($tabela)->insert($busca + $dados);
        }
    }
}