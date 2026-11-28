import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  ImageBackground,
  LayoutAnimation,
  Linking,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  useFonts,
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
} from '@expo-google-fonts/bricolage-grotesque';
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from '@expo-google-fonts/nunito';
import { Text as ScaledText } from '../../context/ScaledText';
import { useAuth } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import AppTabBar from '../themes/AppTabBar';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const FONT = {
  titleBold: 'BricolageGrotesque_700Bold',
  titleExtra: 'BricolageGrotesque_800ExtraBold',
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  extra: 'Nunito_800ExtraBold',
};
const WHITE = '#FFFFFF';
const STORAGE_KEY = 'venus_servicos_descobertos';
const LINK_APP = '';
const MENSAGEM_AMIGA = 'Você sabia que o SUS oferece DIU, implante, pílulas, absorvente e pré-natal de graça? Descubra no app Vênus.';

const TABS = [
  { key: 'Home', label: 'Home', icon: 'home-outline', flex: 62, route: 'Home' },
  { key: 'Diario', label: 'Diário', icon: 'calendar-outline', flex: 58, route: 'Diario' },
  { key: 'Mapa', label: 'Mapa', icon: 'location-outline', flex: 69, route: 'MapaSUS' },
  { key: 'Servicos', label: 'Serviços', icon: 'sparkles-outline', flex: 79, route: 'ServicosSUS' },
  { key: 'Comunidade', label: 'Comunidade', icon: 'people-outline', flex: 76, route: 'Comunidade' },
  { key: 'Perfil', label: 'Perfil', icon: 'person-outline', flex: 68, route: 'Perfil' },
];

/* ───────────────────────── conteúdo ───────────────────────── */

// 'filtro' usa as mesmas chaves dos filtros do Mapa SUS (ginecologica, anticoncepcao, prenatal)
const GRUPOS = [
  {
    id: 'contracepcao',
    titulo: 'Evitar gravidez',
    sub: '8 métodos gratuitos. Você pode conversar com a equipe e trocar de método quando quiser.',
    icone: 'shield-checkmark-outline',
    nota: {
      texto: '62% das brasileiras já tiveram uma gravidez não planejada, e 65% delas acreditam que saber mais sobre contracepção teria evitado.',
      fonte: 'Pesquisa Bayer/Febrasgo/IPEC',
    },
  },
  {
    id: 'corpo',
    titulo: 'Cuidar do corpo',
    sub: 'Cuidados de rotina que o SUS garante.',
    icone: 'heart-outline',
  },
  {
    id: 'gravidez',
    titulo: 'Gravidez e parto',
    sub: 'Do pré-natal ao nascimento, com acompanhamento e direitos garantidos.',
    icone: 'flower-outline',
  },
  {
    id: 'ists',
    titulo: 'Prevenir ISTs',
    sub: 'Testes, vacina e proteção de emergência, de graça e com sigilo.',
    icone: 'medkit-outline',
  },
  {
    id: 'mama',
    titulo: 'Câncer de mama',
    sub: 'Mamografia e acompanhamento, com acesso ampliado a partir dos 40 anos.',
    icone: 'ribbon-outline',
    nota: {
      texto: 'O INCA estima cerca de 78 mil novos casos de câncer de mama por ano no Brasil entre 2026 e 2028. Quanto mais cedo é descoberto, maiores as chances de tratamento.',
      fonte: 'INCA',
    },
  },
  {
    id: 'mental',
    titulo: 'Saúde mental',
    sub: 'Você não precisa passar por isso sozinha.',
    icone: 'happy-outline',
  },
  {
    id: 'violencia',
    titulo: 'Violência e direitos',
    sub: 'Atendimento, acolhimento e proteção, sem burocracia.',
    icone: 'shield-half-outline',
  },
];

