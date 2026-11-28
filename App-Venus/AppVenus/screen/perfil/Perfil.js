import { Text as ScaledText } from '../../context/ScaledText';
import React, { useEffect, useState } from "react";

import {
  View,
  TouchableOpacity,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Image,
  ImageBackground,
  SafeAreaView,
  Platform,
  StatusBar,
  useWindowDimensions,
} from "react-native";

import { useRecurso } from "../aprender/conteudos";
import { Estado, Botao, PrecisaLogin } from "../aprender/Componentes";
import { useUsuarioExibicao } from "../../context/AuthContext";
import { usePreferences } from "../../context/PreferencesContext";
import { Ionicons } from "@expo/vector-icons";
import {
  useFonts,
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
} from "@expo-google-fonts/bricolage-grotesque";
import {
  Nunito_400Regular,
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
} from "@expo-google-fonts/nunito";
import { urlFoto } from "../utils/fotoPerfil";
import AppTabBar from "../themes/AppTabBar";



const PROFILE_TEXTS = {
  'pt-BR': {
    loading: 'Carregando perfil...',
    notFound: 'Usuário não encontrado.',
    errorLoad: 'Não foi possível carregar o perfil.',
    errorTitle: 'Erro',
    edit: 'Editar perfil',
    saved: 'Meus salvos',
    seeAll: 'Ver tudo',
    preferences: 'Preferências',
    bio: 'Aqui pra aprender e apoiar outras mulheres.',
    stats: [
      { key: 'salvos', label: 'Salvos' },
      { key: 'publicacoes', label: 'Publicações' },
      { key: 'conquistas', label: 'Conquistas' },
    ],
    prefLabels: {
      diario: 'Meu Diário de Saúde',
      filtros: 'Filtros de interesse',
      notificacoes: 'Notificações',
      configuracoes: 'Configurações',
    },
    myLabels: {
      avaliacoes: 'Minhas avaliações',
      trilhas: 'Minhas trilhas',
      conquistas: 'Minhas conquistas',
    },
    prefSubtitles: {
      filtros: 'Personalize seu feed',
    },
    tag: {
      duvidas: 'Dúvidas',
      desabafo: 'Desabafo',
    },
  },
  es: {
    loading: 'Cargando perfil...',
    notFound: 'Usuario no encontrado.',
    errorLoad: 'No se pudo cargar el perfil.',
    errorTitle: 'Error',
    edit: 'Editar perfil',
    saved: 'Guardados',
    seeAll: 'Ver todo',
    preferences: 'Preferencias',
    bio: 'Aquí para aprender y apoyar a otras mujeres.',
    stats: [
      { key: 'salvos', label: 'Guardados' },
      { key: 'publicacoes', label: 'Publicaciones' },
      { key: 'conquistas', label: 'Conquistas' },
    ],
    prefLabels: {
      diario: 'Mi Diario de Salud',
      filtros: 'Filtros de interés',
      notificacoes: 'Notificaciones',
      configuracoes: 'Configuración',
    },
    myLabels: {
      avaliacoes: 'Mis evaluaciones',
      trilhas: 'Mis rutas',
      conquistas: 'Mis logros',
    },
    prefSubtitles: {
      filtros: 'Personaliza tu feed',
    },
    tag: {
      duvidas: 'Dudas',
      desabafo: 'Desahogo',
    },
  },
  en: {
    loading: 'Loading profile...',
    notFound: 'User not found.',
    errorLoad: 'Could not load profile.',
    errorTitle: 'Error',
    edit: 'Edit profile',
    saved: 'Saved',
    seeAll: 'See all',
    preferences: 'Preferences',
    bio: 'Here to learn and support other women.',
    stats: [
      { key: 'salvos', label: 'Saved' },
      { key: 'publicacoes', label: 'Posts' },
      { key: 'conquistas', label: 'Achievements' },
    ],
    prefLabels: {
      diario: 'My Health Journal',
      filtros: 'Interest filters',
      notificacoes: 'Notifications',
      configuracoes: 'Settings',
    },
    myLabels: {
      avaliacoes: 'My reviews',
      trilhas: 'My paths',
      conquistas: 'My achievements',
    },
    prefSubtitles: {
      filtros: 'Customize your feed',
    },
    tag: {
      duvidas: 'Questions',
      desabafo: 'Vent',
    },
  },
};

const FONT = {
  titleBold: "BricolageGrotesque_700Bold",
  titleExtra: "BricolageGrotesque_800ExtraBold",
  regular: "Nunito_400Regular",
  medium: "Nunito_500Medium",
  semibold: "Nunito_600SemiBold",
  bold: "Nunito_700Bold",
};

const COLORS = {
  background: "#FFF8F4",
  wine: "#AA1B31",
  ink: "#3A1620",
  muted: "#9A7984",
  mutedDark: "#7A5560",
  border: "#F0DCE0",
  white: "#FFFFFF",
  iconBox: "#FCE9EE",
};

