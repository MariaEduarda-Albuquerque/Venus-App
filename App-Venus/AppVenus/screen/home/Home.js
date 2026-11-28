import { Text as ScaledText } from '../../context/ScaledText';
import { useCallback, useEffect, useRef, useState } from 'react';
import { avisarNovidades } from '../../services/novidades';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import {
  AppState,
  Image,
  ImageBackground,
  Linking,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  useFonts,
  BricolageGrotesque_400Regular,
  BricolageGrotesque_500Medium,
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
} from '@expo-google-fonts/bricolage-grotesque';
import { Nunito_400Regular } from '@expo-google-fonts/nunito';
import { useAuth } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import AppTabBar from '../themes/AppTabBar';
import { useRecurso, TIPOS, dataLegivel } from '../aprender/conteudos';
import { Estado, Botao } from '../aprender/Componentes';
import { mostrarAviso } from '../utils/mostrarAviso';
 
const COLORS = {
  background: '#FFF5F1',
  headerPink: '#F7A8BF',
  wine: '#A81D37',
  ink: '#4A1020',
  muted: '#8A6670',
  border: '#F1D3DA',
  white: '#FFFFFF',
};
 
// Bricolage Grotesque em toda a tela; Nunito só no texto dos comentários da comunidade
const FONT = {
  regular: 'BricolageGrotesque_400Regular',
  medium: 'BricolageGrotesque_500Medium',
  semibold: 'BricolageGrotesque_600SemiBold',
  bold: 'BricolageGrotesque_700Bold',
  extrabold: 'BricolageGrotesque_800ExtraBold',
  comment: 'Nunito_400Regular',
};
 
const TABS = [
  { key: 'Home', label: 'Home', icon: 'home-outline', flex: 62, route: 'Home' },
  { key: 'Diario', label: 'Diário', icon: 'calendar-outline', flex: 58, route: 'Diario' },
  { key: 'Mapa', label: 'Mapa', icon: 'location-outline', flex: 69, route: 'MapaSUS' },
  { key: 'Servicos', label: 'Serviços', icon: 'sparkles-outline', flex: 79, route: 'ServicosSUS' },
  { key: 'Comunidade', label: 'Comunidade', icon: 'people-outline', flex: 76, route: 'Comunidade' },
  { key: 'Perfil', label: 'Perfil', icon: 'person-outline', flex: 68, route: 'Perfil' },
];
 
// Miniatura do conteúdo: usa a capa e, sem capa (ou se ela falhar), o mesmo ícone rosa de livro da tela Aprender.
function MiniaturaConteudo({ uri }) {
  const { colors } = usePreferences();
  const [falhou, setFalhou] = useState(false);
  if (uri && !falhou) {
    return <Image source={{ uri }} onError={() => setFalhou(true)} style={styles.forYouThumb} resizeMode="cover" />;
  }
  return (
    <View style={[styles.forYouThumb, { backgroundColor: colors.iconBg, alignItems: 'center', justifyContent: 'center' }]}>
      <Ionicons name="book-outline" size={24} color={colors.wine} />
    </View>
  );
}

function ImagemCampanha({ uri }) {
  const [uriComErro, setUriComErro] = useState(null);
  if (!uri || uri === uriComErro) return null;
  return <Image source={{ uri }} onError={() => setUriComErro(uri)} style={styles.campanhaImagem} resizeMode="cover" />;
}

const MESES = {
  'pt-BR': ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};