const SERVICOS = [
  /* ── evitar gravidez ── */
  {
    id: 'diu', cat: 'contracepcao', nome: 'DIU de cobre', selo: 'Dura até 10 anos', filtro: 'anticoncepcao',
    resumo: 'Dispositivo em T, sem hormônio, que protege por anos.',
    oQue: 'Pequeno dispositivo em forma de T, colocado dentro do útero em uma consulta. Não tem hormônio, funciona sem você precisar lembrar de nada e pode ser retirado quando você quiser. A fertilidade volta logo depois.',
    como: 'Marque uma consulta ginecológica na UBS. A equipe conversa com você, avalia e agenda a colocação. Leve RG e cartão do SUS.',
    dica: 'Pode ser indicado mesmo para quem nunca engravidou. Não protege contra ISTs.',
    fontes: [
      { nome: 'Conitec (Ministério da Saúde): relatório sobre métodos contraceptivos e implante, 2025', url: 'https://www.gov.br/conitec/pt-br/midias/consultas/relatorios/2025/resoc_542_implanon_contracepcao_adolescente.pdf' },
    ],
  },
  {
    id: 'implante', cat: 'contracepcao', nome: 'Implante contraceptivo (Implanon)', selo: 'Dura até 3 anos', filtro: 'anticoncepcao',
    resumo: 'Bastão sob a pele do braço que protege por até 3 anos.',
    oQue: 'Um pequeno bastão flexível, colocado sob a pele do braço por médica ou enfermeira capacitada. Libera um hormônio que impede a ovulação, com eficácia acima de 99%.',
    como: 'O implante está chegando às UBS aos poucos. Pergunte na sua unidade se já está disponível e se você faz parte do público atendido.',
    dica: 'O Ministério da Saúde recomenda a oferta para mulheres de 14 a 49 anos, mas cada estado ou município define quem tem prioridade. A fertilidade volta rápido depois da retirada. Não protege contra ISTs.',
    fontes: [
      { nome: 'Conitec (Ministério da Saúde): relatório sobre métodos contraceptivos e implante, 2025', url: 'https://www.gov.br/conitec/pt-br/midias/consultas/relatorios/2025/resoc_542_implanon_contracepcao_adolescente.pdf' },
    ],
  },
  {
    id: 'pilula', cat: 'contracepcao', nome: 'Anticoncepcional oral combinado', selo: 'Todo dia', filtro: 'anticoncepcao',
    resumo: 'A pílula de todo dia, com dois hormônios.',
    oQue: 'Pílula com dois hormônios (estrogênio e progestágeno) que impede a ovulação. Precisa ser tomada todos os dias, de preferência no mesmo horário.',
    como: 'Consulte na UBS. A equipe avalia sua saúde, orienta o uso e, em geral, entrega as cartelas na própria unidade.',
    dica: 'Esqueceu uma pílula? Pergunte na UBS o que fazer. Não protege contra ISTs.',
    fontes: [
      { nome: 'Conitec (Ministério da Saúde): relatório sobre métodos contraceptivos e implante, 2025', url: 'https://www.gov.br/conitec/pt-br/midias/consultas/relatorios/2025/resoc_542_implanon_contracepcao_adolescente.pdf' },
    ],
  },
  {
    id: 'minipilula', cat: 'contracepcao', nome: 'Pílula de progestágeno isolado', selo: 'Todo dia, sem pausa', filtro: 'anticoncepcao',
    resumo: 'Pílula de todo dia, com um só hormônio.',
    oQue: 'Pílula com um só hormônio (progestágeno), tomada todos os dias, sem pausa entre as cartelas. É uma opção para quem não pode usar estrogênio, como algumas mulheres que estão amamentando.',
    como: 'Converse com a equipe da UBS. Ela avalia qual pílula combina com o seu momento de vida.',
    dica: 'O horário importa: tente tomar sempre na mesma hora. Não protege contra ISTs.',
    fontes: [
      { nome: 'Conitec (Ministério da Saúde): relatório sobre métodos contraceptivos e implante, 2025', url: 'https://www.gov.br/conitec/pt-br/midias/consultas/relatorios/2025/resoc_542_implanon_contracepcao_adolescente.pdf' },
    ],
  },
  {
    id: 'injmensal', cat: 'contracepcao', nome: 'Injetável combinado (mensal)', selo: 'A cada mês', filtro: 'anticoncepcao',
    resumo: 'Uma injeção por mês, com dois hormônios.',
    oQue: 'Injeção com estrogênio e progestágeno, aplicada uma vez por mês por um profissional de saúde. Boa opção para quem esquece da pílula diária.',
    como: 'Peça na UBS. Depois da primeira consulta, você volta todo mês para tomar a próxima dose.',
    dica: 'Anote a data da próxima aplicação no Diário do Vênus para não perder o prazo.',
    fontes: [
      { nome: 'Conitec (Ministério da Saúde): relatório sobre métodos contraceptivos e implante, 2025', url: 'https://www.gov.br/conitec/pt-br/midias/consultas/relatorios/2025/resoc_542_implanon_contracepcao_adolescente.pdf' },
    ],
  },
  {
    id: 'injtrimestral', cat: 'contracepcao', nome: 'Injetável de progestágeno (trimestral)', selo: 'A cada 3 meses', filtro: 'anticoncepcao',
    resumo: 'Uma injeção a cada 3 meses, só com progestágeno.',
    oQue: 'Injeção com um só hormônio (progestágeno), aplicada a cada 3 meses. Para quem prefere pensar no método poucas vezes por ano.',
    como: 'Peça na UBS. Você volta de 3 em 3 meses para a próxima dose.',
    dica: 'A menstruação pode ficar irregular ou até sumir enquanto você usa. Se isso te incomodar, converse com a equipe.',
    fontes: [
      { nome: 'Conitec (Ministério da Saúde): relatório sobre métodos contraceptivos e implante, 2025', url: 'https://www.gov.br/conitec/pt-br/midias/consultas/relatorios/2025/resoc_542_implanon_contracepcao_adolescente.pdf' },
    ],
  },
  {
    id: 'emergencia', cat: 'contracepcao', nome: 'Pílula do dia seguinte', selo: 'Em até 5 dias', filtro: 'anticoncepcao',
    resumo: 'Contracepção de emergência depois de uma relação sem proteção.',
    oQue: 'Pílula para usar em emergência: depois de relação sem proteção, falha da camisinha ou esquecimento da pílula. Quanto mais cedo você tomar, mais eficaz ela é.',
    como: 'Procure uma UBS, UPA ou pronto atendimento o quanto antes.',
    dica: 'Não é para uso regular e não protege contra ISTs. Em caso de violência sexual, vá a uma unidade de saúde: o atendimento não exige boletim de ocorrência.',
    fontes: [
      { nome: 'Conitec (Ministério da Saúde): relatório sobre métodos contraceptivos e implante, 2025', url: 'https://www.gov.br/conitec/pt-br/midias/consultas/relatorios/2025/resoc_542_implanon_contracepcao_adolescente.pdf' },
    ],
  },
  {
    id: 'camisinha', cat: 'contracepcao', nome: 'Camisinha interna e externa', selo: 'Protege de ISTs', filtro: 'anticoncepcao',
    resumo: 'A única que também protege contra ISTs.',
    oQue: 'A camisinha externa e a interna evitam a gravidez e protegem contra ISTs, como HIV e sífilis. É o único método contraceptivo do SUS com essa dupla proteção.',
    como: 'Pegue de graça na UBS, sem receita e sem precisar explicar por quê.',
    dica: 'Use em todas as relações, do começo ao fim. Nunca use a interna e a externa ao mesmo tempo.',
    fontes: [
      { nome: 'Conitec (Ministério da Saúde): relatório sobre métodos contraceptivos e implante, 2025', url: 'https://www.gov.br/conitec/pt-br/midias/consultas/relatorios/2025/resoc_542_implanon_contracepcao_adolescente.pdf' },
    ],
    dado: '2024 teve o maior índice de sífilis adquirida da série histórica no Brasil: 120 casos por 100 mil habitantes.',
  },
  /* ── cuidar do corpo ── */
  {
    id: 'absorvente', cat: 'corpo', nome: 'Absorvente gratuito', selo: 'Dignidade menstrual', filtro: null,
    resumo: 'Absorvente sem pagar nada.',
    oQue: 'O SUS, por meio do Programa Dignidade Menstrual, oferece absorventes gratuitos para quem menstrua e não tem como comprar.',
    como: 'Gere a autorização no Meu SUS Digital (a UBS ajuda e pode imprimir) e retire em uma farmácia credenciada ao Farmácia Popular, levando CPF e documento com foto.',
    dica: 'O programa é para quem menstrua, tem de 10 a 49 anos e tem baixa renda (por exemplo, no CadÚnico, em escola pública ou em situação de rua). Confira as regras no Meu SUS Digital.',
    fontes: [
      { nome: 'Ministério da Saúde (OuvSUS): Programa Dignidade Menstrual', url: 'https://www.gov.br/saude/ouvsus/programa-dignidade-menstrual' },
    ],
  },
  {
    id: 'papanicolau', cat: 'corpo', nome: 'Papanicolau (exame preventivo)', selo: 'De 25 a 64 anos', filtro: 'ginecologica',
    resumo: 'Exame que previne o câncer do colo do útero.',
    oQue: 'Exame rápido, feito na UBS, que procura alterações nas células do colo do útero antes de virarem câncer. Pode causar um leve desconforto, mas não deve doer.',
    como: 'Marque na UBS mais próxima. Evite relação sexual, creme vaginal e ducha nas 48 horas antes, e não faça o exame menstruada.',
    dica: 'O Ministério da Saúde indica o exame para mulheres de 25 a 64 anos que já tiveram relações sexuais. Depois de dois exames normais (com 1 ano de intervalo), a repetição passa a ser a cada 3 anos. O SUS está trocando aos poucos o Papanicolau pelo teste de DNA-HPV, que, se negativo, só se repete em 5 anos. Pergunte na UBS qual exame é feito na sua cidade.',
    fontes: [
      { nome: 'INCA: gestão do rastreamento do câncer do colo do útero', url: 'https://ninho.inca.gov.br/jspui/bitstream/123456789/17789/1/Gest%c3%a3o%20rastreamento%20do%20c%c3%a2ncer%20do%20colo%20do%20%c3%batero.pdf' },
      { nome: 'Fiocruz: rastreamento do câncer do colo do útero (população-alvo e periodicidade)', url: 'https://portaldeboaspraticas.iff.fiocruz.br/atencao-mulher/rastreamento-do-cancer-do-colo-do-utero-cobertura-periodicidade-e-populacao-alvo' },
    ],
  },
  /* ── gravidez e parto ── */
  {
    id: 'prenatal', cat: 'gravidez', nome: 'Pré-natal', selo: 'Mínimo de 6 consultas', filtro: 'prenatal',
    resumo: 'Acompanhamento da gravidez, de graça, do começo ao fim.',
    oQue: 'Consultas, exames e vacinas durante toda a gestação, para cuidar de você e do bebê. Na primeira consulta, a equipe pede exames e confere sua carteira de vacinação.',
    como: 'Procure a UBS assim que suspeitar da gravidez. Leve o cartão da gestante a todas as consultas.',
    dica: 'Quanto mais cedo começar, melhor. O pré-natal também testa e trata sífilis e outras ISTs para proteger o bebê.',
    fontes: [
      { nome: 'Secretaria de Saúde de Goiás: pré-natal (mínimo de 6 consultas e cartão da gestante)', url: 'https://goias.gov.br/saude/?p=16003' },
    ],
  },
  {
    id: 'planoparto', cat: 'gravidez', nome: 'Plano de parto', selo: 'Feito no pré-natal', filtro: 'prenatal',
    resumo: 'Você escreve como quer que seja o seu parto.',
    oQue: 'Um documento em que a gestante registra suas preferências para o parto: quem será a acompanhante, posições, alívio da dor e contato com o bebê logo após o nascimento.',
    como: 'Converse sobre ele nas consultas de pré-natal. A equipe explica o que é possível na maternidade onde você vai ter o bebê.',
    dica: 'Se surgir uma emergência médica, a segurança sua e do bebê vem primeiro, e o plano pode precisar mudar.',
  },
  {
    id: 'partohumanizado', cat: 'gravidez', nome: 'Parto humanizado', selo: 'Direito a acompanhante', filtro: 'prenatal',
    resumo: 'Parto com respeito, informação e a sua escolha.',
    oQue: 'Cuidado centrado em você: informação clara, respeito às suas escolhas, nenhum procedimento sem necessidade e contato com o bebê logo após o nascimento.',
    como: 'No pré-natal, pergunte qual maternidade da rede pública da sua região oferece esse tipo de assistência. Se puder, visite antes.',
    dica: 'A Lei do Acompanhante garante uma pessoa de sua escolha com você no trabalho de parto, no parto e no pós-parto imediato, no SUS.',
    fontes: [
      { nome: 'Lei nº 11.108/2005 (Lei do Acompanhante)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2005/lei/l11108.htm' },
    ],
  },
  /* ── prevenir ISTs ── */
  {
    id: 'testerapido', cat: 'ists', nome: 'Testes rápidos de ISTs', selo: 'Resultado em até 30 min', filtro: null,
    resumo: 'HIV, sífilis e hepatites B e C, com uma gota de sangue.',
    oQue: 'Exames rápidos que detectam HIV, sífilis e hepatites B e C. São feitos com uma gota de sangue do dedo (em alguns casos, com fluido oral) e o resultado sai em até 30 minutos.',
    como: 'Vá a uma UBS ou a um CTA (Centro de Testagem e Aconselhamento). Em muitos lugares não precisa agendar nem ter pedido médico. Leve documento com foto e o cartão do SUS.',
    dica: 'Muitas ISTs não dão sintoma, então vale testar de tempos em tempos se você tem vida sexual ativa. O atendimento é sigiloso e o tratamento também é gratuito.',
    fontes: [
      { nome: 'Prefeitura de São Paulo: ISTs/Aids, testes e profilaxias', url: 'https://prefeitura.sp.gov.br/saude/w/istaids/245395' },
      { nome: 'Governo de Minas Gerais: testes rápidos e PEP no SUS', url: 'https://agenciaminas.mg.gov.br/news/pdf/125369.pdf' },
    ],
  },
  {
    id: 'hpvvacina', cat: 'ists', nome: 'Vacina contra o HPV', selo: 'Dose única', filtro: null,
    resumo: 'Protege contra o vírus que causa o câncer do colo do útero.',
    oQue: 'Vacina que protege contra os tipos de HPV mais ligados ao câncer do colo do útero e a verrugas genitais. No SUS, ela é aplicada em dose única.',
    como: 'Procure uma UBS com a caderneta de vacinação ou o Meu SUS Digital. A vacina é de rotina para meninas e meninos de 9 a 14 anos.',
    dica: 'Jovens de 15 a 19 anos que não se vacinaram podem tomar de graça até 31/12/2026, em campanha de resgate. Pessoas imunocomprometidas têm esquema próprio: pergunte na UBS. Quem se vacina ainda precisa fazer o Papanicolau.',
    fontes: [
      { nome: 'Agência Gov: vacinação contra o HPV de 15 a 19 anos prorrogada até dezembro de 2026', url: 'https://agenciagov.ebc.com.br/noticias/202607/vacinacao-contra-o-hpv-para-jovens-de-15-a-19-anos-e-prorrogada-ate-dezembro' },
    ],
  },
  {
    id: 'pep', cat: 'ists', nome: 'PEP: proteção de emergência contra o HIV', selo: 'Em até 72 horas', filtro: null,
    resumo: 'Remédio para começar logo depois de uma exposição ao HIV.',
    oQue: 'Profilaxia pós-exposição: medicamentos que reduzem o risco de infecção pelo HIV depois de uma relação sem proteção, camisinha que estourou ou violência sexual. O tratamento dura 28 dias.',
    como: 'Procure o quanto antes uma UPA, pronto-socorro ou serviço especializado. O ideal é começar nas primeiras horas e, no máximo, em até 72 horas.',
    dica: 'Cada hora conta. No atendimento você faz testes rápidos e depois é acompanhada pela equipe. A PEP não substitui a camisinha.',
    fontes: [
      { nome: 'Prefeitura de São Paulo: ISTs/Aids, testes e profilaxias', url: 'https://prefeitura.sp.gov.br/saude/w/istaids/245395' },
      { nome: 'Governo de Minas Gerais: testes rápidos e PEP no SUS', url: 'https://agenciaminas.mg.gov.br/news/pdf/125369.pdf' },
    ],
  },
  {
    id: 'prep', cat: 'ists', nome: 'PrEP: prevenção antes da exposição', selo: 'Prevenção do HIV', filtro: null,
    resumo: 'Medicamento para quem tem mais chance de exposição ao HIV.',
    oQue: 'Profilaxia pré-exposição: uso de medicamento antes de situações de risco, que reduz muito a chance de infecção pelo HIV.',
    como: 'É oferecida em serviços de atenção especializada, CTAs e, em algumas cidades, em UBSs. A equipe avalia se a PrEP faz sentido para você e acompanha o uso.',
    dica: 'Não protege contra outras ISTs, então a camisinha continua importante.',
    fontes: [
      { nome: 'Governo de Minas Gerais: PrEP e PEP no SUS', url: 'https://www.agenciaminas.mg.gov.br/news/pdf/120900.pdf' },
    ],
  },
  /* ── câncer de mama ── */
  {
    id: 'mamografia', cat: 'mama', nome: 'Mamografia', selo: 'A partir dos 40 anos', filtro: null,
    resumo: 'Exame de imagem que descobre o câncer de mama cedo.',
    oQue: 'Raio X das mamas que encontra alterações antes de aparecerem sintomas. Pode incomodar um pouco, mas é rápido.',
    como: 'Converse na UBS. De 40 a 49 anos, o exame é feito por escolha, depois de conversar com a equipe sobre riscos e benefícios. De 50 a 74 anos, o rastreamento é a cada 2 anos.',
    dica: 'Em qualquer idade, se um profissional de saúde indicar, você faz o exame pelo SUS. Algumas cidades têm regras próprias, como exame anual: pergunte na sua UBS.',
    fontes: [
      { nome: 'Ministério da Saúde (Agência Gov): SUS amplia acesso à mamografia, 29/10/2026', url: 'https://agenciagov.ebc.com.br/noticias/202610/sus-amplia-acesso-a-mamografia-e-ao-tratamento-do-cancer-de-mama' },
    ],
  },
  {
    id: 'sinaismama', cat: 'mama', nome: 'Mudanças na mama: quando procurar', selo: 'Em qualquer idade', filtro: null,
    resumo: 'Sinais que merecem uma consulta sem esperar a mamografia.',
    oQue: 'Conhecer o próprio corpo ajuda a notar mudanças. Procure a UBS se aparecer um nódulo duro ou que cresce, secreção com sangue saindo de um só mamilo, pele da mama repuxada ou mudança no formato do mamilo.',
    como: 'Marque consulta na UBS. A equipe examina as mamas e, se for preciso, pede exames ou encaminha para um especialista.',
    dica: 'A maioria dos nódulos não é câncer, mas todos precisam ser investigados. Isso vale mesmo antes dos 40 anos.',
    fontes: [
      { nome: 'Jornal do Brasil: mamografia aos 40 anos e sinais de alerta (cita nota técnica do Ministério da Saúde)', url: 'https://www.jb.com.br/editorias/?p=361' },
    ],
  },
  /* ── saúde mental ── */
  {
    id: 'caps', cat: 'mental', nome: 'CAPS (Centro de Atenção Psicossocial)', selo: 'Serviço aberto', filtro: null,
    resumo: 'Cuidado em saúde mental para quem está em sofrimento intenso.',
    oQue: 'Serviço do SUS com psicólogos, psiquiatras e outros profissionais para quem vive sofrimento mental intenso, como depressão grave, crises de ansiedade ou uso problemático de álcool e outras drogas.',
    como: 'Procure o CAPS da sua região ou comece pela UBS, que orienta e encaminha. Em muitos lugares dá para chegar direto: confirme por telefone.',
    dica: 'Em uma crise, ligue para o SAMU (192) ou vá a uma UPA. Pedir ajuda é uma forma de cuidado.',
    fontes: [
      { nome: 'Ministério da Saúde: Saúde Mental no SUS, os Centros de Atenção Psicossocial', url: 'https://laps.ensp.fiocruz.br/arquivos/documentos/19' },
      { nome: 'Ministério da Saúde: página sobre os CAPS', url: 'https://www.gov.br/saude/pt-br/caps' },
    ],
  },
  {
    id: 'cvv', cat: 'mental', nome: 'CVV: apoio emocional por telefone', selo: '188, 24 horas', filtro: null,
    resumo: 'Conversa sigilosa e gratuita, a qualquer hora.',
    oQue: 'O Centro de Valorização da Vida oferece apoio emocional e prevenção do suicídio. Voluntários treinados escutam sem julgamento. A ligação é gratuita e o atendimento é sigiloso.',
    como: 'Ligue 188, a qualquer hora do dia ou da noite. Também há atendimento por chat e e-mail no site cvv.org.br.',
    dica: 'O CVV não faz parte do SUS, mas é gratuito e complementa a rede. Se houver risco imediato à vida, ligue 192 (SAMU) ou vá a uma UPA.',
    fontes: [
      { nome: 'Centro de Valorização da Vida (CVV)', url: 'https://www.cvv.org.br' },
    ],
  },
  /* ── violência e direitos ── */
  {
    id: 'minutoseguinte', cat: 'violencia', nome: 'Atendimento após violência sexual', selo: 'Sem boletim de ocorrência', filtro: null,
    resumo: 'Cuidado imediato, gratuito e sigiloso em hospitais do SUS.',
    oQue: 'Pela Lei do Minuto Seguinte, todo hospital do SUS deve oferecer atendimento imediato, gratuito e multidisciplinar a quem sofreu violência sexual: cuidados médicos, prevenção de gravidez e de ISTs, apoio psicológico e social e informação sobre seus direitos.',
    como: 'Vá direto a um hospital ou UPA, de preferência nas primeiras 72 horas, quando a proteção contra o HIV funciona melhor. Não é preciso boletim de ocorrência nem provar a violência.',
    dica: 'O que aconteceu não é culpa sua. Registrar o boletim de ocorrência é uma escolha sua e pode ser feito depois do atendimento. O direito vale mesmo quando o agressor é parceiro ou conhecido.',
    fontes: [
      { nome: 'Ministério das Mulheres: Lei do Minuto Seguinte e seus direitos', url: 'https://www.gov.br/mulheres/pt-br/central-de-conteudos/noticias/2026/agosto-defeso-eleitoral/lei-do-minuto-seguinte-conheca-os-direitos-de-quem-sofre-violencia-sexual' },
      { nome: 'Agência Gov: acolhimento e acesso a direitos na violência contra a mulher', url: 'https://agenciagov.ebc.com.br/noticias/202608/acolhimento-escuta-e-acesso-aos-direitos-fortalecem-o-enfrentamento-da-violencia-contra-a-mulher' },
    ],
  },
  {
    id: 'ligue180', cat: 'violencia', nome: 'Ligue 180', selo: 'Gratuito, 24 horas', filtro: null,
    resumo: 'Central de Atendimento à Mulher: orienta e recebe denúncias.',
    oQue: 'Serviço do governo federal que acolhe mulheres em situação de violência, explica seus direitos e encaminha para a rede de proteção. A ligação é gratuita e sigilosa, todos os dias, a qualquer hora.',
    como: 'Ligue 180 de qualquer telefone, fixo ou celular. Qualquer pessoa pode ligar para pedir ajuda ou denunciar, inclusive sem se identificar.',
    dica: 'Em perigo imediato, ligue 190 (Polícia Militar). As Delegacias da Mulher (DEAM) registram ocorrência e ajudam a pedir medidas protetivas.',
    fontes: [
      { nome: 'Câmara dos Deputados: como buscar ajuda em caso de violência', url: 'https://www2.camara.leg.br/a-camara/estruturaadm/secretarias/secretaria-da-mulher/procuradoria-da-mulher-1/como-buscar-ajuda-em-caso-de-violencia' },
    ],
  },
];

