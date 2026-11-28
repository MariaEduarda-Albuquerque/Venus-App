<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * Artigos de informação em saúde publicados pelo administrador (codAdmin), já visíveis no app.
 * Textos educativos e gerais, sem orientação clínica individual.
 * Pode rodar mais de uma vez: nada é duplicado nem sobrescrito.
 *
 * Uso:  php artisan db:seed --class=ConteudoAdminSeeder
 */
class ConteudoAdminSeeder extends Seeder
{
    private const AVISO = "\n\nEste texto é informativo e não substitui a avaliação de uma profissional de saúde. Em caso de dúvida ou sintoma, procure uma unidade de saúde.";

    public function run(): void
    {
        $agora = now('UTC');

        // Usa o primeiro administrador já cadastrado; só cria um se não existir nenhum.
        $admin = DB::table('tbadmin')->orderBy('codAdmin')->value('codAdmin')
            ?: DB::table('tbadmin')->insertGetId([
                'nomeAdmin' => 'Equipe Vênus',
                'emailAdmin' => 'equipe@seed.venus.invalid',
                'senhaAdmin' => Hash::make(Str::random(32)),
            ], 'codAdmin');

        $tipo = DB::table('tbtipoconteudo')->whereRaw('LOWER(descricaoTipoConteudo) = ?', ['artigo'])->value('codTipoConteudo')
            ?? DB::table('tbtipoconteudo')->insertGetId(['descricaoTipoConteudo' => 'Artigo'], 'codTipoConteudo');

        // [categoria, título, objetivo, parágrafos, tags, público, chamada, minutos, dias atrás]
        $artigos = [
            ['Câncer de mama', 'Conhecendo o seu corpo: sinais para ficar atenta',
                'Entender por que perceber mudanças no próprio corpo ajuda no cuidado com as mamas.',
                ['Conhecer o seu corpo faz parte do cuidado com a saúde. Perceber como suas mamas costumam ser ajuda a notar quando algo muda.',
                 'Procure uma unidade de saúde se notar um caroço, mudança na pele, saída de secreção pelo mamilo ou qualquer alteração que seja nova para você. Ter uma alteração não significa que seja algo grave, mas só uma profissional pode avaliar.',
                 'O acompanhamento regular e os exames indicados para a sua idade e histórico são conduzidos pela equipe de saúde. O SUS oferece esse atendimento.'],
                '#cancerdemama #prevencao #autocuidado', 'Mulheres adultas', 'Agende sua consulta', 3, 2],
            ['Câncer do colo do útero', 'Preventivo: por que fazer e como funciona',
                'Explicar de forma simples o exame preventivo (Papanicolau).',
                ['O exame preventivo, também chamado de Papanicolau, procura alterações nas células do colo do útero antes que elas se tornem um problema maior.',
                 'É um exame rápido, feito em consulta, e pode causar um leve desconforto, mas não deve ser doloroso. Você pode pedir que a profissional explique cada etapa antes de começar.',
                 'A frequência e o público indicado seguem as orientações do Ministério da Saúde. Na sua unidade de saúde, a equipe informa quando fazer o próximo.'],
                '#preventivo #colodoutero #sus', 'Mulheres a partir dos 25 anos', 'Veja onde fazer', 3, 4],
            ['Vacinação e HPV', 'Vacina do HPV: perguntas e respostas',
                'Esclarecer dúvidas comuns sobre a vacina contra o HPV.',
                ['O HPV é um vírus muito comum, transmitido por contato íntimo. A vacina protege contra os tipos mais associados a verrugas genitais e a alguns tipos de câncer.',
                 'No Brasil, a vacina é oferecida gratuitamente no SUS para grupos definidos pelo Ministério da Saúde. As regras de idade e de doses podem mudar, por isso confirme na sua unidade de saúde.',
                 'Mesmo vacinada, continue com o exame preventivo e com o uso de preservativo, pois a vacina não protege contra tudo.'],
                '#hpv #vacina #prevencao', 'Adolescentes e jovens', 'Confira o calendário', 3, 6],
            ['ISTs e prevenção', 'Preservativo e prevenção de ISTs',
                'Reforçar o uso do preservativo e a testagem como formas de cuidado.',
                ['O preservativo externo e o interno são as formas mais conhecidas de reduzir o risco de infecções sexualmente transmissíveis (ISTs) e também ajudam a evitar uma gravidez não planejada.',
                 'Muitas ISTs não causam sintomas no começo, por isso a testagem faz parte do cuidado. No SUS, testes rápidos de HIV, sífilis e hepatites são gratuitos.',
                 'Conversar com a pessoa com quem você se relaciona sobre prevenção é um ato de cuidado, não de desconfiança.'],
                '#ists #preservativo #testagem', 'Jovens e adultas', 'Encontre uma unidade', 4, 8],
            ['Planejamento familiar e contracepção', 'Como escolher um método contraceptivo',
                'Mostrar que a escolha do método deve ser conversada com uma profissional.',
                ['Não existe um único método contraceptivo que sirva para todas as pessoas. A melhor escolha depende da sua saúde, do seu momento de vida e do que faz sentido para você.',
                 'Alguns métodos precisam de uso diário, outros duram meses ou anos, e só o preservativo protege também contra ISTs. A equipe de saúde explica as opções disponíveis no SUS.',
                 'Anote suas dúvidas antes da consulta, como efeitos esperados e facilidade de uso. Você tem direito de perguntar e de mudar de método quando quiser.'],
                '#contracepcao #planejamentofamiliar', 'Mulheres em idade reprodutiva', 'Anote suas dúvidas', 4, 10],
            ['Gravidez e pré-natal', 'Primeiro pré-natal: o que esperar',
                'Preparar a gestante para a primeira consulta de pré-natal.',
                ['O pré-natal é o acompanhamento de saúde durante a gravidez. Quanto mais cedo começa, melhor a equipe consegue cuidar de você e do bebê.',
                 'Na primeira consulta, é comum conversar sobre histórico de saúde, data da última menstruação, vacinas e exames de rotina. Leve documentos, o cartão de vacinas e suas dúvidas anotadas.',
                 'Você pode ir acompanhada de alguém de confiança. Se sentir algo diferente entre as consultas, procure a unidade de saúde.'],
                '#prenatal #gravidez #acolhimento', 'Gestantes', 'Prepare sua consulta', 4, 12],
            ['Pós-parto e amamentação', 'Cuidando de você no pós-parto',
                'Lembrar que a mulher também precisa de cuidado e apoio depois do parto.',
                ['Depois do parto, o corpo e as emoções passam por muitas mudanças. Cansaço, sono irregular e oscilações de humor são comuns nas primeiras semanas.',
                 'Descansar quando possível, aceitar ajuda e conversar com pessoas de confiança fazem diferença. A consulta de puerpério na unidade de saúde também é um espaço para tirar dúvidas.',
                 'Se a tristeza ou a ansiedade forem intensas, durarem muito ou atrapalharem o seu dia a dia, procure a equipe de saúde. Pedir ajuda é parte do cuidado.'],
                '#posparto #amamentacao #saudemental', 'Mães e gestantes', 'Procure apoio', 4, 14],
            ['Menopausa', 'Menopausa: o que muda e como se cuidar',
                'Apresentar a menopausa como uma fase natural, com acompanhamento de saúde.',
                ['A menopausa é uma fase natural da vida, em que a menstruação deixa de acontecer. Ela costuma vir com mudanças, como ondas de calor, alterações no sono e no humor.',
                 'Cada mulher vive esse período de um jeito. Atividade física, alimentação equilibrada e uma boa rede de apoio ajudam no bem-estar.',
                 'Se os sintomas atrapalharem a sua rotina, converse com uma profissional de saúde sobre as opções de cuidado.'],
                '#menopausa #bemestar #saude', 'Mulheres acima de 40 anos', 'Converse com uma profissional', 3, 16],
            ['Endometriose e SOP', 'Cólica forte não é "normal": quando buscar ajuda',
                'Incentivar a busca por avaliação quando a dor menstrual atrapalha a rotina.',
                ['Sentir um pouco de desconforto na menstruação é comum, mas dor forte que impede você de estudar, trabalhar ou fazer as atividades do dia merece atenção.',
                 'Condições como a endometriose e a síndrome dos ovários policísticos (SOP) podem demorar a ser diagnosticadas. Anotar a intensidade da dor, o ciclo e outros sintomas ajuda a profissional a entender o seu caso.',
                 'Você tem o direito de ser ouvida e de pedir uma nova avaliação se sentir que sua queixa não foi levada a sério.'],
                '#endometriose #sop #ciclomenstrual', 'Adolescentes e adultas', 'Anote seus sintomas', 4, 18],
            ['Saúde mental', 'Pequenos hábitos para cuidar da saúde mental',
                'Sugerir hábitos simples de autocuidado e lembrar da importância de buscar apoio.',
                ['Cuidar da mente também é cuidar da saúde. Dormir bem, se movimentar, conversar com pessoas de confiança e reservar momentos de pausa ajudam no equilíbrio emocional.',
                 'Nem todo dia será leve, e tudo bem. Registrar como você se sente, como no diário do aplicativo, ajuda a perceber padrões e a conversar melhor com uma profissional quando precisar.',
                 'Se estiver passando por sofrimento intenso, procure um Centro de Atenção Psicossocial (CAPS) ou a unidade de saúde. Em situação de crise, o CVV atende gratuitamente pelo 188, 24 horas.'],
                '#saudemental #autocuidado #bemestar', 'Todas as pessoas', 'Registre no diário', 4, 20],
            ['Saúde íntima e ginecológica', 'Higiene íntima: o que é preciso e o que é mito',
                'Esclarecer mitos comuns sobre higiene íntima.',
                ['A vagina se limpa sozinha, e a higiene íntima deve ser feita somente na parte externa, com água e, se desejar, sabonete neutro e suave.',
                 'Duchas vaginais e produtos perfumados não são necessários e podem alterar o equilíbrio natural da região. Corrimento com cheiro forte, coceira ou dor merecem avaliação.',
                 'As consultas ginecológicas regulares são um espaço seguro para tirar dúvidas, sem julgamento.'],
                '#saudeintima #ginecologia #mitos', 'Adolescentes e adultas', 'Tire suas dúvidas', 3, 22],
        ];

        foreach ($artigos as [$categoria, $titulo, $objetivo, $paragrafos, $tags, $publico, $chamada, $minutos, $dias]) {
            if (DB::table('tbconteudo')->where('tituloConteudo', $titulo)->where('codAdmin', $admin)->exists()) {
                continue;
            }

            $codCategoria = DB::table('codtipocategoria')->where('nomeTipoCategoria', $categoria)->value('codTipoCategoria');
            if (! $codCategoria) {
                continue; // categoria não existe neste banco: pula em vez de inventar
            }

            DB::table('tbconteudo')->insert([
                'tituloConteudo' => $titulo,
                'objetivoConteudo' => $objetivo,
                'corpoConteudo' => implode("\n\n", $paragrafos).self::AVISO."\n\nFontes e referências:\nMinistério da Saúde; SUS.",
                'tempoLeituraMinutos' => $minutos,
                'codTipoCategoria' => $codCategoria,
                'codTipoConteudo' => $tipo,
                'codAdmin' => $admin,
                'statusConteudo' => 'publicado',
                'dataCriacao' => $agora->copy()->subDays($dias + 1),
                'dataPublicacao' => $agora->copy()->subDays($dias),
                'publicoAlvoConteudo' => $publico,
                'tagsConteudo' => $tags,
                'chamadaAcaoConteudo' => $chamada,
                'fontesConteudo' => 'Ministério da Saúde; SUS.',
                'fundoConteudo' => 'vinho',
            ]);
        }
    }
}
