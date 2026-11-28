import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ImageBackground,
  Keyboard,
  Linking,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as Location from 'expo-location';
import {
  useFonts,
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
} from '@expo-google-fonts/bricolage-grotesque';
import { Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold } from '@expo-google-fonts/nunito';
import { Text as ScaledText, TextInput as ScaledTextInput } from '../../context/ScaledText';
import { useAuth } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import AppTabBar from '../themes/AppTabBar';
import MapaReal from './MapaReal';
import api from '../../api/api';

const FONT = {
  titleBold: 'BricolageGrotesque_700Bold',
  titleExtra: 'BricolageGrotesque_800ExtraBold',
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
};
const WHITE = '#FFFFFF';
const CENTRO_SP = { lat: -23.5505, lng: -46.6333 }; // usado só se não houver localização nem busca

const TABS = [
  { key: 'Home', label: 'Home', icon: 'home-outline', flex: 62, route: 'Home' },
  { key: 'Diario', label: 'Diário', icon: 'calendar-outline', flex: 58, route: 'Diario' },
  { key: 'Mapa', label: 'Mapa', icon: 'location-outline', flex: 69, route: 'MapaSUS' },
  { key: 'Servicos', label: 'Serviços', icon: 'sparkles-outline', flex: 79, route: 'ServicosSUS' },
  { key: 'Comunidade', label: 'Comunidade', icon: 'people-outline', flex: 76, route: 'Comunidade' },
  { key: 'Perfil', label: 'Perfil', icon: 'person-outline', flex: 68, route: 'Perfil' },
];

// chaves iguais às do back-end (servicosUnidade)
const FILTROS = [
  { key: 'ginecologica', label: 'Consulta Ginecológica' },
  { key: 'ist', label: 'Teste de IST' },
  { key: 'prenatal', label: 'Pré-natal' },
  { key: 'saude_mental', label: 'Saúde Mental' },
  { key: 'vacina', label: 'Vacina' },
  { key: 'anticoncepcao', label: 'Anticoncepção' },
];

const NOMES_SERVICO = Object.fromEntries(FILTROS.map((f) => [f.key, f.label]));
const COR_TIPO = { UBS: '#9E182B', UPA: '#C2410C', CAPS: '#7E3AA8', CRAS: '#2F7A45', FARMACIA: '#1D6FA5' };
const ICONE_TIPO = { UBS: 'medkit-outline', UPA: 'pulse-outline', CAPS: 'heart-outline', CRAS: 'people-outline', FARMACIA: 'medical-outline' };

const LOTACAO = {
  livre: { label: 'Livre', cor: '#2F7A45', n: 1, ordem: 0 },
  moderada: { label: 'Moderada', cor: '#B8862B', n: 2, ordem: 1 },
  cheia: { label: 'Cheia', cor: '#C62840', n: 3, ordem: 2 },
};

const km = (v) => (v == null ? '' : `${String(v).replace('.', ',')} km`);

// abertaAgora pode vir null quando a unidade não tem horário cadastrado
const statusAbertura = (u) => (u.abertaAgora === true ? 'Aberto agora' : u.abertaAgora === false ? 'Fechado agora' : '');
// distância em linha reta (a rota por ruas é sempre maior)
const subtitulo = (u) => [u.distanciaKm == null ? '' : `${km(u.distanciaKm)} em linha reta`, statusAbertura(u)].filter(Boolean).join(' · ');

/* ---------------- indicador de lotação ---------------- */

function Lotacao({ nivel, colors, alinhar = 'flex-end' }) {
  // sem avaliações recentes no banco: barras cinza e "Sem dados"
  const info = LOTACAO[nivel] || { label: 'Sem dados', cor: colors.border, n: 0 };
  return (
    <View style={{ alignItems: alinhar }}>
      <View style={styles.lotBarra}>
        {[1, 2, 3].map((i) => (
          <View key={i} style={[styles.lotSeg, { backgroundColor: i <= info.n ? info.cor : colors.border }]} />
        ))}
      </View>
      <ScaledText style={[styles.lotLabel, { color: colors.text }]}>{info.label}</ScaledText>
    </View>
  );
}