const REDES = [
  { id: 'whatsapp', nome: 'WhatsApp', icone: 'logo-whatsapp', cor: '#25D366' },
  { id: 'facebook', nome: 'Facebook', icone: 'logo-facebook', cor: '#1877F2' },
  { id: 'instagram', nome: 'Instagram', icone: 'logo-instagram', cor: '#D62976' },
];

const FILTROS = [
  { id: 'todos', label: 'Todos', icone: 'apps-outline' },
  { id: 'faltam', label: 'Ainda não vi', icone: 'sparkles-outline' },
  ...GRUPOS.map((g) => ({ id: g.id, label: g.titulo, icone: g.icone })),
];

const URGENCIAS = [
  { n: '192', label: 'SAMU', icone: 'medkit-outline' },
  { n: '188', label: 'CVV', icone: 'heart-outline' },
  { n: '180', label: 'Ligue 180', icone: 'shield-checkmark-outline' },
  { n: '190', label: 'Polícia', icone: 'call-outline' },
];

const semAcento = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// título que a usuária ganha conforme descobre serviços
function nivelDe(n, total) {
  if (n === 0) return { nome: 'Curiosa', icone: 'search-outline' };
  if (n >= total) return { nome: 'Mestra do SUS', icone: 'trophy-outline' };
  const p = n / total;
  if (p < 0.25) return { nome: 'Exploradora', icone: 'compass-outline' };
  if (p < 0.6) return { nome: 'Conhecedora', icone: 'leaf-outline' };
  return { nome: 'Craque do SUS', icone: 'star-outline' };
}

// cor de cada grupo (par claro/escuro, no mesmo padrão do mapa)
const TONS = {
  contracepcao: ['#9E182B', '#F59BAE'],
  corpo: ['#1D6FA5', '#7FBDE8'],
  gravidez: ['#7E3AA8', '#C79BE6'],
  ists: ['#C26A00', '#F2C27A'],
  mama: ['#C2185B', '#F8A5C8'],
  mental: ['#1F8A70', '#7FD6BE'],
  violencia: ['#3F51B5', '#9FA8DA'],
};
const tom = (cat, dark) => {
  const base = TONS[cat][dark ? 1 : 0];
  return { base, fundo: base + (dark ? '33' : '1F') };
};

/* ───────────────────────── ilustrações (SVG) ───────────────────────── */