const PREFERENCIAS = [
  {
    key: "diario",
    image: require("../../assets/perfildiario.png"),
    size: [17, 17],
    labelKey: "diario",
    route: "Diario",
  },
  {
    key: "filtros",
    image: require("../../assets/perfilfiltros.png"),
    size: [17, 15],
    labelKey: "filtros",
    subtitleKey: "filtros",
    route: "FiltrosInteresse",
  },
  {
    key: "notificacoes",
    image: require("../../assets/perfilnotificacoes.png"),
    size: [17, 17],
    labelKey: "notificacoes",
    route: "Notificacoes",
  },
  {
    key: "configuracoes",
    image: require("../../assets/perfilconfiguracoes.png"),
    size: [17, 18],
    labelKey: "configuracoes",
    route: "Configuracoes",
  },
];

const MINHA_AREA = [
  { key: "avaliacoes", icon: "star-outline", labelKey: "avaliacoes", route: "MinhasAvaliacoes" },
  { key: "trilhas", icon: "map-outline", labelKey: "trilhas", route: "Trilhas" },
  { key: "conquistas", icon: "trophy-outline", labelKey: "conquistas", route: "Conquistas" },
];

// áreas clicáveis sobre a imagem do rodapé (larguras proporcionais)
const TABS = [
  { key: "Home", label: "Home", icon: "home-outline", flex: 62, route: "Home" },
  { key: "Diario", label: "Diário", icon: "calendar-outline", flex: 58, route: "Diario" },
  { key: "Mapa", label: "Mapa", icon: "location-outline", flex: 69, route: "MapaSUS" },
  { key: 'Servicos', label: 'Serviços', icon: 'sparkles-outline', flex: 79, route: 'ServicosSUS' },
  { key: "Comunidade", label: "Comunidade", icon: "people-outline", flex: 76, route: "Comunidade" },
  { key: "Perfil", label: "Perfil", icon: "person-outline", flex: 68, route: null },
];