const HOME_TEXTS = {
  'pt-BR': {
    campaign: 'Campanha',
    campaignImageLink: 'Ver imagem',
    today: 'Hoje',
    hello: 'Olá',
    welcome: 'Que bom te ver por aqui de novo.',
    cycleDay: 'Dia',
    cycleOf: 'do seu ciclo',
    nextPeriod: 'próxima menstruação em',
    days: 'dias',
    fertilePhase: 'Fase fértil',
    articles: 'Conteúdos para você',
    readMin: 'min de leitura',
    badgeNew: 'Novo',
    badgeRecommended: 'Recomendado',
    noArticles: 'Ainda não há artigos para os temas que você escolheu. Você pode mudar os filtros em Configurações.',
    seeAll: 'Ver tudo',
    prevArticles: 'Anteriores',
    nextArticles: 'Próximos',
    community: 'Comunidade',
    share: 'Compartilhe algo com a comunidade...',
    questions: 'Dúvidas',
    guest: 'visitante',
  },
  es: {
    campaign: 'Campaña',
    campaignImageLink: 'Ver imagen',
    today: 'Hoy',
    hello: 'Hola',
    welcome: 'Qué bueno verte por aquí otra vez.',
    cycleDay: 'Día',
    cycleOf: 'de tu ciclo',
    nextPeriod: 'próxima menstruación en',
    days: 'días',
    fertilePhase: 'Fase fértil',
    articles: 'Contenidos para ti',
    readMin: 'min de lectura',
    badgeNew: 'Nuevo',
    badgeRecommended: 'Recomendado',
    noArticles: 'Aún no hay artículos para los temas que elegiste. Puedes cambiar los filtros en Configuración.',
    seeAll: 'Ver todo',
    prevArticles: 'Anteriores',
    nextArticles: 'Siguientes',
    community: 'Comunidad',
    share: 'Comparte algo con la comunidad...',
    questions: 'Dudas',
    guest: 'visitante',
  },
  en: {
    campaign: 'Campaign',
    campaignImageLink: 'View image',
    today: 'Today',
    hello: 'Hello',
    welcome: 'Good to see you again.',
    cycleDay: 'Day',
    cycleOf: 'of your cycle',
    nextPeriod: 'next period in',
    days: 'days',
    fertilePhase: 'Fertile phase',
    articles: 'Content for you',
    readMin: 'min read',
    badgeNew: 'New',
    badgeRecommended: 'Recommended',
    noArticles: 'There are no articles for your chosen topics yet. You can change the filters in Settings.',
    seeAll: 'See all',
    prevArticles: 'Previous',
    nextArticles: 'Next',
    community: 'Community',
    share: 'Share something with the community...',
    questions: 'Questions',
    guest: 'guest',
  },
};

function formatarDataDeHoje(idioma = 'pt-BR') {
  const hoje = new Date();
  const meses = MESES[idioma] || MESES['pt-BR'];

  if (idioma === 'en') {
    return `${meses[hoje.getMonth()]} ${hoje.getDate()}`;
  }

  if (idioma === 'es') {
    return `${hoje.getDate()} de ${meses[hoje.getMonth()]}`;
  }

  return `${hoje.getDate()} de ${meses[hoje.getMonth()]}`;
}

const UM_DIA = 86400000;