const INK = '#7A1626';
const ROSA1 = '#FBD3DC';
const ROSA2 = '#F4A6B7';
const VINHO = '#A8192E';
const CREME = '#FFF7F4';
const COBRE = '#E2A15F';
const COBRE2 = '#B9692B';
const AZUL = '#BFD9EC';
const VERDE = '#BFE5CB';
const AMARELO = '#F8D98F';
const LILAS = '#E2D1F0';
const PELE = '#D9A27E';
const CINZA = '#EEF0F4';
const CONTORNO = { stroke: INK, strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' };
const HEART = 'M0 10C-18-2-12-16 0-8C12-16 18-2 0 10Z';

function Faisca({ x, y, s = 6, fill = WHITE }) {
  return (
    <Path
      d={`M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z`}
      fill={fill}
    />
  );
}

function Seringa({ liquido, cor, n }) {
  return (
    <>
      <G transform="rotate(-28 66 78)">
        <Line x1="16" y1="78" x2="36" y2="78" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
        <Rect x="10" y="69" width="6" height="18" rx="3" fill={INK} />
        <Rect x="36" y="66" width="62" height="24" rx="6" fill={WHITE} {...CONTORNO} />
        <Rect x="42" y="71" width="32" height="14" rx="3" fill={liquido} />
        <Rect x="32" y="62" width="5" height="32" rx="2.5" fill={INK} />
        <Line x1="98" y1="78" x2="132" y2="78" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      </G>
      <Rect x="110" y="78" width="38" height="36" rx="8" fill={CREME} {...CONTORNO} />
      <Path d="M110 90v-4a8 8 0 0 1 8-8h22a8 8 0 0 1 8 8v4Z" fill={cor} {...CONTORNO} />
      <Line x1="121" y1="73" x2="121" y2="81" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      <Line x1="137" y1="73" x2="137" y2="81" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      <SvgText x="129" y="108" fontSize="15" fontWeight="bold" fill={INK} textAnchor="middle">{n}</SvgText>
    </>
  );
}

const ILU = {
  diu: () => (
    <>
      <Path d="M40 52Q80 26 120 52" fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round" />
      <Line x1="80" y1="39" x2="80" y2="98" stroke={INK} strokeWidth="13" strokeLinecap="round" />
      <Path d="M40 52Q80 26 120 52" fill="none" stroke={COBRE} strokeWidth="8.5" strokeLinecap="round" />
      <Line x1="80" y1="39" x2="80" y2="98" stroke={COBRE} strokeWidth="8.5" strokeLinecap="round" />
      {[58, 66, 74, 82, 90].map((y) => (
        <Line key={y} x1="75.5" y1={y} x2="84.5" y2={y} stroke={COBRE2} strokeWidth="2.5" strokeLinecap="round" />
      ))}
      <Path d="M78 103l-5 11M82 103l5 11" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <Faisca x={132} y={34} s={7} />
    </>
  ),
  implante: () => (
    <>
      <Circle cx="80" cy="64" r="40" fill={PELE} {...CONTORNO} />
      <Path d="M43 51A40 40 0 0 1 117 51Z" fill="#F0CDB0" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <Rect x="54" y="68" width="52" height="9" rx="4.5" fill={WHITE} {...CONTORNO} strokeWidth={2} />
      <Path d="M80 10v22M73 25l7 9 7-9" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <Faisca x={132} y={30} s={7} />
      <Faisca x={26} y={96} s={5} />
    </>
  ),
  pilula: () => (
    <>
      <Rect x="34" y="32" width="92" height="64" rx="10" fill={CINZA} {...CONTORNO} />
      {[48, 64, 80].flatMap((y, ri) =>
        [52, 70, 88, 106].map((x, ci) => {
          const tomada = ri * 4 + ci < 3;
          return <Circle key={`${ri}-${ci}`} cx={x} cy={y} r="6.5" fill={tomada ? WHITE : ROSA2} {...CONTORNO} strokeWidth={1.8} />;
        })
      )}
      <Faisca x={138} y={28} s={6} />
    </>
  ),
  minipilula: () => (
    <>
      <Rect x="24" y="52" width="112" height="38" rx="12" fill={CINZA} {...CONTORNO} />
      {[42, 55, 68, 81, 94, 107, 120].map((x, i) => (
        <Circle key={x} cx={x} cy="71" r="5.5" fill={i < 2 ? WHITE : AMARELO} {...CONTORNO} strokeWidth={1.8} />
      ))}
      <G transform="translate(80 32) scale(1.25)">
        <Path d={HEART} fill={ROSA2} {...CONTORNO} strokeWidth={1.8} />
      </G>
    </>
  ),
  injmensal: () => <Seringa liquido={ROSA2} cor={VINHO} n="1" />,
  injtrimestral: () => <Seringa liquido={LILAS} cor="#1D6FA5" n="3" />,
  emergencia: () => (
    <>
      <Circle cx="96" cy="32" r="7" fill={VINHO} {...CONTORNO} strokeWidth={2} />
      <Circle cx="126" cy="32" r="7" fill={VINHO} {...CONTORNO} strokeWidth={2} />
      <Line x1="102" y1="86" x2="97" y2="95" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      <Line x1="120" y1="86" x2="125" y2="95" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      <Circle cx="111" cy="60" r="24" fill={CREME} {...CONTORNO} />
      <Path d="M111 60V45M111 60l11 7" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <Circle cx="58" cy="70" r="26" fill={ROSA1} {...CONTORNO} />
      <Path d="M58 44a26 26 0 0 1 0 52Z" fill={ROSA2} />
      <Line x1="58" y1="44" x2="58" y2="96" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <Circle cx="58" cy="70" r="26" fill="none" {...CONTORNO} />
    </>
  ),
  camisinha: () => (
    <>
      <Circle cx="58" cy="72" r="26" fill={ROSA2} {...CONTORNO} />
      <Circle cx="58" cy="72" r="18" fill="none" stroke={INK} strokeWidth="1.6" />
      <Circle cx="58" cy="72" r="10" fill={ROSA1} stroke={INK} strokeWidth="1.6" />
      <Circle cx="104" cy="68" r="26" fill={AZUL} {...CONTORNO} />
      <Circle cx="104" cy="68" r="18" fill="none" stroke={INK} strokeWidth="1.6" />
      <Circle cx="104" cy="68" r="10" fill={WHITE} stroke={INK} strokeWidth="1.6" />
      <Path d="M80 8l13 5v10c0 8-5 13-13 16-8-3-13-8-13-16V13Z" fill={VERDE} {...CONTORNO} />
      <Path d="M74 23l4 4 8-9" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  absorvente: () => (
    <>
      <G transform="rotate(-20 80 66)">
        <Rect x="70" y="38" width="20" height="14" rx="5" fill={ROSA2} {...CONTORNO} />
        <Rect x="70" y="80" width="20" height="14" rx="5" fill={ROSA2} {...CONTORNO} />
        <Rect x="40" y="48" width="80" height="36" rx="18" fill={CREME} {...CONTORNO} />
        <Rect x="54" y="60" width="52" height="12" rx="6" fill={ROSA1} {...CONTORNO} strokeWidth={2} />
      </G>
      <Path d="M130 22s-10 12-10 19a10 10 0 0 0 20 0c0-7-10-19-10-19Z" fill={VINHO} {...CONTORNO} />
      <Faisca x={30} y={32} s={5} />
    </>
  ),
  papanicolau: () => (
    <>
      <Rect x="24" y="50" width="76" height="42" rx="7" fill={AZUL} {...CONTORNO} />
      <Circle cx="42" cy="68" r="7" fill={ROSA2} {...CONTORNO} strokeWidth={2} />
      <Circle cx="42" cy="68" r="2" fill={VINHO} />
      <Circle cx="62" cy="62" r="6" fill={ROSA1} {...CONTORNO} strokeWidth={2} />
      <Circle cx="62" cy="62" r="1.8" fill={VINHO} />
      <Circle cx="80" cy="77" r="7" fill={ROSA2} {...CONTORNO} strokeWidth={2} />
      <Circle cx="80" cy="77" r="2" fill={VINHO} />
      <Line x1="118" y1="70" x2="136" y2="90" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <Line x1="118" y1="70" x2="136" y2="90" stroke={VINHO} strokeWidth="4.5" strokeLinecap="round" />
      <Circle cx="106" cy="52" r="24" fill={WHITE} fillOpacity={0.8} {...CONTORNO} />
      <Circle cx="106" cy="52" r="9" fill={ROSA2} {...CONTORNO} strokeWidth={2} />
      <Circle cx="106" cy="52" r="2.6" fill={VINHO} />
    </>
  ),
  prenatal: () => (
    <>
      <Path d="M58 16C54 40 54 70 60 104L98 104C98 92 110 88 116 74C122 56 108 44 94 42C84 40 82 28 82 16Z" fill={PELE} {...CONTORNO} />
      <Path d="M56 34C68 42 82 42 92 38L96 52C84 58 68 58 55 52Z" fill={ROSA2} {...CONTORNO} />
      <Path d="M60 90C74 98 92 98 106 90L108 104L60 104Z" fill={ROSA2} {...CONTORNO} />
      <G transform="translate(102 68) scale(0.95)">
        <Path d={HEART} fill={VINHO} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      </G>
      <Faisca x={30} y={44} s={6} />
      <Faisca x={134} y={46} s={6} />
      <Faisca x={136} y={96} s={5} />
    </>
  ),
  planoparto: () => (
    <>
      <Rect x="46" y="24" width="68" height="88" rx="9" fill={CREME} {...CONTORNO} />
      <Rect x="64" y="15" width="32" height="16" rx="6" fill={VINHO} {...CONTORNO} />
      {[46, 64, 82].map((y, i) => (
        <G key={y}>
          <Rect x="56" y={y - 6} width="12" height="12" rx="3" fill={WHITE} {...CONTORNO} strokeWidth={2} />
          {i < 2 && (
            <Path d={`M58.5 ${y}l3 3 5-6`} fill="none" stroke={VINHO} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          )}
          <Line x1="76" y1={y} x2="102" y2={y} stroke={ROSA2} strokeWidth="5" strokeLinecap="round" />
        </G>
      ))}
      <G transform="translate(126 96) scale(1.1)">
        <Path d={HEART} fill={VINHO} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      </G>
    </>
  ),
  partohumanizado: () => (
    <>
      <Path d="M50 62C50 48 110 48 110 62L114 96C114 110 46 110 46 96Z" fill={LILAS} {...CONTORNO} />
      <Circle cx="80" cy="46" r="20" fill={PELE} {...CONTORNO} />
      <Path d="M70 46q4 4 8 0M82 46q4 4 8 0" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <Circle cx="68" cy="54" r="3.5" fill={ROSA2} />
      <Circle cx="92" cy="54" r="3.5" fill={ROSA2} />
      <Rect x="26" y="86" width="108" height="22" rx="11" fill={PELE} {...CONTORNO} />
      <G transform="translate(126 34) scale(0.95)">
        <Path d={HEART} fill={VINHO} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      </G>
      <Faisca x={30} y={38} s={6} />
    </>
  ),
  testerapido: () => (
    <>
      <Rect x="32" y="42" width="96" height="42" rx="11" fill={CREME} {...CONTORNO} />
      <Rect x="44" y="54" width="36" height="18" rx="5" fill={WHITE} {...CONTORNO} strokeWidth={2} />
      <Circle cx="98" cy="63" r="7" fill={WHITE} {...CONTORNO} strokeWidth={2} />
      <Line x1="112" y1="55" x2="112" y2="71" stroke={VINHO} strokeWidth="3.5" strokeLinecap="round" />
      <Path d="M132 14s-9 11-9 17a9 9 0 0 0 18 0c0-6-9-17-9-17Z" fill={VINHO} {...CONTORNO} strokeWidth={2} />
      <Faisca x={26} y={30} s={6} />
    </>
  ),
  hpvvacina: () => <Seringa liquido={AZUL} cor={VERDE} n="HPV" />,
  pep: () => (
    <>
      <Circle cx="68" cy="60" r="34" fill={CREME} {...CONTORNO} />
      <Path d="M68 60V38M68 60l16 9" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <Circle cx="68" cy="60" r="3.5" fill={INK} />
      <SvgText x="68" y="112" fontSize="14" fontWeight="bold" fill={INK} textAnchor="middle">72h</SvgText>
      <G transform="rotate(-30 120 82)">
        <Rect x="102" y="74" width="38" height="17" rx="8.5" fill={WHITE} {...CONTORNO} strokeWidth={2} />
        <Path d="M121 74h10.5a8.5 8.5 0 0 1 0 17H121Z" fill={ROSA2} {...CONTORNO} strokeWidth={2} />
      </G>
      <Faisca x={134} y={30} s={6} />
    </>
  ),
  prep: () => (
    <>
      <G transform="rotate(-35 68 72)">
        <Rect x="28" y="56" width="80" height="32" rx="16" fill={WHITE} {...CONTORNO} />
        <Path d="M68 56h24a16 16 0 0 1 0 32H68Z" fill={AZUL} {...CONTORNO} />
      </G>
      <G transform="translate(42 4)">
        <Path d="M80 8l13 5v10c0 8-5 13-13 16-8-3-13-8-13-16V13Z" fill={VERDE} {...CONTORNO} />
        <Path d="M74 23l4 4 8-9" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </G>
    </>
  ),
  mamografia: () => (
    <>
      <Rect x="28" y="34" width="104" height="66" rx="10" fill={CINZA} {...CONTORNO} />
      <Circle cx="62" cy="68" r="18" fill={ROSA1} {...CONTORNO} />
      <Circle cx="98" cy="68" r="18" fill={ROSA1} {...CONTORNO} />
      <Circle cx="62" cy="70" r="3" fill={VINHO} />
      <Circle cx="98" cy="70" r="3" fill={VINHO} />
      <G transform="translate(80 22) scale(0.95)">
        <Path d={HEART} fill={VINHO} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      </G>
    </>
  ),
  sinaismama: () => (
    <>
      <Circle cx="64" cy="64" r="32" fill={ROSA1} {...CONTORNO} />
      <Circle cx="56" cy="58" r="6" fill={VINHO} {...CONTORNO} strokeWidth={2} />
      <Line x1="104" y1="86" x2="128" y2="106" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <Line x1="104" y1="86" x2="128" y2="106" stroke={VINHO} strokeWidth="4.5" strokeLinecap="round" />
      <Circle cx="90" cy="68" r="24" fill={WHITE} fillOpacity={0.75} {...CONTORNO} />
      <Faisca x={30} y={28} s={6} />
    </>
  ),
  caps: () => (
    <>
      <Path d="M40 58L80 24l40 34V102H40Z" fill={CREME} {...CONTORNO} />
      <Path d="M32 62L80 20l48 42" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <G transform="translate(80 74) scale(1.5)">
        <Path d={HEART} fill={VINHO} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      </G>
      <Faisca x={134} y={34} s={6} />
    </>
  ),
  cvv: () => (
    <>
      <Path d="M36 30h88a8 8 0 0 1 8 8v38a8 8 0 0 1-8 8H86l-18 16V84H36a8 8 0 0 1-8-8V38a8 8 0 0 1 8-8Z" fill={VERDE} {...CONTORNO} />
      <SvgText x="80" y="66" fontSize="26" fontWeight="bold" fill={INK} textAnchor="middle">188</SvgText>
      <Faisca x={136} y={22} s={6} />
    </>
  ),
  minutoseguinte: () => (
    <>
      <Path d="M80 14l36 14v28c0 24-16 40-36 48-20-8-36-24-36-48V28Z" fill={LILAS} {...CONTORNO} />
      <Rect x="72" y="38" width="16" height="42" rx="4" fill={WHITE} {...CONTORNO} strokeWidth={2} />
      <Rect x="59" y="51" width="42" height="16" rx="4" fill={WHITE} {...CONTORNO} strokeWidth={2} />
      <Faisca x={134} y={30} s={6} />
    </>
  ),
  ligue180: () => (
    <>
      <Rect x="52" y="12" width="56" height="96" rx="12" fill={CREME} {...CONTORNO} />
      <Rect x="58" y="24" width="44" height="60" rx="6" fill={LILAS} {...CONTORNO} strokeWidth={2} />
      <SvgText x="80" y="61" fontSize="19" fontWeight="bold" fill={INK} textAnchor="middle">180</SvgText>
      <Circle cx="80" cy="96" r="4" fill={INK} />
      <G transform="translate(128 36) scale(0.9)">
        <Path d={HEART} fill={VINHO} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      </G>
      <Faisca x={28} y={30} s={6} />
    </>
  ),
};

function Ilustracao({ id, tint, width, height }) {
  const Corpo = ILU[id] || (() => null);
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 160 120"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Circle cx="80" cy="62" r="52" fill={tint} fillOpacity={0.2} />
      <Faisca x={20} y={26} s={5} fill={tint} />
      <Faisca x={142} y={98} s={6} fill={tint} />
      <Faisca x={26} y={100} s={4} fill={tint} />
      <Corpo />
    </Svg>
  );
}

/* ───────────────────────── animações ───────────────────────── */

// respeita "reduzir movimento" do aparelho (null = ainda carregando)
function useReduzirMovimento() {
  const [reduzir, setReduzir] = useState(null);
  useEffect(() => {
    let ativo = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => ativo && setReduzir(!!v))
      .catch(() => ativo && setReduzir(false));
    return () => { ativo = false; };
  }, []);
  return reduzir;
}

