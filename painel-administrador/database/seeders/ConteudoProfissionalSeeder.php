<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Conteúdos de exemplo enviados por profissionais, aguardando aprovação do administrador
 * (aparecem em "Aprovação de conteúdos"): php artisan db:seed --class=ConteudoProfissionalSeeder
 * Pode rodar mais de uma vez: o mesmo título do mesmo profissional não é duplicado.
 * Textos de exemplo para teste; revise antes de publicar de verdade.
 */
class ConteudoProfissionalSeeder extends Seeder
{
    public function run(): void
    {
        // Garante categorias e formatos (se o ConteudoBaseSeeder ainda não rodou)
        $this->call(ConteudoBaseSeeder::class);

        // Busca sem diferenciar maiúsculas/minúsculas ("Rede de Apoio" = "Rede de apoio"); se faltar, cria
        $categorias = [];
        foreach (DB::table('tbtipocategoria')->get(['codTipoCategoria', 'nomeTipoCategoria']) as $c) {
            $categorias[mb_strtolower(trim($c->nomeTipoCategoria))] = $c->codTipoCategoria;
        }
        $formatos = [];
        foreach (DB::table('tbtipoconteudo')->get(['codTipoConteudo', 'descricaoTipoConteudo']) as $f) {
            $formatos[mb_strtolower(trim($f->descricaoTipoConteudo))] = $f->codTipoConteudo;
        }

        // nome do profissional (do ProfissionalSeeder), categoria, formato, título, objetivo, texto, fontes, tags, público, dias desde o envio
        $conteudos = [
            [
                'Dra. Helena Prado', 'Métodos contraceptivos', 'Artigo',
                'Como escolher um método contraceptivo',
                'Mostrar que a escolha do método deve ser conversada com um profissional de saúde.',
                "Não existe um método contraceptivo que seja o melhor para todas as pessoas. A escolha depende da saúde, da rotina, da idade e dos planos de cada uma.\n\nExistem métodos de barreira (como a camisinha), hormonais (pílula, injeção, implante), o DIU e métodos definitivos. Só a camisinha, masculina ou feminina, também protege contra infecções sexualmente transmissíveis, por isso ela pode ser usada junto com outro método.\n\nConverse com uma médica ou enfermeira na unidade de saúde mais próxima. O SUS oferece vários métodos gratuitamente, e a consulta ajuda a entender vantagens, efeitos e cuidados de cada um.",
                'Ministério da Saúde: Manual Técnico para Profissionais de Saúde, Planejamento Familiar.',
                'contracepção,planejamento familiar,SUS', 'Adolescentes e mulheres jovens', 1,
            ],
            [
                'Dra. Renata Figueiredo', 'Meus direitos', 'Cartilha',
                'Seus direitos na consulta de saúde',
                'Informar que toda mulher tem direito a atendimento respeitoso, com informação clara e sigilo.',
                "Toda pessoa atendida no serviço de saúde tem direito a ser tratada com respeito, a receber explicações em linguagem simples e a ter suas informações mantidas em sigilo.\n\nAdolescentes também têm direito a atendimento e a orientação sobre saúde sexual e reprodutiva. Se algo na consulta deixar você desconfortável, você pode pedir esclarecimentos, falar com a coordenação da unidade ou procurar a ouvidoria do SUS pelo telefone 136.\n\nAnote suas dúvidas antes da consulta. Isso ajuda a aproveitar melhor o tempo e a não esquecer nada importante.",
                'Ministério da Saúde: Carta dos Direitos dos Usuários da Saúde; Estatuto da Criança e do Adolescente.',
                'direitos,SUS,sigilo', 'Todas as usuárias', 2,
            ],
            [
                'Marina Albuquerque', 'Saúde mental', 'Artigo',
                'Ansiedade na adolescência: quando buscar ajuda',
                'Ajudar a reconhecer sinais de ansiedade e orientar sobre onde procurar apoio.',
                "Sentir nervosismo antes de uma prova ou de um evento é normal. Quando a preocupação é constante, atrapalha o sono, os estudos ou a convivência com os outros, vale buscar ajuda.\n\nAlguns sinais são coração acelerado sem motivo claro, dificuldade para relaxar, medo exagerado e vontade de evitar situações do dia a dia. Respirar devagar, manter uma rotina de sono, mexer o corpo e conversar com alguém de confiança ajudam, mas não substituem o cuidado profissional.\n\nProcure o CAPS, a unidade básica de saúde ou um psicólogo. Em situação de crise, ligue para o CVV, no 188, que atende 24 horas por dia.",
                'Organização Mundial da Saúde: materiais de saúde mental do adolescente; Centro de Valorização da Vida (CVV).',
                'ansiedade,saúde mental,apoio', 'Adolescentes', 3,
            ],
            [
                'Cláudia Menezes', 'ISTs e prevenção', 'Infográfico',
                'Prevenção combinada das ISTs',
                'Apresentar as formas de prevenção e a importância de testar e tratar.',
                "A prevenção combinada reúne várias estratégias ao mesmo tempo: uso de camisinha, testagem regular, vacinas (como a do HPV e a da hepatite B), tratamento das infecções e acompanhamento de saúde.\n\nMuitas ISTs não causam sintomas no começo. Por isso, fazer testes rápidos de HIV, sífilis e hepatites é importante, mesmo sem sinal algum. Os testes são gratuitos no SUS e o resultado sai em poucos minutos.\n\nQuando a IST é descoberta cedo, o tratamento é mais simples e evita complicações e a transmissão para outras pessoas.",
                'Ministério da Saúde: Prevenção Combinada do HIV e Protocolo Clínico para ISTs.',
                'ISTs,camisinha,testagem,vacina', 'Adolescentes e adultas jovens', 4,
            ],
            [
                'Dra. Sílvia Tavares', 'Gravidez na adolescência', 'Artigo',
                'Pré-natal: por que começar cedo',
                'Explicar a importância de iniciar o acompanhamento assim que a gravidez for confirmada.',
                "O pré-natal é o acompanhamento de saúde durante a gravidez. Quanto antes ele começa, mais fácil é prevenir e tratar problemas que podem afetar a gestante e o bebê.\n\nNas consultas são feitos exames, medida da pressão, controle do peso, vacinas e orientações sobre alimentação, sinais de alerta e preparo para o parto. O ideal é iniciar até a 12ª semana de gestação e não faltar às consultas.\n\nSe você suspeita de gravidez, procure a unidade de saúde mais próxima. O atendimento é gratuito e você pode levar uma pessoa de confiança para acompanhar.",
                'Ministério da Saúde: Caderno de Atenção ao Pré-Natal de Baixo Risco.',
                'pré-natal,gravidez,adolescência', 'Adolescentes gestantes', 5,
            ],
            [
                'Dra. Tereza Bastos', 'Corpo e puberdade', 'Vídeo curto',
                'Primeira menstruação: o que esperar',
                'Tranquilizar e informar sobre as mudanças da puberdade e o ciclo menstrual.',
                "A primeira menstruação, chamada menarca, costuma acontecer entre os 9 e os 15 anos. No começo, o ciclo pode ser irregular, e isso é comum.\n\nUm ciclo costuma durar de 21 a 35 dias, e o sangramento dura de 3 a 7 dias. Cólica leve é frequente, mas dor que impede as atividades do dia a dia merece avaliação médica.\n\nTenha absorventes à mão, troque-os com regularidade e anote as datas no Diário do app para entender o seu ciclo.",
                'Ministério da Saúde: Caderneta de Saúde do Adolescente.',
                'menstruação,puberdade,ciclo', 'Meninas a partir de 9 anos', 6,
            ],
            [
                'Vanessa Siqueira', 'Rede de apoio', 'Cartilha',
                'Onde buscar ajuda em situação de violência',
                'Divulgar os canais de denúncia e acolhimento para mulheres e adolescentes.',
                "Violência não é culpa de quem sofre. Se você ou alguém que você conhece está em perigo imediato, ligue para o 190.\n\nO Ligue 180 atende mulheres em situação de violência, de forma gratuita e sigilosa, 24 horas por dia. O Disque 100 recebe denúncias de violações de direitos de crianças e adolescentes. Os Centros de Referência da Mulher e os CRAS também oferecem acolhimento e orientação.\n\nGuardar mensagens, fotos e datas pode ajudar numa denúncia, mas a sua segurança vem sempre em primeiro lugar.",
                'Central de Atendimento à Mulher (Ligue 180); Disque 100; Lei Maria da Penha (Lei 11.340/2006).',
                'violência,denúncia,apoio,direitos', 'Todas as usuárias', 7,
            ],
            [
                'Paula Guimarães', 'Saúde mental', 'Card comparativo',
                'Tristeza ou depressão? Entenda a diferença',
                'Diferenciar a tristeza passageira de um quadro que precisa de acompanhamento.',
                "A tristeza faz parte da vida e costuma passar com o tempo ou com uma boa conversa. A depressão é mais duradoura: o humor baixo e a perda de interesse nas coisas permanecem por semanas e atrapalham o dia a dia.\n\nTambém podem aparecer cansaço, mudanças no sono e no apetite, dificuldade de concentração e pensamentos negativos persistentes.\n\nSe você se identificou, não espere piorar. Converse com alguém de confiança e procure a unidade de saúde ou o CAPS. Se tiver pensamentos de se machucar, ligue para o CVV, no 188.",
                'Organização Mundial da Saúde: Depressão; Ministério da Saúde: Saúde Mental.',
                'depressão,tristeza,saúde mental', 'Adolescentes e adultas jovens', 8,
            ],
        ];

        foreach ($conteudos as $i => [$nomeProf, $categoria, $formato, $titulo, $objetivo, $texto, $fontes, $tags, $publico, $dias]) {
            $codProfissional = DB::table('tbprofissionalsaude')->where('nomeProfissionalSaude', $nomeProf)->value('codProfissionalSaude');
            if (!$codProfissional) {
                continue; // rode o ProfissionalSeeder antes
            }

            $chaveCategoria = mb_strtolower($categoria);
            if (!isset($categorias[$chaveCategoria])) {
                $categorias[$chaveCategoria] = DB::table('tbtipocategoria')->insertGetId(['nomeTipoCategoria' => $categoria], 'codTipoCategoria');
            }
            $chaveFormato = mb_strtolower($formato);
            if (!isset($formatos[$chaveFormato])) {
                $formatos[$chaveFormato] = DB::table('tbtipoconteudo')->insertGetId(['descricaoTipoConteudo' => $formato], 'codTipoConteudo');
            }

            $palavras = preg_match_all('/[\p{L}\p{N}]+/u', $texto);
            $envio = now()->subDays($dias)->setTime(9 + ($i % 8), ($i * 17) % 60);

            DB::table('tbconteudo')->updateOrInsert(
                ['codProfissionalSaude' => $codProfissional, 'tituloConteudo' => $titulo],
                [
                    'codAdmin' => null,
                    'codTipoCategoria' => $categorias[$chaveCategoria],
                    'codTipoConteudo' => $formatos[$chaveFormato],
                    'objetivoConteudo' => $objetivo,
                    'corpoConteudo' => $texto,
                    'capaConteudo' => null,
                    'tempoLeituraMinutos' => max(1, (int) ceil($palavras / 200)),
                    'statusConteudo' => 'em_revisao',
                    'motivoRecusaConteudo' => null,
                    'dataPublicacao' => null,
                    'publicoAlvoConteudo' => $publico,
                    'tagsConteudo' => $tags,
                    'mensagemPrincipalConteudo' => null,
                    'chamadaAcaoConteudo' => null,
                    'fontesConteudo' => mb_substr($fontes, 0, 300),
                    'fundoConteudo' => 'vinho',
                    'dataCriacao' => $envio,
                    'dataAtualizacao' => $envio,
                ]
            );
        }
    }
}
