import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Text as ScaledText } from '../../context/ScaledText';
import { usePreferences } from '../../context/PreferencesContext';
import { tocarAlarme } from '../../services/alarme';
import { Folha, FONT, useVenusFonts } from '../componentes/VenusUI';
import {
  adicionarMensagem,
  apagarConversa,
  corDoAvatar,
  hhmm,
  listarConversas,
  marcarComoLida,
  novoId,
  obterConversa,
  RESPOSTAS_FAKE,
} from './conversasFake';

// Conversa privada com outra usuária da comunidade (dados de exemplo; veja conversasFake.js).
// O visual segue a tela de conversa de Mensagens.

const ROSA = '#F7A8BF';
const TINTA = '#4A1020';
const ONLINE = '#4CAF6A';
const REACOES = ['💗', '🤗', '🫂', '🌸', '👏'];
const RAPIDAS = ['Obrigada 💛', 'Também já passei por isso', 'Me conta mais'];
const sombra = { shadowColor: '#A81D37', shadowOpacity: 0.12, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 };

export function AvatarMulher({ nome, tamanho = 44, online = false, borda, anel = false }) {
  const anonima = !nome || nome === 'Anônima';
  return (
    <View style={{ width: tamanho, height: tamanho }}>
      <View style={{ width: tamanho, height: tamanho, borderRadius: tamanho / 2, backgroundColor: anonima ? '#C9A4AC' : corDoAvatar(nome), alignItems: 'center', justifyContent: 'center', ...(anel ? { borderWidth: 2.5, borderColor: 'rgba(255,255,255,0.9)' } : null) }}>
        {anonima
          ? <Ionicons name="person" size={tamanho * 0.45} color="#FFFFFF" />
          : <ScaledText style={{ fontFamily: FONT.extrabold, fontSize: tamanho * 0.4, color: TINTA }}>{nome.charAt(0).toUpperCase()}</ScaledText>}
      </View>
      {online ? <View style={[styles.pontoOnline, { borderColor: borda || '#FFFFFF' }]} /> : null}
    </View>
  );
}

function Ponto({ atraso, cor }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const passo = (para) => Animated.timing(v, { toValue: para, duration: 460, easing: Easing.inOut(Easing.quad), useNativeDriver: true });
    const laco = Animated.loop(Animated.sequence([passo(1), passo(0)]));
    const t = setTimeout(() => laco.start(), atraso);
    return () => { clearTimeout(t); laco.stop(); };
  }, [atraso, v]);
  return <Animated.View style={{ width: 6, height: 6, borderRadius: 3, marginHorizontal: 2, backgroundColor: cor, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) }] }} />;
}

export function PontinhosDigitando({ cor }) {
  return <View style={{ flexDirection: 'row', alignItems: 'center', height: 14 }}>{[0, 150, 300].map((d) => <Ponto key={d} atraso={d} cor={cor} />)}</View>;
}

function Balao({ msg, minha, lida, reacao, seletorAberto, onSegurar, onEscolher, colors }) {
  const entrada = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.spring(entrada, { toValue: 1, friction: 7, tension: 120, useNativeDriver: true }).start(); }, [entrada]);
  return (
    <Animated.View style={[styles.balaoWrap, minha ? styles.balaoMinha : styles.balaoDela, { opacity: entrada, transform: [{ translateY: entrada.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }, { scale: entrada.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }] }]}>
      <Pressable onLongPress={onSegurar} delayLongPress={250} accessibilityHint="Segure para reagir">
        <View style={[styles.balao, minha ? { backgroundColor: colors.wine, borderBottomRightRadius: 5 } : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderBottomLeftRadius: 5 }]}>
          <ScaledText style={[styles.balaoTexto, { color: minha ? '#FFFFFF' : colors.text }]}>{msg.texto}</ScaledText>
          <View style={styles.balaoMeta}>
            <ScaledText style={[styles.balaoHora, { color: minha ? 'rgba(255,255,255,0.75)' : colors.muted }]}>{msg.hora}</ScaledText>
            {minha ? <Ionicons name={lida ? 'checkmark-done' : 'checkmark'} size={14} color={lida ? '#FFD9E2' : 'rgba(255,255,255,0.75)'} style={{ marginLeft: 4 }} /> : null}
          </View>
        </View>
        {reacao ? <View style={[styles.reacao, minha ? { left: -8 } : { right: -8 }, { backgroundColor: colors.card, borderColor: colors.border }]}><ScaledText style={{ fontSize: 14 }}>{reacao}</ScaledText></View> : null}
      </Pressable>
      {seletorAberto ? (
        <View style={[styles.seletor, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {REACOES.map((r) => (
            <Pressable key={r} onPress={() => onEscolher(r)} hitSlop={4} style={{ paddingHorizontal: 6, paddingVertical: 2 }} accessibilityLabel={`Reagir com ${r}`}>
              <ScaledText style={{ fontSize: 22 }}>{r}</ScaledText>
            </Pressable>
          ))}
        </View>
      ) : null}
    </Animated.View>
  );
}