// a ilustração do card aberto flutua devagar
function Flutuar({ reduzir, children }) {
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduzir) return undefined;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(y, { toValue: -5, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(y, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web' }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [reduzir, y]);
  return <Animated.View style={{ transform: [{ translateY: y }] }}>{children}</Animated.View>;
}

/* ───────────────────────── peças da tela ───────────────────────── */

const CirculoAnimado = Animated.createAnimatedComponent(Circle);

// anel de progresso: preenche conforme ela descobre serviços
function Anel({ progresso, tamanho = 84, cor, trilho, children }) {
  const traco = 9;
  const r = (tamanho - traco) / 2;
  const meio = tamanho / 2;
  const c = 2 * Math.PI * r;
  const deslocamento = progresso.interpolate({ inputRange: [0, 1], outputRange: [c, 0] });
  return (
    <View style={{ width: tamanho, height: tamanho, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={tamanho} height={tamanho} style={StyleSheet.absoluteFill}>
        <Circle cx={meio} cy={meio} r={r} stroke={trilho} strokeWidth={traco} fill="none" />
        <CirculoAnimado
          cx={meio}
          cy={meio}
          r={r}
          stroke={cor}
          strokeWidth={traco}
          strokeLinecap="round"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={deslocamento}
          rotation="-90"
          origin={`${meio}, ${meio}`}
          fill="none"
        />
      </Svg>
      {children}
    </View>
  );
}

// entrada suave: o bloco sobe e aparece, um depois do outro
function Entrada({ i = 0, reduzir, children }) {
  const v = useRef(new Animated.Value(reduzir ? 1 : 0)).current;
  useEffect(() => {
    if (reduzir) { v.setValue(1); return undefined; }
    const t = Animated.timing(v, { toValue: 1, duration: 380, delay: Math.min(i, 8) * 70, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' });
    t.start();
    return () => t.stop();
  }, [i, reduzir, v]);
  return (
    <Animated.View style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }}>
      {children}
    </Animated.View>
  );
}

/* ───────────────────────── card de serviço ───────────────────────── */

function Bloco({ icone, titulo, texto, colors, cor }) {
  return (
    <View style={styles.bloco}>
      <View style={[styles.blocoIcone, { backgroundColor: cor.fundo }]}>
        <Ionicons name={icone} size={16} color={cor.base} />
      </View>
      <View style={{ flex: 1 }}>
        <ScaledText style={[styles.blocoTitulo, { color: colors.muted }]}>{titulo}</ScaledText>
        <ScaledText style={[styles.blocoTexto, { color: colors.text }]}>{texto}</ScaledText>
      </View>
    </View>
  );
}

function CartaoServico({ s, aberto, descoberto, onToggle, onDescobrir, onAcharUnidade, colors, dark, reduzir }) {
  const cor = tom(s.cat, dark);
  const pop = useRef(new Animated.Value(1)).current;

  function marcar() {
    if (!descoberto && !reduzir) {
      pop.setValue(0.9);
      Animated.spring(pop, { toValue: 1, friction: 4, tension: 160, useNativeDriver: Platform.OS !== 'web' }).start();
    }
    onDescobrir();
  }

  return (
    <View
      style={[styles.card, { backgroundColor: colors.card, borderColor: aberto ? cor.base : colors.border, borderLeftColor: cor.base }]}
    >
      <TouchableOpacity
        style={styles.cardTopo}
        activeOpacity={0.85}
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: aberto }}
        accessibilityLabel={`${s.nome}. ${s.resumo}`}
      >
        <View style={[styles.thumb, { backgroundColor: cor.fundo }]}>
          <Ilustracao id={s.id} tint={cor.base} width={76} height={57} />
          {descoberto && (
            <View style={[styles.thumbCheck, { backgroundColor: colors.wine, borderColor: colors.card }]}>
              <Ionicons name="checkmark" size={11} color={WHITE} />
            </View>
          )}
        </View>
        <View style={{ flex: 1 }}>
          <ScaledText style={[styles.cardNome, { color: colors.text }]}>{s.nome}</ScaledText>
          <ScaledText style={[styles.cardResumo, { color: colors.muted }]}>{s.resumo}</ScaledText>
          <View style={[styles.selo, { backgroundColor: cor.fundo }]}>
            <ScaledText style={[styles.seloTexto, { color: cor.base }]}>{s.selo}</ScaledText>
          </View>
        </View>
        <Ionicons name={aberto ? 'chevron-up' : 'chevron-down'} size={18} color={colors.accent} />
      </TouchableOpacity>

      {aberto && (
        <View style={styles.cardCorpo}>
          <View style={[styles.palco, { backgroundColor: cor.fundo }]}>
            <Flutuar reduzir={reduzir}>
              <Ilustracao id={s.id} tint={cor.base} width="100%" height={150} />
            </Flutuar>
          </View>

          <Bloco icone="information-circle-outline" titulo="O que é" texto={s.oQue} colors={colors} cor={cor} />
          <Bloco icone="walk-outline" titulo="Como conseguir" texto={s.como} colors={colors} cor={cor} />

          {!!s.dado && (
            <View style={[styles.dado, { backgroundColor: cor.fundo, borderLeftColor: cor.base }]}>
              <ScaledText style={[styles.dadoTexto, { color: colors.text }]}>{s.dado}</ScaledText>
            </View>
          )}

          <View style={[styles.dica, { borderColor: colors.border, backgroundColor: colors.background }]}>
            <Ionicons name="bulb-outline" size={16} color={cor.base} />
            <ScaledText style={[styles.dicaTexto, { color: colors.text }]}>
              <ScaledText style={{ fontFamily: FONT.extra }}>Bom saber: </ScaledText>
              {s.dica}
            </ScaledText>
          </View>

          {!!s.fontes?.length && (
            <View style={styles.fontes}>
              <ScaledText style={[styles.fontesTitulo, { color: colors.muted }]}>Fontes</ScaledText>
              {s.fontes.map((f) => (
                <TouchableOpacity
                  key={f.url || f.nome}
                  style={styles.fonteLinha}
                  activeOpacity={0.7}
                  onPress={() => { if (f.url) Linking.openURL(f.url).catch(() => {}); }}
                  accessibilityRole="link"
                  accessibilityLabel={`Abrir fonte: ${f.nome}`}
                >
                  <Ionicons name="link-outline" size={14} color={colors.accent} style={{ marginTop: 2 }} />
                  <ScaledText style={[styles.fonteTexto, { color: colors.accent }]}>{f.nome}</ScaledText>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={styles.acoes}>
            <Animated.View style={{ flex: 1.3, transform: [{ scale: pop }] }}>
              <TouchableOpacity
                style={[
                  styles.btnPrimario,
                  descoberto
                    ? { backgroundColor: 'transparent', borderColor: colors.wine, borderWidth: 1.5 }
                    : { backgroundColor: colors.wine },
                ]}
                activeOpacity={0.85}
                onPress={marcar}
                accessibilityRole="button"
                accessibilityState={{ selected: descoberto }}
              >
                <Ionicons
                  name={descoberto ? 'checkmark-circle' : 'sparkles-outline'}
                  size={16}
                  color={descoberto ? colors.accent : WHITE}
                />
                <ScaledText style={[styles.btnTexto, { color: descoberto ? colors.accent : WHITE }]}>
                  {descoberto ? 'Descoberto' : 'Não sabia disso!'}
                </ScaledText>
              </TouchableOpacity>
            </Animated.View>
            <TouchableOpacity
              style={[styles.btnSecundario, { borderColor: colors.border, backgroundColor: colors.card }]}
              activeOpacity={0.85}
              onPress={onAcharUnidade}
              accessibilityRole="button"
            >
              <Ionicons name="location-outline" size={16} color={colors.accent} />
              <ScaledText style={[styles.btnTexto, { color: colors.accent }]}>Achar unidade</ScaledText>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

/* ───────────────────────── tela ───────────────────────── */

export default function ServicosSUS() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { colors, dark } = usePreferences();
  const reduzir = useReduzirMovimento();
  const [fontsLoaded] = useFonts({
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });

  const [filtro, setFiltro] = useState('todos');
  const [busca, setBusca] = useState('');
  const [aberto, setAberto] = useState(null);
  const [descobertos, setDescobertos] = useState([]);
  const [compartilhar, setCompartilhar] = useState(false);
  // "Você sabia?": um serviço por dia, e dá para sortear outro
  const [destaqueIdx, setDestaqueIdx] = useState(() => Math.floor(Date.now() / 86400000) % SERVICOS.length);

  const progresso = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef(null);
  const posConteudo = useRef(0);
  const posLista = useRef(0);
  const posCards = useRef({});

  /* descobertas ficam salvas no aparelho */
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((v) => { if (v) setDescobertos(JSON.parse(v)); })
      .catch(() => {});
  }, []);

  const total = SERVICOS.length;
  useEffect(() => {
    const alvo = descobertos.length / total;
    if (reduzir) progresso.setValue(alvo);
    else Animated.timing(progresso, { toValue: alvo, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [descobertos.length, total, reduzir, progresso]);

  const animar = useCallback(() => {
    if (!reduzir) LayoutAnimation.configureNext(LayoutAnimation.create(220, 'easeInEaseOut', 'opacity'));
  }, [reduzir]);

  function alternar(id) {
    animar();
    setAberto((atual) => (atual === id ? null : id));
  }

  function alternarDescoberto(id) {
    setDescobertos((atual) => {
      const novo = atual.includes(id) ? atual.filter((x) => x !== id) : [...atual, id];
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(novo)).catch(() => {});
      return novo;
    });
  }

  function trocarFiltro(id) {
    animar();
    setFiltro(id);
    setAberto(null);
  }

  // abre o serviço na lista e rola até ele
  function irPara(id) {
    animar();
    setFiltro('todos');
    setBusca('');
    setAberto(id);
    setTimeout(() => {
      const y = posConteudo.current + posLista.current + (posCards.current[id] || 0) - 12;
      scrollRef.current?.scrollTo({ y: Math.max(0, y), animated: !reduzir });
    }, 280);
  }

  function sortearOutro() {
    setDestaqueIdx((atual) => {
      let novo = atual;
      while (novo === atual && SERVICOS.length > 1) novo = Math.floor(Math.random() * SERVICOS.length);
      return novo;
    });
  }

  function acharUnidade(s) {
    navigation.navigate('MapaSUS', { filtro: s.filtro || '', t: Date.now() });
  }

  function ligar(numero) {
    Linking.openURL(`tel:${numero}`).catch(() => {});
  }

  // abre uma URL, tentando antes o esquema do app (se houver) e caindo para o link web
  async function abrir(urlApp, urlWeb) {
    try {
      if (urlApp && Platform.OS !== 'web') {
        try { await Linking.openURL(urlApp); return; } catch (e) { /* app não instalado */ }
      }
      await Linking.openURL(urlWeb);
    } catch (e) { /* não foi possível abrir */ }
  }

  async function copiarMensagem() {
    try {
      await Clipboard.setStringAsync(LINK_APP ? `${MENSAGEM_AMIGA} ${LINK_APP}` : MENSAGEM_AMIGA);
      return true;
    } catch (e) { return false; }
  }

  async function compartilharEm(rede) {
    const texto = encodeURIComponent(LINK_APP ? `${MENSAGEM_AMIGA} ${LINK_APP}` : MENSAGEM_AMIGA);
    if (rede === 'whatsapp') {
      setCompartilhar(false);
      await abrir(`whatsapp://send?text=${texto}`, `https://wa.me/?text=${texto}`);
    } else if (rede === 'facebook') {
      setCompartilhar(false);
      if (LINK_APP) {
        const u = encodeURIComponent(LINK_APP);
        await abrir(null, `https://www.facebook.com/sharer/sharer.php?u=${u}&quote=${encodeURIComponent(MENSAGEM_AMIGA)}`);
      } else {
        // o Facebook só compartilha com link: copia o texto e abre o app
        await copiarMensagem();
        await abrir('fb://feed', 'https://www.facebook.com/');
      }
    } else if (rede === 'instagram') {
      // o Instagram não aceita texto pronto: copia a mensagem para colar numa conversa
      setCompartilhar(false);
      await copiarMensagem();
      await abrir('instagram://direct-inbox', 'https://www.instagram.com/direct/inbox/');
    }
  }

  function handleTabPress(tab) {
    if (tab.route === 'ServicosSUS') return;
    if (tab.route === 'Perfil') navigation.navigate('Perfil', { id: user?.codUsuario ?? user?.id });
    else navigation.navigate(tab.route);
  }

  const termo = semAcento(busca.trim());
  const servicosVisiveis = useMemo(
    () => SERVICOS.filter((s) => {
      if (filtro === 'faltam' && descobertos.includes(s.id)) return false;
      if (filtro !== 'todos' && filtro !== 'faltam' && s.cat !== filtro) return false;
      if (!termo) return true;
      return semAcento(`${s.nome} ${s.resumo} ${s.oQue} ${s.selo}`).includes(termo);
    }),
    [filtro, termo, descobertos]
  );
  const gruposVisiveis = useMemo(
    () => GRUPOS.filter((g) => servicosVisiveis.some((s) => s.cat === g.id)),
    [servicosVisiveis]
  );

  if (!fontsLoaded) return null;

  const n = descobertos.length;
  const nivel = nivelDe(n, total);
  const faltam = total - n;
  const destaque = SERVICOS[destaqueIdx];
  const corDestaque = tom(destaque.cat, dark);
  const grupoDestaque = GRUPOS.find((g) => g.id === destaque.cat);
  let ordem = 0;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        {/* HEADER */}
        <ImageBackground
          source={dark ? require('../../assets/homeheader-escuro.png') : require('../../assets/homeheader.png')}
          style={styles.header}
          resizeMode="stretch"
        >
          <View style={styles.headerTopo}>
            <TouchableOpacity
              style={styles.voltar}
              activeOpacity={0.8}
              onPress={() => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Home'))}
              accessibilityRole="button"
              accessibilityLabel="Voltar"
            >
              <Ionicons name="chevron-back" size={20} color={WHITE} />
            </TouchableOpacity>
            <View style={styles.headerSelo}>
              <Ionicons name="sparkles" size={13} color={WHITE} />
              <ScaledText style={styles.headerSeloTexto}>100% gratuito</ScaledText>
            </View>
          </View>
          <ScaledText style={styles.headerTitle} accessibilityRole="header">
            Serviços que o SUS oferece e você não sabia
          </ScaledText>
          <ScaledText style={styles.headerSub}>{total} serviços gratuitos para conhecer</ScaledText>
        </ImageBackground>

        <View style={styles.conteudo} onLayout={(e) => { posConteudo.current = e.nativeEvent.layout.y; }}>
          {/* PROGRESSO */}
          <Entrada i={0} reduzir={reduzir}>
            <View style={[styles.progresso, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Anel progresso={progresso} cor={colors.wine} trilho={colors.iconBg}>
                <ScaledText style={[styles.anelNumero, { color: colors.text }]}>{n}</ScaledText>
                <ScaledText style={[styles.anelDe, { color: colors.muted }]}>de {total}</ScaledText>
              </Anel>
              <View style={{ flex: 1 }}>
                <View style={[styles.nivel, { backgroundColor: colors.iconBg }]}>
                  <Ionicons name={nivel.icone} size={14} color={colors.accent} />
                  <ScaledText style={[styles.nivelTexto, { color: colors.accent }]}>{nivel.nome}</ScaledText>
                </View>
                <ScaledText style={[styles.progressoTitulo, { color: colors.text }]}>
                  {n === 0
                    ? 'Quanto você já conhece?'
                    : n === total
                      ? 'Você viu todos!'
                      : `Faltam ${faltam} para descobrir`}
                </ScaledText>
                <ScaledText style={[styles.progressoDica, { color: colors.muted }]}>
                  {n === 0
                    ? 'Abra um serviço e toque em “Não sabia disso!”.'
                    : n === total
                      ? 'Conte para uma amiga.'
                      : 'Continue explorando.'}
                </ScaledText>
              </View>
            </View>
          </Entrada>

          {/* VOCÊ SABIA? */}
          <Entrada i={1} reduzir={reduzir}>
            <View style={[styles.sabia, { backgroundColor: corDestaque.fundo, borderColor: corDestaque.base }]}>
              <View style={styles.sabiaTopo}>
                <View style={[styles.sabiaRotulo, { backgroundColor: corDestaque.base }]}>
                  <Ionicons name="bulb" size={13} color={dark ? '#2A0B14' : WHITE} />
                  <ScaledText style={[styles.sabiaRotuloTexto, { color: dark ? '#2A0B14' : WHITE }]}>Você sabia?</ScaledText>
                </View>
                <TouchableOpacity
                  style={[styles.sabiaOutro, { borderColor: corDestaque.base }]}
                  activeOpacity={0.8}
                  onPress={sortearOutro}
                  accessibilityRole="button"
                  accessibilityLabel="Mostrar outro serviço"
                >
                  <Ionicons name="shuffle" size={15} color={corDestaque.base} />
                  <ScaledText style={[styles.sabiaOutroTexto, { color: corDestaque.base }]}>Outro</ScaledText>
                </TouchableOpacity>
              </View>
              <View style={styles.sabiaCorpo}>
                <View style={{ flex: 1 }}>
                  <ScaledText style={[styles.sabiaCategoria, { color: corDestaque.base }]}>{grupoDestaque?.titulo}</ScaledText>
                  <ScaledText style={[styles.sabiaNome, { color: colors.text }]}>{destaque.nome}</ScaledText>
                  <ScaledText style={[styles.sabiaResumo, { color: colors.text }]}>{destaque.resumo}</ScaledText>
                </View>
                <Flutuar reduzir={reduzir}>
                  <Ilustracao id={destaque.id} tint={corDestaque.base} width={118} height={88} />
                </Flutuar>
              </View>
              <TouchableOpacity
                style={[styles.sabiaBotao, { backgroundColor: corDestaque.base }]}
                activeOpacity={0.85}
                onPress={() => irPara(destaque.id)}
                accessibilityRole="button"
                accessibilityLabel={`Ver detalhes: ${destaque.nome}`}
              >
                <ScaledText style={[styles.btnTexto, { color: dark ? '#2A0B14' : WHITE }]}>Quero saber mais</ScaledText>
                <Ionicons name="arrow-forward" size={16} color={dark ? '#2A0B14' : WHITE} />
              </TouchableOpacity>
            </View>
          </Entrada>

          {/* PRECISA AGORA? */}
          <Entrada i={2} reduzir={reduzir}>
            <View style={styles.urgTopo}>
              <Ionicons name="call-outline" size={16} color={colors.accent} />
              <ScaledText style={[styles.urgTitulo, { color: colors.text }]}>Precisa de ajuda agora?</ScaledText>
              <ScaledText style={[styles.urgSub, { color: colors.muted }]}>Ligação gratuita</ScaledText>
            </View>
            <View style={styles.urgLinha}>
              {URGENCIAS.map((u) => (
                <TouchableOpacity
                  key={u.n}
                  style={[styles.urg, { backgroundColor: colors.card, borderColor: colors.border }]}
                  activeOpacity={0.8}
                  onPress={() => ligar(u.n)}
                  accessibilityRole="button"
                  accessibilityLabel={`Ligar para ${u.label}, ${u.n}`}
                >
                  <Ionicons name={u.icone} size={18} color={colors.accent} />
                  <ScaledText style={[styles.urgNumero, { color: colors.wine }]}>{u.n}</ScaledText>
                  <ScaledText style={[styles.urgNome, { color: colors.muted }]} numberOfLines={1}>{u.label}</ScaledText>
                </TouchableOpacity>
              ))}
            </View>
          </Entrada>

          {/* BUSCA */}
          <View style={[styles.busca, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="search" size={18} color={colors.muted} />
            <TextInput
              style={[styles.buscaInput, { color: colors.text }]}
              value={busca}
              onChangeText={(t) => { animar(); setBusca(t); setAberto(null); }}
              placeholder="Buscar: DIU, pré-natal, absorvente…"
              placeholderTextColor={colors.muted}
              returnKeyType="search"
              autoCorrect={false}
              accessibilityLabel="Buscar serviço"
            />
            {!!busca && (
              <TouchableOpacity
                onPress={() => { animar(); setBusca(''); }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel="Limpar busca"
              >
                <Ionicons name="close-circle" size={18} color={colors.muted} />
              </TouchableOpacity>
            )}
          </View>

          {/* TÓPICOS */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chips}
            contentContainerStyle={{ gap: 8, paddingRight: 16 }}
            keyboardShouldPersistTaps="handled"
          >
            {FILTROS.map((f) => {
              const ativo = filtro === f.id;
              const cor = TONS[f.id] ? tom(f.id, dark) : { base: colors.wine, fundo: colors.iconBg };
              const qtd = f.id === 'todos' ? total
                : f.id === 'faltam' ? faltam
                  : SERVICOS.filter((x) => x.cat === f.id).length;
              return (
                <TouchableOpacity
                  key={f.id}
                  style={[
                    styles.chip,
                    ativo
                      ? { backgroundColor: cor.base, borderColor: cor.base }
                      : { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                  activeOpacity={0.85}
                  onPress={() => trocarFiltro(f.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: ativo }}
                  accessibilityLabel={`${f.label}, ${qtd} serviços`}
                >
                  <Ionicons name={f.icone} size={16} color={ativo ? (dark ? '#2A0B14' : WHITE) : cor.base} />
                  <ScaledText style={[styles.chipTexto, { color: ativo ? (dark ? '#2A0B14' : WHITE) : colors.text }]}>{f.label}</ScaledText>
                  <View style={[styles.chipQtd, { backgroundColor: ativo ? 'rgba(255,255,255,0.28)' : cor.fundo }]}>
                    <ScaledText style={[styles.chipQtdTexto, { color: ativo ? (dark ? '#2A0B14' : WHITE) : cor.base }]}>{qtd}</ScaledText>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* LISTA */}
          <View onLayout={(e) => { posLista.current = e.nativeEvent.layout.y; }}>
            {gruposVisiveis.map((g) => {
              const cor = tom(g.id, dark);
              return (
                <React.Fragment key={g.id}>
                  <View style={styles.grupoTopo}>
                    <View style={[styles.grupoIcone, { backgroundColor: cor.fundo }]}>
                      <Ionicons name={g.icone} size={20} color={cor.base} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <ScaledText style={[styles.grupoTitulo, { color: colors.text }]} accessibilityRole="header">{g.titulo}</ScaledText>
                      <ScaledText style={[styles.grupoSub, { color: colors.muted }]}>{g.sub}</ScaledText>
                    </View>
                  </View>

                  {!!g.nota && !termo && (
                    <View style={[styles.dado, styles.dadoGrupo, { backgroundColor: cor.fundo, borderLeftColor: cor.base }]}>
                      <ScaledText style={[styles.dadoTexto, { color: colors.text }]}>{g.nota.texto}</ScaledText>
                      <ScaledText style={[styles.dadoFonte, { color: colors.muted }]}>{g.nota.fonte}</ScaledText>
                    </View>
                  )}

                  {servicosVisiveis.filter((s) => s.cat === g.id).map((s) => {
                    const i = ordem;
                    ordem += 1;
                    return (
                      <View key={s.id} onLayout={(e) => { posCards.current[s.id] = e.nativeEvent.layout.y; }}>
                        <Entrada i={i} reduzir={reduzir}>
                          <CartaoServico
                            s={s}
                            aberto={aberto === s.id}
                            descoberto={descobertos.includes(s.id)}
                            onToggle={() => alternar(s.id)}
                            onDescobrir={() => alternarDescoberto(s.id)}
                            onAcharUnidade={() => acharUnidade(s)}
                            colors={colors}
                            dark={dark}
                            reduzir={reduzir}
                          />
                        </Entrada>
                      </View>
                    );
                  })}
                </React.Fragment>
              );
            })}

            {servicosVisiveis.length === 0 && (
              <View style={[styles.vazio, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Ionicons name={filtro === 'faltam' && !termo ? 'trophy-outline' : 'search-outline'} size={34} color={colors.accent} />
                <ScaledText style={[styles.vazioTitulo, { color: colors.text }]}>
                  {filtro === 'faltam' && !termo ? 'Você já viu todos!' : 'Nada encontrado'}
                </ScaledText>
                <ScaledText style={[styles.vazioTexto, { color: colors.muted }]}>
                  {filtro === 'faltam' && !termo
                    ? 'Que tal contar para uma amiga o que você descobriu?'
                    : 'Tente outra palavra ou escolha outro tópico.'}
                </ScaledText>
                <TouchableOpacity
                  style={[styles.vazioBtn, { borderColor: colors.wine }]}
                  activeOpacity={0.85}
                  onPress={() => (filtro === 'faltam' && !termo ? setCompartilhar(true) : (setBusca(''), trocarFiltro('todos')))}
                  accessibilityRole="button"
                >
                  <ScaledText style={[styles.btnTexto, { color: colors.accent }]}>
                    {filtro === 'faltam' && !termo ? 'Contar a uma amiga' : 'Ver todos os serviços'}
                  </ScaledText>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* FECHAMENTO */}
          <View style={[styles.fecho, { backgroundColor: colors.iconBg, borderColor: colors.border }]}>
            <ScaledText style={[styles.fechoTitulo, { color: colors.text }]}>Quer ir até uma unidade?</ScaledText>
            <ScaledText style={[styles.fechoTexto, { color: colors.muted }]}>
              No Mapa SUS você vê as unidades de saúde mais perto de você, com horário e lotação.
            </ScaledText>
            <View style={styles.acoes}>
              <TouchableOpacity
                style={[styles.btnPrimario, { flex: 1.3, backgroundColor: colors.wine }]}
                activeOpacity={0.85}
                onPress={() => navigation.navigate('MapaSUS')}
                accessibilityRole="button"
              >
                <Ionicons name="location-outline" size={24} color={WHITE} />
                <ScaledText style={[styles.btnTexto, { color: WHITE }]}>Abrir Mapa SUS</ScaledText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btnSecundario, { borderColor: colors.wine, backgroundColor: 'transparent' }]}
                activeOpacity={0.85}
                onPress={() => setCompartilhar(true)}
                accessibilityRole="button"
                accessibilityLabel="Contar a uma amiga. Abre as opções de compartilhamento."
              >
                <Ionicons name="share-social-outline" size={24} color={colors.accent} />
                <ScaledText style={[styles.btnTexto, { color: colors.accent }]}>Contar a uma amiga</ScaledText>
              </TouchableOpacity>
            </View>
          </View>

          <ScaledText style={[styles.aviso, { color: colors.muted }]}>
            Informação geral: não substitui uma consulta. A oferta pode variar conforme o município. Toque em “Fontes”, dentro de cada serviço, para conferir.
          </ScaledText>
        </View>
      </ScrollView>

      <Modal
        visible={compartilhar}
        transparent
        animationType="slide"
        onRequestClose={() => setCompartilhar(false)}
      >
        <TouchableOpacity
          style={styles.folha}
          activeOpacity={1}
          onPress={() => setCompartilhar(false)}
          accessibilityLabel="Fechar"
        >
          <TouchableOpacity
            activeOpacity={1}
            style={[styles.folhaCaixa, { backgroundColor: colors.card }]}
          >
            <ScaledText style={[styles.folhaTitulo, { color: colors.text }]}>Contar a uma amiga</ScaledText>
            <ScaledText style={[styles.folhaSub, { color: colors.muted }]}>Escolha onde compartilhar:</ScaledText>
            <View style={styles.folhaRedes}>
              {REDES.map((r) => (
                <TouchableOpacity
                  key={r.id}
                  style={styles.rede}
                  activeOpacity={0.8}
                  onPress={() => compartilharEm(r.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Compartilhar pelo ${r.nome}`}
                >
                  <View style={[styles.redeIcone, { backgroundColor: r.cor }]}>
                    <Ionicons name={r.icone} size={32} color={WHITE} />
                  </View>
                  <ScaledText style={[styles.redeNome, { color: colors.text }]}>{r.nome}</ScaledText>
                </TouchableOpacity>
              ))}
            </View>
            <ScaledText style={[styles.folhaNota, { color: colors.muted }]}>
              No Instagram e no Facebook, a mensagem é copiada: é só colar na conversa.
            </ScaledText>
            <TouchableOpacity
              style={[styles.folhaCancelar, { borderColor: colors.border }]}
              activeOpacity={0.85}
              onPress={() => setCompartilhar(false)}
              accessibilityRole="button"
            >
              <ScaledText style={[styles.btnTexto, { color: colors.accent }]}>Cancelar</ScaledText>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      <AppTabBar tabs={TABS} activeKey="Servicos" onTabPress={handleTabPress} />
    </SafeAreaView>
  );
}

const sombra = { shadowColor: '#A81D37', shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 2 };

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: { width: '100%', minHeight: 204, paddingHorizontal: 20, paddingTop: 44, paddingBottom: 52 },
  headerTopo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  voltar: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.28)', alignItems: 'center', justifyContent: 'center' },
  headerSelo: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.24)', borderRadius: 14, paddingHorizontal: 11, paddingVertical: 6 },
  headerSeloTexto: { fontSize: 12, fontFamily: FONT.bold, color: WHITE },
  headerTitle: { fontSize: 26, lineHeight: 31, fontFamily: FONT.titleExtra, color: WHITE, maxWidth: '92%' },
  headerSub: { fontSize: 13, fontFamily: FONT.regular, color: 'rgba(255,255,255,0.92)', marginTop: 6 },
  conteudo: { paddingHorizontal: 16, marginTop: -34 },

  /* progresso */
  progresso: { flexDirection: 'row', alignItems: 'center', gap: 16, borderWidth: 1, borderRadius: 22, padding: 16, ...sombra },
  anelNumero: { fontSize: 25, lineHeight: 28, fontFamily: FONT.titleExtra },
  anelDe: { fontSize: 11, lineHeight: 13, fontFamily: FONT.semibold },
  nivel: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 11, paddingHorizontal: 10, paddingVertical: 4 },
  nivelTexto: { fontSize: 12, fontFamily: FONT.extra },
  progressoTitulo: { fontSize: 16.5, lineHeight: 21, fontFamily: FONT.titleBold, marginTop: 7 },
  progressoDica: { fontSize: 12.5, lineHeight: 17, fontFamily: FONT.regular, marginTop: 2 },

  /* você sabia? */
  sabia: { borderWidth: 1.5, borderRadius: 24, padding: 14, marginTop: 14 },
  sabiaTopo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sabiaRotulo: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5 },
  sabiaRotuloTexto: { fontSize: 12, fontFamily: FONT.extra },
  sabiaOutro: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 11, paddingVertical: 4 },
  sabiaOutroTexto: { fontSize: 12.5, fontFamily: FONT.bold },
  sabiaCorpo: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  sabiaCategoria: { fontSize: 11.5, fontFamily: FONT.extra, textTransform: 'uppercase', letterSpacing: 0.6 },
  sabiaNome: { fontSize: 19, lineHeight: 24, fontFamily: FONT.titleBold, marginTop: 2 },
  sabiaResumo: { fontSize: 13, lineHeight: 19, fontFamily: FONT.regular, marginTop: 4 },
  sabiaBotao: { height: 46, borderRadius: 23, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 12 },

  /* ajuda agora */
  urgTopo: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 20, marginBottom: 10 },
  urgTitulo: { fontSize: 15, fontFamily: FONT.titleBold },
  urgSub: { fontSize: 12, fontFamily: FONT.regular, marginLeft: 'auto' },
  urgLinha: { flexDirection: 'row', gap: 8 },
  urg: { flex: 1, alignItems: 'center', borderWidth: 1, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 4 },
  urgNumero: { fontSize: 18, lineHeight: 22, fontFamily: FONT.titleExtra, marginTop: 2 },
  urgNome: { fontSize: 11, fontFamily: FONT.semibold },

  /* busca e tópicos */
  busca: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderRadius: 18, paddingHorizontal: 14, height: 48, marginTop: 20 },
  buscaInput: { flex: 1, fontSize: 14.5, fontFamily: FONT.semibold, paddingVertical: 0 },
  chips: { marginTop: 12, marginHorizontal: -16, paddingLeft: 16, flexGrow: 0 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1.5, borderRadius: 20, paddingLeft: 12, paddingRight: 6, height: 40 },
  chipTexto: { fontSize: 13.5, fontFamily: FONT.bold },
  chipQtd: { minWidth: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  chipQtdTexto: { fontSize: 12, fontFamily: FONT.extra },

  /* nada encontrado */
  vazio: { borderWidth: 1, borderRadius: 20, padding: 22, alignItems: 'center', marginTop: 24 },
  vazioTitulo: { fontSize: 18, fontFamily: FONT.titleBold, marginTop: 8 },
  vazioTexto: { fontSize: 13, lineHeight: 19, fontFamily: FONT.regular, textAlign: 'center', marginTop: 4 },
  vazioBtn: { height: 44, borderRadius: 22, borderWidth: 1.5, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center', marginTop: 14 },

  /* grupos */
  grupoTopo: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 24, marginBottom: 12 },
  grupoIcone: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  grupoTitulo: { fontSize: 21, lineHeight: 26, fontFamily: FONT.titleBold },
  grupoSub: { fontSize: 12.5, lineHeight: 18, fontFamily: FONT.regular, marginTop: 1 },

  /* cards */
  card: { borderWidth: 1, borderLeftWidth: 5, borderRadius: 18, marginBottom: 12, overflow: 'hidden', ...sombra },
  cardTopo: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 12 },
  thumb: { width: 84, height: 66, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  thumbCheck: { position: 'absolute', top: -5, right: -5, width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  cardNome: { fontSize: 15.5, lineHeight: 20, fontFamily: FONT.bold },
  cardResumo: { fontSize: 12.5, lineHeight: 18, fontFamily: FONT.regular, marginTop: 2 },
  selo: { alignSelf: 'flex-start', borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3, marginTop: 7 },
  seloTexto: { fontSize: 11.5, fontFamily: FONT.bold },

  cardCorpo: { paddingHorizontal: 14, paddingBottom: 16 },
  palco: { borderRadius: 16, paddingVertical: 8, marginBottom: 14, overflow: 'hidden' },
  bloco: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  blocoIcone: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  blocoTitulo: { fontSize: 12, fontFamily: FONT.bold, marginBottom: 2 },
  blocoTexto: { fontSize: 14, lineHeight: 21, fontFamily: FONT.regular },
  dado: { borderLeftWidth: 4, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 12 },
  dadoGrupo: { marginTop: 0, marginBottom: 14 },
  dadoTexto: { fontSize: 13.5, lineHeight: 20, fontFamily: FONT.semibold },
  dadoFonte: { fontSize: 11.5, fontFamily: FONT.regular, marginTop: 4 },
  dica: { flexDirection: 'row', gap: 8, borderWidth: 1, borderRadius: 14, padding: 12, alignItems: 'flex-start' },
  dicaTexto: { flex: 1, fontSize: 13, lineHeight: 19, fontFamily: FONT.regular },

  fontes: { marginTop: 12 },
  fontesTitulo: { fontSize: 12, fontFamily: FONT.bold, marginBottom: 4 },
  fonteLinha: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, paddingVertical: 3 },
  fonteTexto: { flex: 1, fontSize: 12, lineHeight: 17, fontFamily: FONT.semibold, textDecorationLine: 'underline' },

  acoes: { flexDirection: 'row', gap: 10, marginTop: 14 },
  btnPrimario: { height: 48, borderRadius: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  btnSecundario: { flex: 1, height: 48, borderRadius: 24, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 6 },
  btnTexto: { fontSize: 13.5, fontFamily: FONT.bold },

  /* fechamento */
  fecho: { borderWidth: 1, borderRadius: 20, padding: 18, marginTop: 14 },
  fechoTitulo: { fontSize: 19, lineHeight: 24, fontFamily: FONT.titleBold },
  fechoTexto: { fontSize: 13, lineHeight: 19, fontFamily: FONT.regular, marginTop: 4 },
  /* compartilhar */
  folha: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  folhaCaixa: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 22, paddingBottom: 30 },
  folhaTitulo: { fontSize: 20, lineHeight: 25, fontFamily: FONT.titleBold },
  folhaSub: { fontSize: 13, fontFamily: FONT.regular, marginTop: 2 },
  folhaRedes: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 20, marginBottom: 14 },
  rede: { alignItems: 'center', width: 90 },
  redeIcone: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  redeNome: { fontSize: 13, fontFamily: FONT.bold, marginTop: 8 },
  folhaNota: { fontSize: 12, lineHeight: 17, fontFamily: FONT.regular, textAlign: 'center', marginBottom: 14 },
  folhaCancelar: { height: 48, borderRadius: 24, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  aviso: { fontSize: 11.5, lineHeight: 17, fontFamily: FONT.regular, textAlign: 'center', marginTop: 16, paddingHorizontal: 12 },
});