/* ---------------- detalhe da unidade ---------------- */

function abrirRota(u) {
  const url = Platform.select({
    ios: `http://maps.apple.com/?daddr=${u.lat},${u.lng}`,
    default: `https://www.google.com/maps/dir/?api=1&destination=${u.lat},${u.lng}`,
  });
  Linking.openURL(url).catch(() => Alert.alert('Erro', 'Não foi possível abrir o aplicativo de mapas.'));
}

function ligar(u) {
  if (!u.telefone) return;
  Linking.openURL(`tel:${u.telefone.replace(/[^\d+]/g, '')}`).catch(() =>
    Alert.alert('Erro', 'Não foi possível iniciar a ligação.')
  );
}

function DetalheUnidade({ unidade, onFechar, colors }) {
  if (!unidade) return null;
  const cor = COR_TIPO[unidade.tipo] || colors.accent;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onFechar}>
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.overlayFundo} activeOpacity={1} onPress={onFechar} />
        <View style={[styles.sheet, { backgroundColor: colors.card }]}>
          <View style={styles.sheetHeader}>
            <View style={[styles.tipoBadge, { backgroundColor: cor }]}>
              <ScaledText style={styles.tipoBadgeText}>{unidade.tipo === 'FARMACIA' ? 'Farmácia Popular' : unidade.tipo}</ScaledText>
            </View>
            <TouchableOpacity onPress={onFechar} accessibilityLabel="Fechar" hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="close" size={22} color={colors.muted} />
            </TouchableOpacity>
          </View>

          <ScaledText style={[styles.sheetNome, { color: colors.text }]}>{unidade.nome}</ScaledText>
          <ScaledText style={[styles.sheetSub, { color: colors.muted }]}>
            {subtitulo(unidade)}
          </ScaledText>

          <ScrollView style={{ maxHeight: 280 }} showsVerticalScrollIndicator={false}>
            <LinhaInfo icone="location-outline" texto={unidade.endereco} colors={colors} />
            {!!unidade.horario && <LinhaInfo icone="time-outline" texto={unidade.horario} colors={colors} />}
            {!!unidade.telefone && <LinhaInfo icone="call-outline" texto={unidade.telefone} colors={colors} />}

            <View style={styles.lotacaoLinha}>
              <ScaledText style={[styles.infoTexto, { color: colors.muted, flex: 1 }]}>Lotação agora</ScaledText>
              <Lotacao nivel={unidade.lotacao} colors={colors} />
            </View>

            {unidade.servicos?.length > 0 && (
              <>
                <ScaledText style={[styles.secaoLabel, { color: colors.muted }]}>Serviços</ScaledText>
                <View style={styles.servicos}>
                  {unidade.servicos.map((s) => (
                    <View key={s} style={[styles.servicoChip, { backgroundColor: colors.iconBg }]}>
                      <Ionicons name="checkmark" size={12} color={colors.accent} />
                      <ScaledText style={[styles.servicoTexto, { color: colors.text }]}>{NOMES_SERVICO[s] || s}</ScaledText>
                    </View>
                  ))}
                </View>
              </>
            )}
          </ScrollView>

          <View style={styles.acoes}>
            <TouchableOpacity
              style={[styles.btnPrimario, { backgroundColor: colors.wine }]}
              activeOpacity={0.85}
              onPress={() => abrirRota(unidade)}
              accessibilityRole="button"
            >
              <Ionicons name="navigate-outline" size={16} color={WHITE} />
              <ScaledText style={styles.btnPrimarioTexto}>Traçar rota</ScaledText>
            </TouchableOpacity>
            {!!unidade.telefone && (
              <TouchableOpacity
                style={[styles.btnSecundario, { borderColor: colors.wine }]}
                activeOpacity={0.85}
                onPress={() => ligar(unidade)}
                accessibilityRole="button"
              >
                <Ionicons name="call-outline" size={16} color={colors.accent} />
                <ScaledText style={[styles.btnSecundarioTexto, { color: colors.accent }]}>Ligar</ScaledText>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

function LinhaInfo({ icone, texto, colors }) {
  return (
    <View style={styles.infoLinha}>
      <Ionicons name={icone} size={16} color={colors.accent} />
      <ScaledText style={[styles.infoTexto, { color: colors.text, flex: 1 }]}>{texto}</ScaledText>
    </View>
  );
}

/* ---------------- máscara de CEP ---------------- */

// Enquanto só houver números (e hífen), formata como CEP 00000-000.
// Se a pessoa digitar letras (rua, bairro), o texto fica como está.
function mascaraBusca(texto) {
  if (/[^\d\-\s]/.test(texto)) return texto;
  const n = texto.replace(/\D/g, '').slice(0, 8);
  return n.length > 5 ? `${n.slice(0, 5)}-${n.slice(5)}` : n;
}

/* ---------------- tela ---------------- */

export default function MapaSUS() {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  const { colors, dark } = usePreferences();
  const [fontsLoaded] = useFonts({
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
  });

  const [busca, setBusca] = useState('');
  const [centro, setCentro] = useState(null);          // { lat, lng, rotulo }
  const [filtro, setFiltro] = useState(null);          // chave de FILTROS ou null
  const [unidades, setUnidades] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');
  const [ordem, setOrdem] = useState('distancia');     // 'distancia' | 'lotacao'
  const [selecionada, setSelecionada] = useState(null);
  const reqId = useRef(0);
  const posAparelho = useRef(null);                 // última localização do aparelho (desempata nomes de rua)

  /* localização do aparelho */
  const usarMinhaLocalizacao = useCallback(async (silencioso = false) => {
    setErro('');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        if (!silencioso) setErro('Sem permissão de localização. Digite seu CEP ou endereço.');
        return false;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      posAparelho.current = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setCentro({ lat: pos.coords.latitude, lng: pos.coords.longitude, rotulo: 'sua localização' });
      return true;
    } catch (e) {
      if (!silencioso) setErro('Não consegui pegar sua localização. Digite seu CEP ou endereço.');
      return false;
    }
  }, []);

  // vindo de "Serviços que o SUS oferece": já abre com o filtro do serviço escolhido
  const filtroSolicitado = route.params?.filtro;
  const momentoSolicitado = route.params?.t;
  useEffect(() => {
    if (momentoSolicitado) setFiltro(filtroSolicitado || null);
  }, [filtroSolicitado, momentoSolicitado]);

  useEffect(() => {
    // ao abrir: tenta a localização; se não rolar, o mapa fica aguardando uma busca
    usarMinhaLocalizacao(true);
  }, [usarMinhaLocalizacao]);

  /* busca por CEP / endereço */
  async function buscarEndereco() {
    const q = busca.trim();
    if (q.length < 3) return setErro('Digite um CEP, rua ou bairro.');
    Keyboard.dismiss();
    setErro('');
    setCarregando(true);
    try {
      const { data } = await api.get('/geocodificar', { params: { q, ...(posAparelho.current || {}) }, timeout: 45000 });
      setCentro({ lat: data.lat, lng: data.lng, rotulo: data.rotulo || q });
    } catch (e) {
      setUnidades([]);
      setErro(e.response?.data?.message || 'Não foi possível buscar esse endereço agora.');
    } finally {
      setCarregando(false);
    }
  }

  /* unidades perto do ponto (refaz ao mudar o ponto ou o filtro) */
  useEffect(() => {
    if (!centro) return;
    const id = ++reqId.current;
    setCarregando(true);
    setErro('');
    api
      .get('/unidades', { params: { lat: centro.lat, lng: centro.lng, raio: 15, ...(filtro ? { servico: filtro } : {}) }, timeout: 120000 }) // 1ª busca numa região nova importa do OpenStreetMap
      .then(({ data }) => { if (id === reqId.current) setUnidades(data.unidades || []); })
      .catch((e) => {
        if (id === reqId.current) {
          setUnidades([]);
          setErro(e.response?.data?.message || 'Não foi possível carregar as unidades. Verifique sua conexão.');
        }
      })
      .finally(() => { if (id === reqId.current) setCarregando(false); });
  }, [centro, filtro]);

  const lista = useMemo(() => {
    const copia = [...unidades];
    if (ordem === 'lotacao') {
      copia.sort((a, b) => (LOTACAO[a.lotacao]?.ordem ?? 9) - (LOTACAO[b.lotacao]?.ordem ?? 9) || a.distanciaKm - b.distanciaKm);
    }
    return copia;
  }, [unidades, ordem]);

  function handleTabPress(tab) {
    if (tab.route === 'Home') navigation.navigate('Home');
    else if (tab.route === 'Diario') navigation.navigate('Diario');
    else if (tab.route === 'Perfil') navigation.navigate('Perfil', { id: user?.codUsuario ?? user?.id });
    else if (tab.route === 'ServicosSUS') navigation.navigate('ServicosSUS');
    else if (tab.route === 'Comunidade') navigation.navigate('Comunidade');
  }

  if (!fontsLoaded) return null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 30 }}>
        {/* HEADER */}
        <ImageBackground source={(dark ? require('../../assets/homeheader-escuro.png') : require('../../assets/homeheader.png'))} style={styles.header} resizeMode="stretch">
          <ScaledText style={styles.headerTitle}>Mapa SUS</ScaledText>
          <ScaledText style={styles.headerSub}>Serviços de saúde perto de você</ScaledText>
        </ImageBackground>

        {/* BUSCA */}
        <View style={styles.conteudo}>
          <View style={[styles.busca, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="search-outline" size={18} color={colors.muted} />
            <ScaledTextInput
              style={[styles.buscaInput, { color: colors.text }]}
              placeholder="Buscar endereço ou CEP"
              placeholderTextColor="#B9A0A8"
              value={busca}
              onChangeText={(t) => setBusca(mascaraBusca(t))}
              onSubmitEditing={buscarEndereco}
              returnKeyType="search"
              autoCorrect={false}
              keyboardType="default"
            />
            {busca.length > 0 && (
              <TouchableOpacity onPress={buscarEndereco} accessibilityLabel="Buscar" hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="arrow-forward-circle" size={26} color={colors.accent} />
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity style={styles.minhaLoc} activeOpacity={0.7} onPress={() => usarMinhaLocalizacao(false)} accessibilityRole="button">
            <Ionicons name="locate-outline" size={15} color={colors.accent} />
            <ScaledText style={[styles.minhaLocTexto, { color: colors.accent }]}>Usar minha localização</ScaledText>
          </TouchableOpacity>

          {/* FILTROS */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll} contentContainerStyle={{ paddingRight: 16 }}>
            {FILTROS.map((f) => {
              const ativo = filtro === f.key;
              return (
                <TouchableOpacity
                  key={f.key}
                  style={[
                    styles.chip,
                    { borderColor: colors.wine, backgroundColor: ativo ? colors.wine : colors.card },
                  ]}
                  activeOpacity={0.8}
                  onPress={() => setFiltro(ativo ? null : f.key)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: ativo }}
                >
                  <ScaledText style={[styles.chipTexto, { color: ativo ? WHITE : colors.accent }]}>{f.label}</ScaledText>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          
          {/* MAPA */}
          {centro ? (
            <MapaReal centro={centro} unidades={lista} selecionadaId={selecionada?.id} onSelecionar={setSelecionada} colors={colors} dark={dark} />
          ) : (
            <View style={[styles.mapaVazio, { backgroundColor: colors.iconBg, borderColor: colors.border }]}>
              <Ionicons name="map-outline" size={30} color={colors.accent} />
              <ScaledText style={[styles.vazioTexto, { color: colors.text }]}>
                Digite seu CEP ou endereço, ou toque em “Usar minha localização”, para ver as unidades perto de você.
              </ScaledText>
            </View>
          )}

          {!!erro && (
            <View style={styles.erroBox}>
              <Ionicons name="alert-circle-outline" size={16} color="#C62840" />
              <ScaledText style={styles.erroTexto}>{erro}</ScaledText>
            </View>
          )}

          {/* LISTA */}
          {centro && (
            <>
              <View style={styles.listaHeader}>
                <View style={{ flex: 1 }}>
                  <ScaledText style={[styles.listaTitulo, { color: colors.text }]}>
                    {carregando ? 'Buscando...' : `${lista.length} ${lista.length === 1 ? 'unidade próxima' : 'unidades próximas'}`}
                  </ScaledText>
                  <ScaledText style={[styles.listaSub, { color: colors.muted }]} numberOfLines={1}>
                    Perto de {centro.rotulo}
                  </ScaledText>
                </View>
                <TouchableOpacity
                  style={[styles.ordenar, { borderColor: colors.border, backgroundColor: colors.card }]}
                  activeOpacity={0.8}
                  onPress={() => setOrdem((o) => (o === 'distancia' ? 'lotacao' : 'distancia'))}
                  accessibilityRole="button"
                  accessibilityLabel="Alterar ordem da lista"
                >
                  <Ionicons name="swap-vertical-outline" size={14} color={colors.accent} />
                  <ScaledText style={[styles.ordenarTexto, { color: colors.text }]}>{ordem === 'distancia' ? 'Distância' : 'Lotação'}</ScaledText>
                </TouchableOpacity>
              </View>

              {carregando && lista.length === 0 && <ActivityIndicator style={{ marginVertical: 20 }} color={colors.accent} />}

              {!carregando && !erro && lista.length === 0 && (
                <ScaledText style={[styles.vazioLista, { color: colors.muted }]}>
                  Nenhuma unidade encontrada num raio de 15 km{filtro ? ' com esse serviço' : ''}. Tente outro endereço ou tire o filtro.
                </ScaledText>
              )}

              {lista.map((u) => (
                <TouchableOpacity
                  key={u.id}
                  style={[styles.card, { backgroundColor: colors.card, borderColor: u.id === selecionada?.id ? colors.wine : colors.border }]}
                  activeOpacity={0.85}
                  onPress={() => setSelecionada(u)}
                  accessibilityRole="button"
                >
                  <View style={[styles.cardIcone, { backgroundColor: colors.iconBg }]}>
                    <Ionicons name={ICONE_TIPO[u.tipo] || 'location-outline'} size={20} color={COR_TIPO[u.tipo] || colors.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <ScaledText style={[styles.cardNome, { color: colors.text }]} numberOfLines={1}>{u.nome}</ScaledText>
                    <ScaledText style={[styles.cardSub, { color: colors.muted }]}>
                      {subtitulo(u)}
                    </ScaledText>
                  </View>
                  <Lotacao nivel={u.lotacao} colors={colors} />
                </TouchableOpacity>
              ))}
            </>
          )}
        </View>
      </ScrollView>

      <AppTabBar image={require('../../assets/mapafooter.png')} tabs={TABS} activeKey="Mapa" onTabPress={handleTabPress} />

      <DetalheUnidade unidade={selecionada} onFechar={() => setSelecionada(null)} colors={colors} />
    </SafeAreaView>
  );
}

const sombra = { shadowColor: '#A81D37', shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 2 };

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { width: '100%', height: 168, paddingHorizontal: 20, paddingTop: 52 },
  headerTitle: { fontSize: 30, lineHeight: 36, fontFamily: FONT.titleExtra, color: WHITE },
  headerSub: { fontSize: 13, fontFamily: FONT.regular, color: 'rgba(255,255,255,0.9)', marginTop: 2 },
  conteudo: { paddingHorizontal: 16, marginTop: -26 },

  busca: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 16, paddingHorizontal: 18, height: 52, ...sombra },
  buscaInput: { flex: 1, fontSize: 14, fontFamily: FONT.regular, marginLeft: 14, paddingLeft: 4, paddingVertical: 0, outlineStyle: 'none' },
  minhaLoc: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', marginTop: 10, paddingVertical: 4 },
  minhaLocTexto: { fontSize: 12, fontFamily: FONT.bold, marginLeft: 5 },

  chipsScroll: { marginTop: 8, marginBottom: 14, flexGrow: 0 },
  chip: { borderWidth: 1, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  chipTexto: { fontSize: 12, fontFamily: FONT.bold },

  bannerServicos: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 16, padding: 12, marginBottom: 14 },
  bannerIcone: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  bannerTitulo: { fontSize: 14, lineHeight: 18, fontFamily: FONT.bold },
  bannerSub: { fontSize: 11.5, fontFamily: FONT.regular, marginTop: 1 },

  mapaVazio: { borderRadius: 18, borderWidth: 1, padding: 24, alignItems: 'center', justifyContent: 'center', minHeight: 170 },
  vazioTexto: { fontSize: 13, fontFamily: FONT.regular, lineHeight: 19, textAlign: 'center', marginTop: 10 },

  erroBox: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  erroTexto: { flex: 1, marginLeft: 6, fontSize: 12.5, fontFamily: FONT.bold, color: '#C62840' },

  listaHeader: { flexDirection: 'row', alignItems: 'center', marginTop: 22, marginBottom: 12 },
  listaTitulo: { fontSize: 20, fontFamily: FONT.titleBold },
  listaSub: { fontSize: 11, fontFamily: FONT.regular, marginTop: 1 },
  ordenar: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8 },
  ordenarTexto: { fontSize: 12, fontFamily: FONT.bold, marginLeft: 5 },
  vazioLista: { fontSize: 13, fontFamily: FONT.regular, lineHeight: 19, textAlign: 'center', paddingVertical: 16 },

  card: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 18, padding: 14, marginBottom: 12, ...sombra },
  cardIcone: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  cardNome: { fontSize: 15, fontFamily: FONT.bold },
  cardSub: { fontSize: 12, fontFamily: FONT.regular, marginTop: 2 },

  lotBarra: { flexDirection: 'row' },
  lotSeg: { width: 14, height: 6, borderRadius: 3, marginLeft: 3 },
  lotLabel: { fontSize: 13, fontFamily: FONT.bold, marginTop: 4 },

  overlay: { flex: 1, justifyContent: 'flex-end' },
  overlayFundo: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20, paddingBottom: 28 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tipoBadge: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 },
  tipoBadgeText: { color: WHITE, fontSize: 11, fontFamily: FONT.bold },
  sheetNome: { fontSize: 21, fontFamily: FONT.titleBold, marginTop: 10 },
  sheetSub: { fontSize: 13, fontFamily: FONT.regular, marginTop: 2, marginBottom: 8 },
  infoLinha: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 7, gap: 10 },
  infoTexto: { fontSize: 13, fontFamily: FONT.regular, lineHeight: 18 },
  lotacaoLinha: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  secaoLabel: { fontSize: 12, fontFamily: FONT.bold, marginTop: 8, marginBottom: 6 },
  servicos: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  servicoChip: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5, gap: 4 },
  servicoTexto: { fontSize: 11.5, fontFamily: FONT.semibold },
  acoes: { flexDirection: 'row', gap: 10, marginTop: 16 },
  btnPrimario: { flex: 1.4, height: 48, borderRadius: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  btnPrimarioTexto: { color: WHITE, fontSize: 14, fontFamily: FONT.bold },
  btnSecundario: { flex: 1, height: 48, borderRadius: 24, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  btnSecundarioTexto: { fontSize: 14, fontFamily: FONT.bold },
});