export default function Perfil({ route, navigation }) {

  const user = useUsuarioExibicao();
  const { colors, dark, preferences, fontScale } = usePreferences();
  const idioma = preferences.idiomaUsuario || 'pt-BR';
  const strings = PROFILE_TEXTS[idioma] || PROFILE_TEXTS['pt-BR'];
  const perfil = useRecurso('/me', {}, !!user);
  const salvos = useRecurso('/salvos', { page: 1, porPagina: 3 }, !!user);
  const publicacoes = useRecurso('/comunidade/minhas-publicacoes', { page: 1, porPagina: 2 }, !!user);
  const conquistas = useRecurso('/conquistas', { page: 1, porPagina: 1 }, !!user);
  const usuario = perfil.dados?.usuario || user;
  const [fotoFalhou, setFotoFalhou] = useState(false);
  useEffect(() => { setFotoFalhou(false); }, [usuario?.fotoPerfilUsuario, user?.fotoPerfilUsuario]);
  const { width } = useWindowDimensions();

  const [fontsLoaded] = useFonts({
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    Nunito_400Regular,
    Nunito_500Medium,
    Nunito_600SemiBold,
    Nunito_700Bold,
  });

  if (!fontsLoaded) return null;
  if (!user) return <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}><View style={{ padding: 20 }}><PrecisaLogin navigation={navigation} mensagem="Entre para acessar seu perfil, salvos e progresso." /><Botao texto="Voltar à Home" secundario onPress={() => navigation.navigate('Home')} /></View></SafeAreaView>;

  const dados = usuario;
  const nome = dados?.nomeUsuario || "";
  const fotoPerfilAtual = dados?.fotoPerfilUsuario;
  const fotoPerfilUrl = urlFoto(fotoPerfilAtual);
  const fotoPerfilFonte = fotoPerfilUrl;
  const inicial = (nome.trim().charAt(0) || "A").toUpperCase();
  const stats = [
    { key: 'salvos', valor: salvos.dados?.total ?? '—' },
    { key: 'publicacoes', valor: publicacoes.dados?.total ?? '—' },
    { key: 'conquistas', valor: conquistas.dados?.total ?? '—' },
  ].map((item) => ({ ...item, label: strings.stats.find((entry) => entry.key === item.key)?.label || item.key }));
  const atualizar = () => { perfil.recarregar(); salvos.recarregar(); publicacoes.recarregar(); conquistas.recarregar(); };
  const preferencias = PREFERENCIAS.map((item) => ({
    ...item,
    label: strings.prefLabels[item.labelKey],
    subtitle: item.subtitleKey ? strings.prefSubtitles[item.subtitleKey] : null,
  }));

  const minhaArea = MINHA_AREA.map((item) => ({
    ...item,
    label: strings.myLabels[item.labelKey],
  }));

  // Linhas no formato "Preferências" (usado nos dois cards)
  const renderLinhas = (lista) => lista.map((item, index) => (
    <TouchableOpacity
      key={item.key}
      style={[styles.prefRow, index > 0 && [styles.prefRowDivider, { borderTopColor: colors.border }]]}
      activeOpacity={0.7}
      onPress={() => item.route && navigation.navigate(item.route)}
      accessibilityRole="button"
      accessibilityLabel={item.label}
    >
      <View style={[styles.prefIconBox, { backgroundColor: colors.iconBg }]}>
        {item.image ? (
          <Image
            source={item.image}
            style={{ width: item.size[0], height: item.size[1] }}
            resizeMode="contain"
          />
        ) : (
          <Ionicons name={item.icon} size={18} color={colors.wine} />
        )}
      </View>

      <View style={styles.prefTexts}>
        <ScaledText style={[styles.prefLabel, { color: colors.text }]}>{item.label}</ScaledText>
        {item.subtitle ? (
          <ScaledText style={[styles.prefSubtitle, { color: colors.muted }]}>{item.subtitle}</ScaledText>
        ) : null}
      </View>

      <Ionicons name="chevron-forward" size={16} color={colors.wine} />
    </TouchableOpacity>
  ));

  // Ajusta o espaço conforme o texto: fontes menores aproximam o card, maiores
  // reservam mais área para o nome e a bio.
  const overlapRatio = 0.26 - ((fontScale - 0.9) / 0.25) * 0.09;
  const cardOverlap = width * Math.min(0.26, Math.max(0.17, overlapRatio));
  const topInset = Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0;

  const editarPerfil = () => { if (!dados?.codUsuario) return Alert.alert("Perfil", strings.errorLoad); navigation.navigate("EditarPerfil", { id: dados.codUsuario }); };

  return (

    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={perfil.carregando && !!perfil.dados} onRefresh={atualizar} tintColor={colors.wine} />}
      >

        {/* HEADER */}
        <ImageBackground
          source={dark ? require('../../assets/homeheader-escuro.png') : require('../../assets/homeheader.png')}
          style={[styles.header, { paddingTop: 15 + topInset, paddingBottom: cardOverlap + 12 }]}
          resizeMode="stretch"
        >

          <View style={styles.avatar}>
            {fotoPerfilAtual && !fotoFalhou ? (
              <Image
                key={fotoPerfilFonte}
                source={{ uri: fotoPerfilFonte }}
                style={styles.avatarImage}
                resizeMode="cover"
                onError={(error) => {
                  console.error("Falha ao carregar foto de perfil:", {
                    uri: fotoPerfilFonte,
                    error: error.nativeEvent?.error,
                  });
                  setFotoFalhou(true);
                }}
              />
            ) : (
              <ScaledText style={styles.avatarLetter}>{inicial}</ScaledText>
            )}
          </View>

          <ScaledText style={styles.name}>{nome}</ScaledText>
          {!!dados.bioUsuario && <ScaledText style={styles.bio}>{dados.bioUsuario}</ScaledText>}

          <TouchableOpacity
            style={[styles.editButton, { top: 18 + topInset }]}
            onPress={editarPerfil}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={strings.edit}
          >
            <Image
              source={require("../../assets/perfileditar.png")}
              style={styles.editIcon}
            />
          </TouchableOpacity>

        </ImageBackground>

        <View style={[styles.content, { marginTop: -cardOverlap }]}>

          <Estado recurso={perfil} />
          {/* NÚMEROS */}
          <View style={[styles.statsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {stats.map((item, index) => (
              <React.Fragment key={item.key}>
                {index > 0 && <View style={[styles.statsDivider, { backgroundColor: colors.border }]} />}
                <View style={styles.statItem}>
                  <ScaledText style={[styles.statValue, { color: colors.text }]}>{item.valor}</ScaledText>
                  <ScaledText style={[styles.statLabel, { color: colors.muted }]}>{item.label}</ScaledText>
                </View>
              </React.Fragment>
            ))}
          </View>

          {/* MEUS SALVOS */}
          <View style={styles.sectionHeaderRow}>
            <ScaledText style={[styles.sectionTitle, { color: colors.text }]}>{strings.saved}</ScaledText>
            <TouchableOpacity onPress={() => navigation.navigate("Salvos")} accessibilityRole="button">
              <ScaledText style={[styles.linkText, { color: colors.wine }]}>{strings.seeAll}</ScaledText>
            </TouchableOpacity>
          </View>
          <Estado recurso={salvos} vazio={salvos.dados && !salvos.dados.itens?.length ? "Você ainda não salvou conteúdos." : ""} />

        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.savedList}
        >
          {(salvos.dados?.itens || []).map((item) => (
            <TouchableOpacity key={item.id} style={styles.savedItem} activeOpacity={0.8} accessibilityRole="button" onPress={() => navigation.navigate('Conteudo', { id: item.id })}>
              <View style={[styles.savedCard, { backgroundColor: colors.iconBg, alignItems: 'center', justifyContent: 'center' }]}>
                {item.capa ? <Image source={{ uri: item.capa }} style={{ width: '100%', height: '100%' }} resizeMode="cover" /> : <Ionicons name="book-outline" size={30} color={colors.wine} />}
              </View>
              <ScaledText style={[styles.savedTitle, { color: colors.text }]} numberOfLines={2}>{item.titulo}</ScaledText>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.content}>

          {/* MINHAS AVALIAÇÕES / TRILHAS / CONQUISTAS */}
          <View style={[styles.preferencesCard, styles.minhaAreaCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {renderLinhas(minhaArea)}
          </View>
          <Estado recurso={conquistas} />

          {/* PREFERÊNCIAS */}
          <ScaledText style={[styles.sectionTitle, styles.preferencesTitle, { color: colors.text }]}>{strings.preferences}</ScaledText>

          <View style={[styles.preferencesCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {renderLinhas(preferencias)}
          </View>

        </View>

      </ScrollView>

      <AppTabBar
        image={require("../../assets/perfilfooter.png")}
        tabs={TABS}
        activeKey="Perfil"
        onTabPress={(tab) => {
          if (tab.route === "Home") {
            navigation.navigate("Home");
          } else if (tab.route === "Diario") {
            navigation.navigate("Diario");
          } else if (tab.route === "MapaSUS") {
            navigation.navigate("MapaSUS");
          } else if (tab.route === "ServicosSUS") {
            navigation.navigate("ServicosSUS");
          } else if (tab.route === "Comunidade") {
            navigation.navigate("Comunidade");
          }
        }}
      />

    </SafeAreaView>

  );
}

const cardShadow = {
  shadowColor: "#AA1B31",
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
    paddingBottom: 27,
  },

  /* Header */
  header: {
    width: "100%",
    aspectRatio: 412 / 307,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  avatar: {
    width: 108,
    height: 108,
    borderRadius: 54,
    backgroundColor: COLORS.wine,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  avatarLetter: {
    fontSize: 44,
    fontFamily: FONT.titleExtra,
    color: COLORS.white,
  },
  name: {
    fontSize: 24,
    lineHeight: 30,
    fontFamily: FONT.titleExtra,
    color: COLORS.white,
    marginTop: 10,
    maxWidth: '82%',
    textAlign: 'center',
  },
  bio: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: FONT.regular,
    color: "rgba(255,255,255,0.85)",
    marginTop: 4,
  },
  editButton: {
    position: "absolute",
    right: 15,
    width: 40,
    height: 40,
  },
  editIcon: {
    width: 40,
    height: 40,
  },

  content: {
    paddingHorizontal: 16,
  },

  /* Números */
  statsCard: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 82,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...cardShadow,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  statsDivider: {
    width: 1,
    height: 62,
    backgroundColor: COLORS.border,
  },
  statValue: {
    fontSize: 22,
    lineHeight: 26,
    fontFamily: FONT.titleExtra,
    color: COLORS.ink,
  },
  statLabel: {
    fontSize: 11,
    lineHeight: 15,
    fontFamily: FONT.regular,
    color: "#93707B",
    marginTop: 2,
  },

  /* Seções */
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 21,
    fontFamily: FONT.titleExtra,
    color: COLORS.ink,
  },
  linkText: {
    fontSize: 12,
    fontFamily: FONT.titleBold,
    color: COLORS.wine,
  },

  /* Salvos */
  savedList: {
    paddingHorizontal: 16,
  },
  savedItem: {
    width: 120,
    marginRight: 22,
  },
  savedCard: {
    width: 120,
    height: 80,
    borderRadius: 16,
    overflow: "hidden",
  },
  savedIcon: {
    position: "absolute",
    width: 50,
    height: 50,
  },
  savedTitle: {
    width: 134,
    marginTop: 10,
    fontSize: 13,
    lineHeight: 17,
    fontFamily: FONT.semibold,
    color: COLORS.ink,
  },

  /* Preferências */
  minhaAreaCard: {
    marginTop: 20,
  },
  preferencesTitle: {
    marginTop: 20,
    marginBottom: 10,
  },
  preferencesCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
  },
  prefRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 71,
  },
  prefRowDivider: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  prefIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.iconBox,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  prefTexts: {
    flex: 1,
  },
  prefLabel: {
    fontSize: 15,
    fontFamily: FONT.titleBold,
    color: COLORS.ink,
  },
  prefSubtitle: {
    fontSize: 11,
    fontFamily: FONT.regular,
    color: "#8C6672",
    marginTop: 2,
  },

});