export default function ConversaComunidade() {
  const navigation = useNavigation();
  const { params } = useRoute();
  const { colors, dark, preferences } = usePreferences();
  const carregou = useVenusFonts();
  const mostrarDigitando = preferences.indicadorDigitandoUsuario !== false;
  const mostrarLida = preferences.confirmacaoLeituraUsuario !== false;
  const mostrarRapidas = preferences.respostasRapidasUsuario !== false;
  const permitirReacoes = preferences.reacoesMensagemUsuario !== false;

  const [conversaId] = useState(() => obterConversa(params || {}).id);
  const [, atualizar] = useState(0);
  const [texto, setTexto] = useState('');
  const [digitando, setDigitando] = useState(false);
  const [seletor, setSeletor] = useState(null);
  const [reacoes, setReacoes] = useState({});
  const [menu, setMenu] = useState(false);
  const [aviso, setAviso] = useState(null);
  const rolagem = useRef(null);
  const timers = useRef([]);
  const proxima = useRef(0);
  const envio = useRef(new Animated.Value(0)).current;

  const conversa = listarConversas().find((c) => c.id === conversaId);
  const temTexto = texto.trim().length > 0;
  const mensagens = conversa?.mensagens || [];
  const ultimaDela = mensagens.reduce((acc, m, i) => (m.de !== 'eu' ? i : acc), -1);

  useEffect(() => { marcarComoLida(conversaId); return () => { timers.current.forEach(clearTimeout); marcarComoLida(conversaId); }; }, [conversaId]);
  useEffect(() => { Animated.spring(envio, { toValue: temTexto ? 1 : 0, friction: 6, tension: 150, useNativeDriver: true }).start(); }, [temTexto, envio]);
  useEffect(() => {
    if (!aviso) return undefined;
    const t = setTimeout(() => setAviso(null), 2600);
    return () => clearTimeout(t);
  }, [aviso]);

  if (!carregou) return null;
  if (!conversa) return null; // conversa apagada: a tela já está voltando

  const voltar = () => { Keyboard.dismiss(); navigation.goBack(); };

  const agendarResposta = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    timers.current.push(setTimeout(() => { if (mostrarDigitando) setDigitando(true); }, 900));
    timers.current.push(setTimeout(() => {
      setDigitando(false);
      adicionarMensagem(conversaId, { id: novoId(), de: 'outra', texto: RESPOSTAS_FAKE[proxima.current % RESPOSTAS_FAKE.length], hora: hhmm() });
      proxima.current += 1;
      atualizar((n) => n + 1);
      tocarAlarme(); // mesmo "ding" suave das notificações do app
    }, 3100));
  };

  const enviar = (valor) => {
    const t = (valor ?? texto).trim();
    if (!t) return;
    adicionarMensagem(conversaId, { id: novoId(), de: 'eu', texto: t, hora: hhmm() });
    setTexto('');
    setSeletor(null);
    atualizar((n) => n + 1);
    agendarResposta();
  };

  const reagir = (id, emoji) => { setReacoes((r) => ({ ...r, [id]: r[id] === emoji ? null : emoji })); setSeletor(null); };
  const topo = Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0;
  const status = digitando ? 'digitando…' : conversa.online ? 'online' : 'offline';
  const opcoes = [
    { icone: 'notifications-off-outline', rotulo: 'Silenciar conversa', acao: () => setAviso('Conversa silenciada.') },
    { icone: 'flag-outline', rotulo: 'Denunciar', acao: () => setAviso('Denúncia enviada. Nossa equipe vai analisar.') },
    { icone: 'ban-outline', rotulo: 'Bloquear', acao: () => { apagarConversa(conversaId); voltar(); }, perigo: true },
    { icone: 'trash-outline', rotulo: 'Apagar conversa', acao: () => { apagarConversa(conversaId); voltar(); }, perigo: true },
  ];

  return (
    <SafeAreaView style={[styles.tela, { backgroundColor: colors.background }]}>
      <View style={[styles.cabecalho, { paddingTop: 12 + topo, backgroundColor: dark ? colors.heroTint : ROSA }]}>
        <Pressable style={styles.botaoCabecalho} onPress={voltar} accessibilityRole="button" accessibilityLabel="Voltar">
          <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
        </Pressable>
        <AvatarMulher nome={conversa.nome} tamanho={44} online={conversa.online} borda={dark ? colors.heroTint : ROSA} anel />
        <View style={{ flex: 1, minWidth: 0 }}>
          <ScaledText style={styles.nome} numberOfLines={1}>{conversa.nome}</ScaledText>
          <View style={styles.statusLinha}>
            {digitando ? <PontinhosDigitando cor="#FFFFFF" /> : null}
            <ScaledText style={styles.status} numberOfLines={1}>{status}{conversa.topico && !digitando ? ` · ${conversa.topico}` : ''}</ScaledText>
          </View>
        </View>
        <Pressable style={styles.botaoCabecalho} onPress={() => setMenu(true)} accessibilityRole="button" accessibilityLabel="Mais opções">
          <Ionicons name="ellipsis-horizontal" size={20} color="#FFFFFF" />
        </Pressable>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={rolagem} style={{ flex: 1 }} contentContainerStyle={styles.rolagem} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" onContentSizeChange={() => rolagem.current?.scrollToEnd({ animated: true })}>
          <View style={[styles.privacidade, { backgroundColor: dark ? '#35202A' : '#FDE9EE', borderColor: colors.border }]}>
            <Ionicons name="lock-closed" size={13} color={colors.wine} />
            <ScaledText style={[styles.privacidadeTexto, { color: colors.muted }]}>Conversa privada. Não compartilhe endereço, documentos ou senhas.</ScaledText>
          </View>
          <ScaledText style={[styles.dia, { color: colors.muted }]}>Hoje</ScaledText>

          {mensagens.map((m, i) => (
            <Balao
              key={m.id}
              msg={m}
              minha={m.de === 'eu'}
              lida={mostrarLida && m.de === 'eu' && (i < ultimaDela || digitando)}
              reacao={reacoes[m.id]}
              seletorAberto={seletor === m.id}
              onSegurar={permitirReacoes ? () => setSeletor((s) => (s === m.id ? null : m.id)) : undefined}
              onEscolher={(r) => reagir(m.id, r)}
              colors={colors}
            />
          ))}

          {digitando ? (
            <View style={[styles.balaoWrap, styles.balaoDela]}>
              <View style={[styles.balao, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderBottomLeftRadius: 5, paddingVertical: 14 }]}>
                <PontinhosDigitando cor={colors.muted} />
              </View>
            </View>
          ) : null}
        </ScrollView>

        {aviso ? <View style={styles.avisoWrap} pointerEvents="none"><View style={[styles.aviso, { backgroundColor: colors.text }]}><ScaledText style={[styles.avisoTexto, { color: colors.background }]}>{aviso}</ScaledText></View></View> : null}

        {!temTexto && mostrarRapidas ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={styles.rapidas} keyboardShouldPersistTaps="handled">
            {RAPIDAS.map((q) => (
              <Pressable key={q} onPress={() => enviar(q)} style={[styles.rapida, { backgroundColor: dark ? '#35202A' : '#FDE9EE', borderColor: colors.border }]}>
                <ScaledText style={[styles.rapidaTexto, { color: colors.wine }]}>{q}</ScaledText>
              </Pressable>
            ))}
          </ScrollView>
        ) : null}

        <View style={styles.compositor}>
          <View style={[styles.campo, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput style={[styles.entrada, { color: colors.text }]} value={texto} onChangeText={setTexto} placeholder="Escreva sua mensagem…" placeholderTextColor={colors.muted} multiline maxLength={500} accessibilityLabel="Escreva sua mensagem" />
          </View>
          <Pressable onPress={() => (temTexto ? enviar() : enviar('💗'))} style={[styles.enviar, { backgroundColor: colors.wine }]} accessibilityRole="button" accessibilityLabel={temTexto ? 'Enviar' : 'Enviar coração'}>
            <Animated.View style={[styles.enviarIcone, { transform: [{ scale: envio.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }] }]}><Ionicons name="heart" size={22} color="#FFFFFF" /></Animated.View>
            <Animated.View style={[styles.enviarIcone, { transform: [{ scale: envio }, { rotate: envio.interpolate({ inputRange: [0, 1], outputRange: ['-45deg', '0deg'] }) }] }]}><Ionicons name="send" size={20} color="#FFFFFF" style={{ marginLeft: 2 }} /></Animated.View>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <Folha visivel={menu} titulo={conversa.nome} onFechar={() => setMenu(false)}>
        {opcoes.map((o) => (
          <Pressable key={o.icone} style={[styles.menuLinha, { borderTopColor: colors.border }]} onPress={() => { setMenu(false); o.acao(); }}>
            <View style={[styles.menuIcone, { backgroundColor: dark ? '#35202A' : '#FDE9EE' }]}><Ionicons name={o.icone} size={20} color={o.perigo ? '#C23B3B' : colors.wine} /></View>
            <ScaledText style={[styles.menuRotulo, { color: o.perigo ? '#C23B3B' : colors.text }]}>{o.rotulo}</ScaledText>
          </Pressable>
        ))}
        <Pressable style={[styles.ajuda, { backgroundColor: dark ? '#4D2733' : '#FBD3DC' }]} onPress={() => { setMenu(false); Linking.openURL('tel:188').catch(() => {}); }}>
          <Ionicons name="call-outline" size={22} color={colors.wine} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <ScaledText style={[styles.menuRotulo, { color: colors.wine }]}>Preciso de ajuda agora</ScaledText>
            <ScaledText style={{ fontSize: 12, fontFamily: FONT.regular, color: colors.muted, marginTop: 2 }}>CVV 188 · ligação gratuita, 24h</ScaledText>
          </View>
        </Pressable>
      </Folha>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1 },
  pontoOnline: { position: 'absolute', right: -1, bottom: -1, width: 15, height: 15, borderRadius: 8, backgroundColor: ONLINE, borderWidth: 2.5 },

  cabecalho: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 16, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  botaoCabecalho: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' },
  nome: { color: '#FFFFFF', fontSize: 18, fontFamily: FONT.titleExtra },
  statusLinha: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  status: { color: 'rgba(255,255,255,0.92)', fontSize: 12, fontFamily: FONT.semibold },

  rolagem: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12 },
  privacidade: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'center', borderRadius: 16, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8, marginBottom: 14, maxWidth: '94%' },
  privacidadeTexto: { fontSize: 11, lineHeight: 15, fontFamily: FONT.regular, flexShrink: 1 },
  dia: { alignSelf: 'center', fontSize: 11, fontFamily: FONT.semibold, marginBottom: 8 },

  balaoWrap: { maxWidth: '82%', marginTop: 8 },
  balaoMinha: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  balaoDela: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  balao: { borderRadius: 20, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 7 },
  balaoTexto: { fontSize: 15, lineHeight: 21, fontFamily: FONT.regular },
  balaoMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', marginTop: 3 },
  balaoHora: { fontSize: 10, fontFamily: FONT.regular },
  reacao: { position: 'absolute', bottom: -12, borderRadius: 14, borderWidth: 1, paddingHorizontal: 6, paddingVertical: 2 },
  seletor: { flexDirection: 'row', borderRadius: 99, borderWidth: 1, paddingHorizontal: 6, paddingVertical: 4, marginTop: 16, ...sombra },

  avisoWrap: { position: 'absolute', top: 8, left: 0, right: 0, alignItems: 'center' },
  aviso: { borderRadius: 14, paddingHorizontal: 16, paddingVertical: 10 },
  avisoTexto: { fontSize: 13, fontFamily: FONT.bold },

  rapidas: { paddingHorizontal: 16, paddingBottom: 8, gap: 8 },
  rapida: { borderRadius: 99, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8 },
  rapidaTexto: { fontSize: 13, fontFamily: FONT.bold },

  compositor: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, paddingHorizontal: 16, paddingBottom: 12, paddingTop: 4 },
  campo: { flex: 1, borderRadius: 24, borderWidth: 1, paddingHorizontal: 16, minHeight: 48, justifyContent: 'center' },
  entrada: { fontSize: 15, fontFamily: FONT.regular, maxHeight: 110, paddingTop: Platform.OS === 'ios' ? 12 : 8, paddingBottom: Platform.OS === 'ios' ? 12 : 8, outlineStyle: 'none' },
  enviar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', ...sombra },
  enviarIcone: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },

  menuLinha: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderTopWidth: 1 },
  menuIcone: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  menuRotulo: { fontSize: 15, fontFamily: FONT.bold },
  ajuda: { flexDirection: 'row', alignItems: 'center', marginTop: 10, padding: 14, borderRadius: 18 },
});