export default function Home() {
  const { colors, dark, preferences } = usePreferences();
  const navigation = useNavigation();
  const { user, isGuest } = useAuth();
  const { width } = useWindowDimensions();
  const idioma = preferences.idiomaUsuario || 'pt-BR';
  const strings = HOME_TEXTS[idioma] || HOME_TEXTS['pt-BR'];
  const [fontsLoaded] = useFonts({
    BricolageGrotesque_400Regular,
    BricolageGrotesque_500Medium,
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    Nunito_400Regular,
  });
  // Preserva a sobreposição do card, mas expande o cabeçalho quando o texto quebra.
  const cardOverlap = (width * 114) / 412;
  const baseHeaderHeight = (width * 307) / 412;
  const [headerContentHeight, setHeaderContentHeight] = useState(0);
  const headerHeight = Math.max(baseHeaderHeight, headerContentHeight + cardOverlap + 20);
  const [paginaArtigos, setPaginaArtigos] = useState(1);
  const carrosselRef = useRef(null);
  const [campanhaIndex, setCampanhaIndex] = useState(0);
  const feed = useRecurso('/feed', { page: paginaArtigos });
  const campanhas = useRecurso('/campanhas');
  const recarregarCampanhas = campanhas.recarregar;
  useFocusEffect(useCallback(() => {
    const assinatura = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') recarregarCampanhas();
    });
    const intervalo = setInterval(() => {
      if (AppState.currentState === 'active') recarregarCampanhas();
    }, 60000);
    return () => {
      assinatura.remove();
      clearInterval(intervalo);
    };
  }, [recarregarCampanhas]));
  const comunidade = useRecurso('/comunidade/publicacoes', { page: 1, porPagina: 2 }, !!user);
  // A paginação pertence à API: a Home exibe uma única página de até quatro itens.
  const artigos = (feed.dados?.itens || []).slice(0, 4).map((item) => ({
    ...item,
    badge: item.recomendado ? strings.badgeRecommended : (TIPOS[item.tipo] || strings.badgeNew),
    badgeBg: item.recomendado ? '#E1F0E3' : '#E4E6F8',
    badgeColor: item.recomendado ? '#3F7A4A' : '#5A5FB0',
    title: item.titulo,
    meta: [item.tempoLeituraMinutos ? `${item.tempoLeituraMinutos} ${strings.readMin}` : null, item.categoria].filter(Boolean).join(' · '),
  }));
  const totalPaginas = feed.dados?.ultimaPagina || 1;
  const paginaAtual = feed.dados?.pagina || paginaArtigos;
  const artigosDaPagina = artigos;
  const abrirComunidade = (destino = 'Comunidade') => navigation.navigate(user ? destino : 'Login');
  const atualizarHome = () => { feed.recarregar(); campanhas.recarregar(); if (user) comunidade.recarregar(); };

  const hojeCampanhas = new Date().toISOString().slice(0, 10);
  const campanhasExibidas = (campanhas.dados?.itens || []).filter(
    (campanha) => campanha.dataInicio <= hojeCampanhas && campanha.dataFim >= hojeCampanhas
  );
  // Carrossel de campanhas: uma campanha por "página", ocupando a largura toda, com bolinhas e setas.
  const larguraConteudo = width - 32;
  const larguraCampanha = larguraConteudo;
  const totalCampanhas = campanhasExibidas.length;
  const campanhaAtiva = Math.min(campanhaIndex, Math.max(totalCampanhas - 1, 0));
  const irParaCampanha = (indice) => {
    const alvo = Math.max(0, Math.min(indice, totalCampanhas - 1));
    carrosselRef.current?.scrollTo({ x: alvo * larguraCampanha, animated: true });
    setCampanhaIndex(alvo);
  };
  const mesesIdioma = MESES[idioma] || MESES['pt-BR'];

  // "Campanhas e conteúdos novos": avisa dentro do app quando algo novo é publicado.
  const avisarCampanhas = !!preferences?.preferenciasNotificacaoUsuario?.campanhas;
  const donoNovidades = user && !isGuest ? String(user.codUsuario ?? user.id) : 'guest';
  const assinaturaNovidades = [
    campanhasExibidas.map((c) => c.id).join(','),
    (feed.dados?.itens || []).map((i) => i.id).join(','),
  ].join('|');
  useEffect(() => {
    if (assinaturaNovidades === '|') return;
    avisarNovidades({
      dono: donoNovidades,
      idioma,
      ativo: avisarCampanhas,
      campanhas: campanhasExibidas,
      conteudos: feed.dados?.itens || [],
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assinaturaNovidades, avisarCampanhas, donoNovidades]);

  function rotuloCampanha(c) {
    const inicio = c.dataInicio ? new Date(`${c.dataInicio}T12:00:00`) : null;
    const valida = inicio && !Number.isNaN(inicio.getTime());
    if (valida && Date.now() - inicio.getTime() <= 7 * UM_DIA) return { texto: strings.badgeNew, novo: true };
    const mes = mesesIdioma[(valida ? inicio : new Date()).getMonth()];
    return { texto: `${strings.campaign} · ${mes}`, novo: false };
  }

  const greetingName = user?.nomeUsuario || user?.nome || (isGuest ? strings.guest : strings.guest);
  const dataHoje = formatarDataDeHoje(idioma);
 
  function handleTabPress(tab) {
    if (tab.route === 'Home') {
      navigation.navigate('Home');
    } else if (tab.route === 'Diario') {
      navigation.navigate('Diario');
    } else if (tab.route === 'MapaSUS') {
      navigation.navigate('MapaSUS');
    } else if (tab.route === 'Perfil') {
      navigation.navigate('Perfil', { id: user?.codUsuario ?? user?.id });
    } else if (tab.route === 'ServicosSUS') {
      navigation.navigate('ServicosSUS');
    } else if (tab.route === 'Comunidade') {
      navigation.navigate('Comunidade');
    }
  }
 
  if (!fontsLoaded) return null;
 
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={feed.carregando && !!feed.dados} onRefresh={atualizarHome} tintColor={colors.wine} />}
      >
        <ImageBackground
          source={dark ? require('../../assets/homeheader-escuro.png') : require('../../assets/homeheader.png')}
          style={[styles.header, { height: headerHeight }]}
          resizeMode="stretch"
        >
          <View
            style={styles.headerContent}
            onLayout={(event) => {
              const measuredHeight = event.nativeEvent.layout.height;
              setHeaderContentHeight((currentHeight) =>
                Math.abs(currentHeight - measuredHeight) > 0.5 ? measuredHeight : currentHeight
              );
            }}
          >
            <View style={styles.headerTopRow}>
              <ScaledText style={styles.headerDate}>{strings.today} · {dataHoje}</ScaledText>
              <TouchableOpacity
                style={styles.settingsButton}
                onPress={() => navigation.navigate('Configuracoes')}
                accessibilityRole="button"
                accessibilityLabel="Configurações"
              >
                <Ionicons name="settings-outline" size={20} color={COLORS.white} />
              </TouchableOpacity>
            </View>

            <ScaledText style={styles.headerGreeting}>{strings.hello}, {greetingName}!</ScaledText>
            <ScaledText style={styles.headerSubtitle}>{strings.welcome}</ScaledText>
          </View>
        </ImageBackground>
 
        <View style={[styles.content, { marginTop: -cardOverlap }]}>
          {/* O diário é a origem dos registros pessoais do ciclo. */}
          <TouchableOpacity onPress={() => navigation.navigate('Diario')} accessibilityRole="button" style={[styles.cycleCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.cycleRingWrapper}><Ionicons name="calendar-outline" size={30} color={colors.wine} /></View>
            <View style={styles.cycleTexts}>
              <ScaledText style={[styles.cycleTitle, { color: colors.text }]}>Acompanhe seu ciclo</ScaledText>
              <ScaledText style={[styles.cycleSubtitle, { color: colors.muted }]}>Registre seus sintomas e datas no Diário de Saúde.</ScaledText>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.cycleCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border
              }
            ]}
            onPress={() => navigation.navigate('Trilhas')}
            accessibilityRole="button"
            accessibilityLabel="Acessar trilha de aprendizagem"
            activeOpacity={0.8}
          >
            <View style={styles.cycleRingWrapper}>
              <Ionicons name="school-outline" size={30} color={colors.wine} />
            </View>

            <View style={styles.cycleTexts}>
              <ScaledText style={[styles.cycleTitle, { color: colors.text }]}>
                Minha trilha de aprendizagem
              </ScaledText>

              <ScaledText style={[styles.cycleSubtitle, { color: colors.muted }]}>
                Continue aprendendo e acompanhe seu progresso.
              </ScaledText>
            </View>

            <Ionicons name="chevron-forward" size={20} color={colors.wine} />
          </TouchableOpacity>

          {/* CAMPANHAS (publicadas pelo administrador) */}
          {totalCampanhas > 0 && (
            <View style={styles.campanhasWrapper}>
              <ScrollView
                ref={carrosselRef}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                decelerationRate="fast"
                scrollEventThrottle={16}
                onMomentumScrollEnd={(event) => {
                  const indice = Math.round(event.nativeEvent.contentOffset.x / larguraCampanha);
                  setCampanhaIndex(indice);
                }}
                style={{ width: larguraCampanha, flexGrow: 0 }}
              >
                {campanhasExibidas.map((c, i) => {
                  const rotulo = rotuloCampanha(c);
                  const fundo = i % 2 === 0 ? (dark ? '#4D2733' : '#FBD3DC') : (dark ? '#35202A' : '#FDE9EE');
                  const Wrapper = c.link ? TouchableOpacity : View;
                  return (
                    <View key={String(c.id)} style={{ width: larguraCampanha, paddingBottom: 8 }}>
                      <Wrapper
                        style={[styles.campanhaCard, { backgroundColor: fundo, borderColor: colors.border }]}
                        {...(c.link ? {
                          activeOpacity: 0.85,
                          onPress: () => Linking.openURL(c.link).catch(() => mostrarAviso('Link indisponível', 'Não foi possível abrir o link da campanha.')),
                          accessibilityRole: 'link',
                        } : {})}
                      >
                        <View style={styles.campanhaLinha}>
                          <View style={styles.campanhaTextos}>
                            <View style={[styles.campanhaTag, rotulo.novo && { backgroundColor: dark ? '#6B3446' : '#FFD9E2' }]}>
                              <ScaledText style={[styles.campanhaTagText, { color: colors.accent }]}>{rotulo.texto}</ScaledText>
                            </View>
                            <ScaledText numberOfLines={2} style={[styles.campanhaTitulo, { color: colors.text }]}>{c.titulo}</ScaledText>
                            {!!c.descricao && (
                              <ScaledText numberOfLines={2} style={[styles.campanhaDescricao, { color: colors.muted }]}>{c.descricao}</ScaledText>
                            )}
                            {!!c.link && !!c.chamada && (
                              <ScaledText numberOfLines={1} style={[styles.campanhaChamada, { color: colors.accent }]}>{c.chamada}</ScaledText>
                            )}
                          </View>
                          <ImagemCampanha uri={c.imagem} />
                        </View>
                      </Wrapper>
                    </View>
                  );
                })}
              </ScrollView>

              {totalCampanhas > 1 && (
                <View style={styles.campanhaControles}>
                  <TouchableOpacity
                    style={[styles.campanhaSeta, campanhaAtiva <= 0 && styles.campanhaSetaOff]}
                    onPress={() => irParaCampanha(campanhaAtiva - 1)}
                    disabled={campanhaAtiva <= 0}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityRole="button"
                    accessibilityLabel="Campanha anterior"
                  >
                    <Ionicons name="chevron-back" size={16} color={colors.wine} />
                  </TouchableOpacity>

                  <View style={styles.campanhaDots}>
                    {campanhasExibidas.map((c, i) => (
                      <TouchableOpacity
                        key={String(c.id)}
                        onPress={() => irParaCampanha(i)}
                        hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
                        accessibilityRole="button"
                        accessibilityLabel={`Ir para a campanha ${i + 1} de ${totalCampanhas}`}
                        style={[
                          styles.campanhaDot,
                          { backgroundColor: i === campanhaAtiva ? colors.wine : colors.border },
                          i === campanhaAtiva && styles.campanhaDotAtivo,
                        ]}
                      />
                    ))}
                  </View>

                  <TouchableOpacity
                    style={[styles.campanhaSeta, campanhaAtiva >= totalCampanhas - 1 && styles.campanhaSetaOff]}
                    onPress={() => irParaCampanha(campanhaAtiva + 1)}
                    disabled={campanhaAtiva >= totalCampanhas - 1}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityRole="button"
                    accessibilityLabel="Próxima campanha"
                  >
                    <Ionicons name="chevron-forward" size={16} color={colors.wine} />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          {/* ARTIGOS */}
          <View style={styles.sectionHeaderRow}>
            <ScaledText style={[styles.sectionTitle, { color: colors.text }]}>{strings.articles}</ScaledText>
            <TouchableOpacity onPress={() => navigation.navigate('Catalogo')} accessibilityRole="button">
              <ScaledText style={[styles.linkText, { color: colors.wine }]}>{strings.seeAll}</ScaledText>
            </TouchableOpacity>
          </View>
 
          <View style={[styles.forYouCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Estado recurso={feed} />
            {!feed.carregando && !feed.erro && artigos.length === 0 && (
              <ScaledText style={[styles.forYouMeta, { color: colors.muted, padding: 16 }]}>{strings.noArticles}</ScaledText>
            )}
            {artigosDaPagina.map((item, index) => (
              <TouchableOpacity
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={`Abrir ${item.title}`}
                onPress={() => navigation.navigate('Conteudo', { id: item.id })}
                style={[styles.forYouRow, index > 0 && [styles.forYouRowDivider, { borderTopColor: colors.border }]]}
              >
                <MiniaturaConteudo uri={item.capa} />
                <View style={styles.forYouTexts}>
                  <View style={[styles.badge, { backgroundColor: item.badgeBg }]}>
                    <ScaledText style={[styles.badgeText, { color: item.badgeColor }]}>{item.badge}</ScaledText>
                  </View>
                  <ScaledText style={[styles.forYouTitle, { color: colors.text }]}>{item.title}</ScaledText>
                  <ScaledText style={[styles.forYouMeta, { color: colors.muted }]}>{item.meta}</ScaledText>
                </View>
              </TouchableOpacity>
            ))}

            {(totalPaginas > 1 || paginaAtual > 1) && (
              <View style={[styles.pagerRow, { borderTopColor: colors.border }]}>
                <TouchableOpacity
                  style={[styles.pagerButton, paginaAtual <= 1 && styles.pagerButtonOff]}
                  onPress={() => setPaginaArtigos(paginaAtual - 1)}
                  disabled={paginaAtual <= 1 || feed.carregando}
                  accessibilityRole="button"
                  accessibilityLabel={strings.prevArticles}
                >
                  <Ionicons name="chevron-back" size={14} color={colors.wine} />
                  <ScaledText style={[styles.pagerText, { color: colors.wine }]}>{strings.prevArticles}</ScaledText>
                </TouchableOpacity>

                <ScaledText style={[styles.pagerCount, { color: colors.muted }]}>{paginaAtual > totalPaginas ? `Página ${paginaAtual}` : `${paginaAtual} / ${totalPaginas}`}</ScaledText>

                <TouchableOpacity
                  style={[styles.pagerButton, paginaAtual >= totalPaginas && styles.pagerButtonOff]}
                  onPress={() => setPaginaArtigos(paginaAtual + 1)}
                  disabled={paginaAtual >= totalPaginas || feed.carregando}
                  accessibilityRole="button"
                  accessibilityLabel={strings.nextArticles}
                >
                  <ScaledText style={[styles.pagerText, { color: colors.wine }]}>{strings.nextArticles}</ScaledText>
                  <Ionicons name="chevron-forward" size={14} color={colors.wine} />
                </TouchableOpacity>
              </View>
            )}
          </View>
 
          {/* A comunidade falha e recarrega independentemente do feed. */}
          <View style={[styles.sectionHeaderRow, styles.communityHeader]}>
            <ScaledText style={[styles.sectionTitle, { color: colors.text }]}>{strings.community}</ScaledText>
            <TouchableOpacity onPress={() => navigation.navigate('Comunidade')} accessibilityRole="button"><ScaledText style={[styles.linkText, { color: colors.wine }]}>{strings.seeAll}</ScaledText></TouchableOpacity>
          </View>
          <TouchableOpacity style={[styles.composerCard, { backgroundColor: colors.card, borderColor: colors.border }]} activeOpacity={0.8} onPress={() => abrirComunidade('NovaPublicacao')} accessibilityRole="button" accessibilityLabel={strings.share}>
            <View style={[styles.avatar, { backgroundColor: colors.iconBg }]}><Ionicons name="person" size={18} color={colors.wine} /></View>
            <ScaledText style={[styles.composerText, { color: colors.muted }]}>{user ? strings.share : 'Entre para participar da comunidade'}</ScaledText>
            <Ionicons name="add" size={20} color={colors.wine} />
          </TouchableOpacity>
          {user && <Estado recurso={comunidade} vazio={comunidade.dados && !comunidade.dados.itens?.length ? 'Ainda não há publicações para mostrar.' : ''} />}
          {(comunidade.dados?.itens || []).map((thread) => (
            <TouchableOpacity key={thread.id} accessibilityRole="button" onPress={() => navigation.navigate('Publicacao', { id: thread.id })} style={[styles.threadCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.threadHeaderRow}>
                <View style={[styles.avatar, { backgroundColor: colors.iconBg }]}><Ionicons name="person" size={18} color={colors.wine} /></View>
                <View style={styles.threadAuthorBlock}>
                  <ScaledText style={[styles.threadAuthor, { color: colors.text }]}>{thread.autor?.nome || 'Participante'}</ScaledText>
                  <ScaledText style={[styles.threadTime, { color: colors.muted }]}>{[dataLegivel(thread.publicadoEm), thread.categoria].filter(Boolean).join(' · ')}</ScaledText>
                </View>
              </View>
              <ScaledText style={[styles.threadMessage, { color: colors.text }]}>{thread.texto}</ScaledText>
              <View style={styles.threadActionsRow}>
                <View style={styles.threadAction}><Ionicons name="heart-outline" size={16} color={colors.muted} /><ScaledText style={[styles.threadActionText, { color: colors.muted }]}>{thread.quantidadeApoios}</ScaledText></View>
                <View style={styles.threadAction}><Ionicons name="chatbubble-outline" size={16} color={colors.muted} /><ScaledText style={[styles.threadActionText, { color: colors.muted }]}>{thread.quantidadeComentarios}</ScaledText></View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
 
      <AppTabBar
        image={require('../../assets/homefooter.png')}
        tabs={TABS}
        activeKey="Home"
        onTabPress={handleTabPress}
      />
    </SafeAreaView>
  );
}
 
const cardShadow = {
  shadowColor: '#A81D37',
  shadowOpacity: 0.12,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
};
 
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
 
  /* Header */
  header: {
    width: '100%',
  },
  headerContent: {
    paddingHorizontal: 24,
    paddingTop: 44,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerDate: {
    color: COLORS.white,
    fontSize: 12,
    fontFamily: FONT.bold,
  },
  settingsButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerGreeting: {
    fontSize: 30,
    fontFamily: FONT.extrabold,
    color: COLORS.white,
    marginTop: 12,
  },
  headerSubtitle: {
    fontFamily: FONT.regular,
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 8,
  },
 
  content: {
    paddingHorizontal: 16,
  },
 
  /* Card do ciclo */
  cycleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 28,
    ...cardShadow,
  },
  cycleRingWrapper: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  cycleRing: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 24,
    borderWidth: 4,
    borderColor: COLORS.wine,
    borderLeftColor: '#F3D3DA',
    transform: [{ rotate: '-20deg' }],
  },
  cycleDay: {
    fontSize: 18,
    fontFamily: FONT.extrabold,
    color: COLORS.ink,
  },
  cycleTexts: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
  },
  cycleTitle: {
    fontSize: 14,
    fontFamily: FONT.bold,
    color: COLORS.ink,
    marginBottom: 4,
    flexShrink: 1,
  },
  cycleSubtitle: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.muted,
    flexShrink: 1,
  },
 
  /* Campanhas */
  campanhasWrapper: {
    marginBottom: 28,
  },
  campanhaCard: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden',
    ...cardShadow,
  },
  campanhaTag: {
    alignSelf: 'flex-start',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginBottom: 12,
  },
  campanhaTagText: {
    fontSize: 12,
    fontFamily: FONT.bold,
  },
  campanhaLinha: {
    flexDirection: 'row',
    height: 160,
  },
  campanhaTextos: {
    flex: 1,
    minWidth: 0,
    padding: 14,
    justifyContent: 'center',
  },
  // A imagem preenche toda a metade direita do card (de ponta a ponta), sem sobras.
  campanhaImagem: {
    width: '45%',
    height: '100%',
  },
  campanhaControles: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    marginTop: 6,
  },
  campanhaSeta: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  campanhaSetaOff: { opacity: 0.35 },
  campanhaDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  campanhaDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  campanhaDotAtivo: {
    width: 20,
  },
  campanhaChamada: {
    marginTop: 10,
    fontSize: 13,
    fontFamily: FONT.bold,
  },
  campanhaTitulo: {
    fontSize: 19,
    lineHeight: 24,
    fontFamily: FONT.extrabold,
  },
  campanhaDescricao: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: FONT.regular,
    marginTop: 4,
  },

  /* Seções */
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  communityHeader: {
    marginTop: 28,
  },
  sectionTitle: {
    fontSize: 21,
    fontFamily: FONT.extrabold,
    color: COLORS.ink,
  },
  linkText: {
    fontSize: 12,
    fontFamily: FONT.bold,
  },
 
  /* Artigos */
  forYouCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...cardShadow,
  },
  forYouRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  forYouRowDivider: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  forYouThumb: {
    width: 56,
    height: 56,
    borderRadius: 12,
    marginRight: 12,
  },
  forYouTexts: {
    flex: 1,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    marginBottom: 6,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: FONT.semibold,
  },
  forYouTitle: {
    fontSize: 14,
    fontFamily: FONT.extrabold,
    marginBottom: 4,
  },
  forYouMeta: {
    fontFamily: FONT.regular,
    fontSize: 11,
  },
 
  pagerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  pagerButton: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4 },
  pagerButtonOff: { opacity: 0.35 },
  pagerText: { fontSize: 12, fontFamily: FONT.bold },
  pagerCount: { fontSize: 12, fontFamily: FONT.semibold },

  /* Comunidade */
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#C9A4AC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  composerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 14,
    ...cardShadow,
  },
  composerText: {
    fontFamily: FONT.regular,
    flex: 1,
    fontSize: 13,
    color: COLORS.muted,
  },
  threadCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 14,
  },
  threadHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  threadAuthorBlock: {
    flex: 1,
  },
  threadAuthor: {
    fontFamily: FONT.extrabold,
    fontSize: 14,
    color: COLORS.ink,
  },
  threadTime: {
    fontFamily: FONT.regular,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
  },
  threadMessage: {
    fontFamily: FONT.comment,
    fontSize: 13,
    color: COLORS.ink,
    lineHeight: 19,
    marginBottom: 14,
  },
  threadActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  threadAction: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  threadActionText: {
    fontFamily: FONT.regular,
    fontSize: 12,
    color: COLORS.muted,
    marginLeft: 8,
  },
 
});