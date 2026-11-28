import { Text as ScaledText } from '../../context/ScaledText';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  AppState,
  BackHandler,
  Easing,
  ImageBackground,
  Keyboard,
  KeyboardAvoidingView,
  LayoutAnimation,
  Linking,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  TextInput,
  UIManager,
  useWindowDimensions,
  View,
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
import api from '../../api/api';
import { useUsuarioExibicao } from '../../context/AuthContext';
import { listarConversas } from '../Comunidade/conversasFake';
import { usePreferences } from '../../context/PreferencesContext';
import AppTabBar from '../themes/AppTabBar';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

/* ───────────────────────── Tokens (mesmos da Home) ───────────────────────── */

const COLORS = {
  background: '#FFF5F1',
  headerPink: '#F7A8BF',
  wine: '#A81D37',
  ink: '#4A1020',
  muted: '#8A6670',
  border: '#F1D3DA',
  white: '#FFFFFF',
  online: '#4CAF6A',
};

const FONT = {
  regular: 'BricolageGrotesque_400Regular',
  medium: 'BricolageGrotesque_500Medium',
  semibold: 'BricolageGrotesque_600SemiBold',
  bold: 'BricolageGrotesque_700Bold',
  extrabold: 'BricolageGrotesque_800ExtraBold',
  comment: 'Nunito_400Regular', // texto das mensagens, igual aos comentários da Comunidade
};

const TABS = [
  { key: 'Home', label: 'Home', icon: 'home-outline', flex: 62, route: 'Home' },
  { key: 'Diario', label: 'Diário', icon: 'calendar-outline', flex: 58, route: 'Diario' },
  { key: 'Mapa', label: 'Mapa', icon: 'location-outline', flex: 69, route: 'MapaSUS' },
  { key: 'Mensagens', label: 'Mensagens', icon: 'chatbubble-outline', flex: 79, route: 'Mensagens' },
  { key: 'Comunidade', label: 'Comunidade', icon: 'people-outline', flex: 76, route: 'Comunidade' },
  { key: 'Perfil', label: 'Perfil', icon: 'person-outline', flex: 68, route: 'Perfil' },
];

const ANON = 'Anônima';
const AVATAR_COLORS = ['#F4A6B7', '#E9C9A0', '#C9B8F0', '#A8DDBF', '#F6CC8A', '#9DD0EC'];

// Cores por tema (mesma lógica dos badges da Home)
const TOPIC_STYLE = {
  duvidas: { bg: '#E4E6F8', color: '#5A5FB0' },
  desabafo: { bg: '#FCE3DC', color: '#C2563F' },
  gravidez: { bg: '#E1F0E3', color: '#3F7A4A' },
  mental: { bg: '#EFE3F8', color: '#7A4FA0' },
  direitos: { bg: '#FBEFD0', color: '#8A6410' },
};
const TOPIC_IDS = ['duvidas', 'desabafo', 'gravidez', 'mental', 'direitos'];
const REACTIONS = ['💗', '🤗', '🫂', '🌸', '👏'];

/* ───────────────────────── Textos (pt-BR / es / en) ───────────────────────── */

const MSG_TEXTS = {
  'pt-BR': {
    title: 'Mensagens',
    subtitle: 'Converse com outras mulheres, sem julgamento.',
    privatePill: 'Conversas privadas',
    search: 'Buscar conversa…',
    fAll: 'Todas',
    fUnread: 'Não lidas',
    you: 'Você',
    emptyTitle: 'Nada por aqui ainda',
    emptyText: 'Toque no + para começar uma conversa com outra usuária.',
    emptySearch: 'Nenhuma conversa encontrada.',
    noMessagesYet: 'Diga um oi 💛',
    newChat: 'Nova conversa',
    newChatText: 'Escolha um tema e conectamos você com outra usuária que quer conversar sobre o mesmo.',
    anon: 'Conversar como anônima',
    anonText: 'Seu nome nunca aparece',
    find: 'Encontrar alguém',
    searching: 'Procurando alguém pra conversar…',
    searchingText: 'Isso leva só um instantinho.',
    waitingTitle: 'Esperando outra usuária',
    waitingText: (tema) => `Assim que alguém procurar “${tema}”, a conversa abre aqui.`,
    cancelSearch: 'Cancelar busca',
    write: 'Escreva sua mensagem…',
    privacyNote: 'Conversa privada. Não compartilhe endereço, documentos ou senhas.',
    privacyAnon: 'Você está como anônima. Nenhum dado seu aparece aqui.',
    block: 'Bloquear',
    blockText: 'Bloquear esta conversa e impedir novas mensagens?',
    blocked: 'Conversa bloqueada.',
    unavailable: 'Envio indisponível nesta conversa.',
    helpNow: 'Preciso de ajuda agora',
    helpNowText: 'CVV 188 · ligação gratuita, 24h',
    cancel: 'Cancelar',
    anonName: 'Anônima',
    quick: ['Obrigada 💛', 'Também já passei por isso', 'Me conta mais', 'Estou aqui por você 🤍', 'Você não está sozinha', 'Posso te ajudar?'],
    error: 'Não foi possível conectar. Tente novamente.',
    retry: 'Tentar de novo',
    loginNeeded: 'Entre na sua conta para conversar com outras usuárias.',
    earlier: 'Mensagens anteriores',
    moreChats: 'Mais conversas',
    back: 'Voltar',
    topics: { duvidas: 'Dúvidas', desabafo: 'Desabafo', gravidez: 'Gravidez', mental: 'Saúde mental', direitos: 'Direitos' },
  },
  es: {
    title: 'Mensajes',
    subtitle: 'Conversa con otras mujeres, sin juicios.',
    privatePill: 'Conversaciones privadas',
    search: 'Buscar conversación…',
    fAll: 'Todas',
    fUnread: 'No leídas',
    you: 'Tú',
    emptyTitle: 'Nada por aquí todavía',
    emptyText: 'Toca el + para empezar una conversación con otra usuaria.',
    emptySearch: 'No se encontró ninguna conversación.',
    noMessagesYet: 'Di hola 💛',
    newChat: 'Nueva conversación',
    newChatText: 'Elige un tema y te conectamos con otra usuaria que quiere hablar de lo mismo.',
    anon: 'Conversar como anónima',
    anonText: 'Tu nombre nunca aparece',
    find: 'Encontrar a alguien',
    searching: 'Buscando a alguien para conversar…',
    searchingText: 'Solo tarda un momentito.',
    waitingTitle: 'Esperando a otra usuaria',
    waitingText: (tema) => `En cuanto alguien busque “${tema}”, la conversación se abrirá aquí.`,
    cancelSearch: 'Cancelar búsqueda',
    write: 'Escribe tu mensaje…',
    privacyNote: 'Conversación privada. No compartas dirección, documentos ni contraseñas.',
    privacyAnon: 'Estás como anónima. Ningún dato tuyo aparece aquí.',
    block: 'Bloquear',
    blockText: '¿Bloquear esta conversación e impedir nuevos mensajes?',
    blocked: 'Conversación bloqueada.',
    unavailable: 'No se pueden enviar mensajes en esta conversación.',
    helpNow: 'Necesito ayuda ahora',
    helpNowText: 'CVV 188 · llamada gratuita, 24h',
    cancel: 'Cancelar',
    anonName: 'Anónima',
    quick: ['Gracias 💛', 'Yo también pasé por eso', 'Cuéntame más', 'Estoy aquí para ti 🤍', 'No estás sola', '¿Puedo ayudarte?'],
    error: 'No se pudo conectar. Inténtalo de nuevo.',
    retry: 'Reintentar',
    loginNeeded: 'Inicia sesión para conversar con otras usuarias.',
    earlier: 'Mensajes anteriores',
    moreChats: 'Más conversaciones',
    back: 'Atrás',
    topics: { duvidas: 'Dudas', desabafo: 'Desahogo', gravidez: 'Embarazo', mental: 'Salud mental', direitos: 'Derechos' },
  },
  en: {
    title: 'Messages',
    subtitle: 'Talk with other women, without judgment.',
    privatePill: 'Private conversations',
    search: 'Search conversations…',
    fAll: 'All',
    fUnread: 'Unread',
    you: 'You',
    emptyTitle: 'Nothing here yet',
    emptyText: 'Tap + to start a conversation with another user.',
    emptySearch: 'No conversations found.',
    noMessagesYet: 'Say hi 💛',
    newChat: 'New conversation',
    newChatText: 'Pick a topic and we’ll connect you with another user who wants to talk about it.',
    anon: 'Chat anonymously',
    anonText: 'Your name never appears',
    find: 'Find someone',
    searching: 'Looking for someone to talk to…',
    searchingText: 'This only takes a moment.',
    waitingTitle: 'Waiting for another user',
    waitingText: (tema) => `As soon as someone looks for “${tema}”, the chat opens here.`,
    cancelSearch: 'Cancel search',
    write: 'Write your message…',
    privacyNote: 'Private chat. Don’t share your address, documents or passwords.',
    privacyAnon: 'You’re anonymous. None of your data appears here.',
    block: 'Block',
    blockText: 'Block this conversation and prevent new messages?',
    blocked: 'Conversation blocked.',
    unavailable: 'Messaging is unavailable in this conversation.',
    helpNow: 'I need help now',
    helpNowText: 'CVV 188 · free call, 24h',
    cancel: 'Cancel',
    anonName: 'Anonymous',
    quick: ['Thank you 💛', 'I’ve been there too', 'Tell me more', 'I’m here for you 🤍', 'You’re not alone', 'Can I help?'],
    error: 'Connection failed. Please try again.',
    retry: 'Try again',
    loginNeeded: 'Sign in to chat with other users.',
    earlier: 'Earlier messages',
    moreChats: 'More conversations',
    back: 'Back',
    topics: { duvidas: 'Questions', desabafo: 'Venting', gravidez: 'Pregnancy', mental: 'Mental health', direitos: 'Rights' },
  },
};

/* ───────────────────────── Dados reais (API) ───────────────────────── */
// Tudo vem do banco pelo endpoint /mensagens/*. Nada aqui é de exemplo.

const mensagemDeErro = (erro, fallback) => erro?.response?.data?.message || fallback;
const mesclarPorId = (a, b) => [...new Map([...a, ...b].map((m) => [m.id, m])).values()];
const novaChave = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;

function horario(data, idioma, comDia = false) {
  if (!data) return '';
  const d = new Date(data);
  const opcoes = { hour: '2-digit', minute: '2-digit' };
  if (comDia && d.toDateString() !== new Date().toDateString()) {
    opcoes.day = 'numeric';
    opcoes.month = 'short';
  }
  return d.toLocaleString(idioma, opcoes);
}

// Chama `atualizar` a cada `intervalo` ms enquanto `ativa`; pausa com o app em segundo plano.
function useAtualizacao(ativa, atualizar, intervalo) {
  useEffect(() => {
    if (!ativa) return undefined;
    const controller = new AbortController();
    let timer;
    async function rodar() {
      if (AppState.currentState !== 'background' && AppState.currentState !== 'inactive') {
        await atualizar(controller.signal);
      }
      if (!controller.signal.aborted) timer = setTimeout(rodar, intervalo);
    }
    rodar();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [ativa, atualizar, intervalo]);
}

/* ───────────────────────── Utilidades de animação ───────────────────────── */

function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub?.remove?.();
  }, []);
  return reduce;
}

// Valor 0→1 em loop. `bounce` faz ida e volta; sem ele recomeça do zero (bom para ondas/pulsos).
function useLoop(duration, { reduce = false, delay = 0, bounce = false } = {}) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduce) {
      v.setValue(0);
      return undefined;
    }
    const step = (to, easing) => Animated.timing(v, { toValue: to, duration, easing, useNativeDriver: true });
    const loop = Animated.loop(
      bounce
        ? Animated.sequence([step(1, Easing.inOut(Easing.quad)), step(0, Easing.inOut(Easing.quad))])
        : step(1, Easing.out(Easing.quad))
    );
    const t = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(t);
      loop.stop();
    };
  }, [reduce, duration, delay, bounce, v]);
  return v;
}

function avatarColor(name = '') {
  let s = 0;
  for (let i = 0; i < name.length; i += 1) s += name.charCodeAt(i);
  return AVATAR_COLORS[s % AVATAR_COLORS.length];
}

function FadeUp({ index = 0, reduce, from = 14, style, children }) {
  const v = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  useEffect(() => {
    if (reduce) {
      v.setValue(1);
      return;
    }
    Animated.timing(v, {
      toValue: 1,
      duration: 420,
      delay: Math.min(index, 8) * 70,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Animated.View
      style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }] }]}
    >
      {children}
    </Animated.View>
  );
}

function PressableScale({ children, style, onPress, onLongPress, scaleTo = 0.97, ...rest }) {
  const s = useRef(new Animated.Value(1)).current;
  const to = (value) => Animated.spring(s, { toValue: value, friction: 6, tension: 220, useNativeDriver: true }).start();
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={() => to(scaleTo)}
      onPressOut={() => to(1)}
      {...rest}
    >
      <Animated.View style={[style, { transform: [{ scale: s }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

/* ───────────────────────── Peças visuais ───────────────────────── */

function Avatar({ name, size = 46, online = false, pulse = false, reduce, ringColor }) {
  const anon = name === ANON;
  const wave = useLoop(1700, { reduce: reduce || !online || !pulse });
  return (
    <View style={{ width: size, height: size }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: anon ? '#C9A4AC' : avatarColor(name),
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {anon ? (
          <Ionicons name="person" size={size * 0.45} color={COLORS.white} />
        ) : (
          <ScaledText style={{ fontFamily: FONT.extrabold, fontSize: size * 0.4, color: COLORS.ink }}>
            {name.charAt(0).toUpperCase()}
          </ScaledText>
        )}
      </View>
      {online && (
        <View style={[styles.onlineDotWrap, { borderColor: ringColor }]}>
          {pulse && (
            <Animated.View
              style={[
                styles.onlineDotRing,
                { opacity: wave.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }), transform: [{ scale: wave.interpolate({ inputRange: [0, 1], outputRange: [1, 2.6] }) }] },
              ]}
            />
          )}
        </View>
      )}
    </View>
  );
}

function Dot({ delay, color, reduce }) {
  const v = useLoop(460, { reduce, delay, bounce: true });
  return (
    <Animated.View
      style={{
        width: 6,
        height: 6,
        borderRadius: 3,
        marginHorizontal: 2,
        backgroundColor: color,
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) }],
      }}
    />
  );
}

function TypingDots({ color, reduce }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', height: 14 }}>
      {[0, 150, 300].map((d) => (
        <Dot key={d} delay={d} color={color} reduce={reduce} />
      ))}
    </View>
  );
}

function UnreadBadge({ count, reduce }) {
  const v = useLoop(1300, { reduce, bounce: true });
  return (
    <View>
      <Animated.View
        style={[
          styles.unreadHalo,
          { opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0] }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.9] }) }] },
        ]}
      />
      <View style={styles.unreadBadge}>
        <ScaledText style={styles.unreadText}>{count}</ScaledText>
      </View>
    </View>
  );
}

function Sheet({ visible, onClose, colors, children }) {
  const [mounted, setMounted] = useState(visible);
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.timing(anim, { toValue: 1, duration: 280, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    } else if (mounted) {
      Animated.timing(anim, { toValue: 0, duration: 200, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(({ finished }) => {
        if (finished) setMounted(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);
  if (!mounted) return null;
  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.sheetRoot}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(40,10,20,0.5)', opacity: anim }]}>
          <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Fechar" />
        </Animated.View>
        <Animated.View
          style={[
            styles.sheet,
            { backgroundColor: colors.card, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [460, 0] }) }] },
          ]}
        >
          <View style={[styles.sheetHandle, { backgroundColor: colors.border }]} />
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

function Segmented({ options, active, onChange, colors, dark }) {
  const [w, setW] = useState(0);
  const x = useRef(new Animated.Value(0)).current;
  const idx = options.findIndex((o) => o.key === active);
  useEffect(() => {
    Animated.spring(x, { toValue: idx, friction: 8, tension: 90, useNativeDriver: true }).start();
  }, [idx, x]);
  const segW = w ? (w - 8) / options.length : 0;
  return (
    <View
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={[styles.segment, { backgroundColor: dark ? '#35202A' : '#FDE9EE' }]}
    >
      {w > 0 && (
        <Animated.View
          style={[
            styles.segmentThumb,
            {
              width: segW,
              backgroundColor: colors.wine,
              transform: [{ translateX: x.interpolate({ inputRange: [0, options.length - 1], outputRange: [0, segW * (options.length - 1)] }) }],
            },
          ]}
        />
      )}
      {options.map((o) => {
        const on = o.key === active;
        return (
          <Pressable key={o.key} style={styles.segmentBtn} onPress={() => onChange(o.key)} accessibilityRole="tab" accessibilityState={{ selected: on }}>
            <Ionicons name={o.icon} size={16} color={on ? COLORS.white : colors.wine} />
            <ScaledText style={[styles.segmentText, { color: on ? COLORS.white : colors.wine }]}>{o.label}</ScaledText>
            {o.badge > 0 && (
              <View style={[styles.segmentBadge, { backgroundColor: on ? COLORS.white : colors.wine }]}>
                <ScaledText style={[styles.segmentBadgeText, { color: on ? colors.wine : COLORS.white }]}>{o.badge}</ScaledText>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

function Chip({ label, on, onPress, colors }) {
  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.93}
      style={[styles.chip, { borderColor: on ? colors.wine : colors.border, backgroundColor: on ? colors.wine : colors.card }]}
    >
      <ScaledText style={[styles.chipText, { color: on ? COLORS.white : colors.text }]}>{label}</ScaledText>
    </PressableScale>
  );
}

function TopicTag({ topic, label }) {
  const s = TOPIC_STYLE[topic] || TOPIC_STYLE.duvidas;
  return (
    <View style={[styles.topicTag, { backgroundColor: s.bg }]}>
      <ScaledText style={[styles.topicTagText, { color: s.color }]}>{label}</ScaledText>
    </View>
  );
}


/* ───────────────────────── Nova conversa ───────────────────────── */

function NewChatSheet({ visible, onClose, onBuscar, colors, dark, strings, reduce }) {
  const [topic, setTopic] = useState('duvidas');
  const [anon, setAnon] = useState(true);
  const [searching, setSearching] = useState(false);
  const [erro, setErro] = useState('');
  const busy = useRef(false);
  const r1 = useLoop(2000, { reduce });
  const r2 = useLoop(2000, { reduce, delay: 650 });
  const r3 = useLoop(2000, { reduce, delay: 1300 });

  useEffect(() => {
    if (!visible) setErro('');
  }, [visible]);

  const start = async () => {
    if (busy.current) return;
    busy.current = true;
    setSearching(true);
    setErro('');
    try {
      await onBuscar(topic, anon);
    } catch (falha) {
      setErro(mensagemDeErro(falha, strings.error));
    } finally {
      busy.current = false;
      setSearching(false);
    }
  };

  const ring = (v) => ({
    opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0] }),
    transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 2.4] }) }],
  });

  return (
    <Sheet visible={visible} onClose={searching ? () => {} : onClose} colors={colors}>
      {searching ? (
        <View style={styles.radarBox}>
          <View style={styles.radarArea}>
            {[r1, r2, r3].map((v, i) => (
              <Animated.View key={i} style={[styles.radarRing, { borderColor: colors.wine, backgroundColor: dark ? '#4D2733' : '#FBD3DC' }, ring(v)]} />
            ))}
            <View style={[styles.radarCore, { backgroundColor: colors.wine }]}>
              <Ionicons name="heart" size={28} color={COLORS.white} />
            </View>
          </View>
          <ScaledText style={[styles.sheetTitle, { color: colors.text, textAlign: 'center', paddingHorizontal: 0 }]}>{strings.searching}</ScaledText>
          <ScaledText style={[styles.sheetText, { color: colors.muted, textAlign: 'center', paddingHorizontal: 0 }]}>{strings.searchingText}</ScaledText>
        </View>
      ) : (
        <View>
          <ScaledText style={[styles.sheetTitle, { color: colors.text }]}>{strings.newChat}</ScaledText>
          <ScaledText style={[styles.sheetText, { color: colors.muted }]}>{strings.newChatText}</ScaledText>

          <View style={styles.sheetChips}>
            {TOPIC_IDS.map((id) => (
              <Chip key={id} label={strings.topics[id]} on={topic === id} onPress={() => setTopic(id)} colors={colors} />
            ))}
          </View>

          <Pressable
            style={[styles.toggleRow, { borderColor: colors.border }]}
            onPress={() => setAnon((a) => !a)}
            accessibilityRole="switch"
            accessibilityState={{ checked: anon }}
          >
            <View style={{ flex: 1 }}>
              <ScaledText style={[styles.toggleTitle, { color: colors.text }]}>{strings.anon}</ScaledText>
              <ScaledText style={[styles.toggleText, { color: colors.muted }]}>{strings.anonText}</ScaledText>
            </View>
            <Toggle on={anon} colors={colors} />
          </Pressable>

          {!!erro && <ScaledText accessibilityLiveRegion="polite" style={[styles.sheetText, { color: '#C23B3B', marginTop: 10 }]}>{erro}</ScaledText>}

          <PressableScale onPress={start} style={[styles.primaryBtn, { backgroundColor: colors.wine }]}>
            <Ionicons name="sparkles-outline" size={18} color={COLORS.white} />
            <ScaledText style={styles.primaryBtnText}>{strings.find}</ScaledText>
          </PressableScale>
        </View>
      )}
    </Sheet>
  );
}

function Toggle({ on, colors }) {
  const v = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: on ? 1 : 0, friction: 7, tension: 140, useNativeDriver: true }).start();
  }, [on, v]);
  return (
    <View style={[styles.toggleTrack, { backgroundColor: on ? colors.wine : colors.border }]}>
      <Animated.View style={[styles.toggleThumb, { transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, 20] }) }] }]} />
    </View>
  );
}


/* ───────────────────────── Balão de mensagem ───────────────────────── */

function Bubble({ text, time, mine, read, colors, reduce }) {
  const enter = useRef(new Animated.Value(reduce ? 1 : 0)).current;

  useEffect(() => {
    if (reduce) {
      enter.setValue(1);
      return;
    }
    Animated.spring(enter, { toValue: 1, friction: 7, tension: 120, useNativeDriver: true }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Animated.View
      style={[
        styles.bubbleWrap,
        mine ? styles.bubbleWrapMine : styles.bubbleWrapTheirs,
        {
          opacity: enter,
          transform: [
            { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) },
            { scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1] }) },
          ],
        },
      ]}
    >
      <View
        style={[
          styles.bubble,
          mine
            ? { backgroundColor: colors.wine, borderBottomRightRadius: 5 }
            : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderBottomLeftRadius: 5 },
        ]}
      >
        <ScaledText selectable style={[styles.bubbleText, { color: mine ? COLORS.white : colors.text }]}>{text}</ScaledText>
        <View style={styles.bubbleMeta}>
          <ScaledText style={[styles.bubbleTime, { color: mine ? 'rgba(255,255,255,0.75)' : colors.muted }]}>{time}</ScaledText>
          {mine && (
            <Ionicons name={read ? 'checkmark-done' : 'checkmark'} size={14} color={read ? '#FFD9E2' : 'rgba(255,255,255,0.75)'} style={{ marginLeft: 4 }} />
          )}
        </View>
      </View>
    </Animated.View>
  );
}

// Corações rosa que sobem devagar pelo fundo da conversa (opção "Corações flutuantes").
const CORACOES = [
  { left: '6%', d: 0, size: 18, dur: 9000 },
  { left: '18%', d: 2600, size: 26, dur: 11000 },
  { left: '30%', d: 900, size: 16, dur: 8500 },
  { left: '42%', d: 4200, size: 30, dur: 12000 },
  { left: '54%', d: 1700, size: 20, dur: 9500 },
  { left: '66%', d: 3400, size: 24, dur: 10500 },
  { left: '78%', d: 600, size: 16, dur: 8000 },
  { left: '88%', d: 2200, size: 28, dur: 11500 },
  { left: '24%', d: 5600, size: 14, dur: 9000 },
  { left: '72%', d: 4800, size: 18, dur: 10000 },
];

function FloatingHearts({ reduce, dark }) {
  const { height } = useWindowDimensions();
  const color = dark ? '#F06292' : '#F48FB1';
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {CORACOES.map((s, i) => (
        <FloatingHeart key={i} spec={s} reduce={reduce} color={color} altura={height} />
      ))}
    </View>
  );
}

function FloatingHeart({ spec, reduce, color, altura }) {
  const v = useLoop(spec.dur, { reduce, delay: spec.d });
  // Com "reduzir movimento" ligado no aparelho, os corações ficam parados e discretos.
  const parado = reduce;
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: spec.left,
        bottom: 70,
        opacity: parado ? 0.25 : v.interpolate({ inputRange: [0, 0.12, 0.75, 1], outputRange: [0, 0.55, 0.4, 0] }),
        transform: [
          { translateY: parado ? -(spec.size * 6) : v.interpolate({ inputRange: [0, 1], outputRange: [0, -(altura - 160)] }) },
          { translateX: v.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 14, 0, -14, 0] }) },
          { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1.15] }) },
        ],
      }}
    >
      <Ionicons name="heart" size={spec.size} color={color} />
    </Animated.View>
  );
}


/* ───────────────────────── Tela de conversa ───────────────────────── */

function ChatScreen({ id, resumo, colors, dark, strings, idioma, reduce, onBack }) {
  const { preferences } = usePreferences();
  const showHearts = true; // corações sempre ativos (a opção saiu das configurações)
  const showQuick = preferences.respostasRapidasUsuario !== false;
  const showRead = preferences.confirmacaoLeituraUsuario !== false;
  const { width } = useWindowDimensions();
  const rota = `/mensagens/conversas/${id}`;
  const slide = useRef(new Animated.Value(0)).current;
  const sendAnim = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef(null);

  const [conversa, setConversa] = useState(resumo || null);
  const [historico, setHistorico] = useState([]);
  const [input, setInput] = useState('');
  const [erro, setErro] = useState('');
  const [erroEnvio, setErroEnvio] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [temAnteriores, setTemAnteriores] = useState(false);
  const [carregandoAnteriores, setCarregandoAnteriores] = useState(false);
  const [menu, setMenu] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [notice, setNotice] = useState(null);

  const cursor = useRef(null); // id da última mensagem já recebida
  const ultimaRecebida = useRef(0);
  const lida = useRef(0);
  const pendente = useRef(null); // reenvio seguro: mesma chave para o mesmo texto
  const emEnvio = useRef(false);
  const emBloqueio = useRef(false);
  const pertoDoFim = useRef(true);

  const hasText = input.trim().length > 0;
  const podeEnviar = !!conversa?.podeEnviar;

  useEffect(() => {
    Animated.timing(slide, { toValue: 1, duration: 360, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [slide]);

  useEffect(() => {
    Animated.spring(sendAnim, { toValue: hasText ? 1 : 0, friction: 6, tension: 150, useNativeDriver: true }).start();
  }, [hasText, sendAnim]);

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(null), 2600);
    return () => clearTimeout(t);
  }, [notice]);

  const goBack = useCallback(() => {
    Keyboard.dismiss();
    Animated.timing(slide, { toValue: 0, duration: 260, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(({ finished }) => {
      if (finished) onBack();
    });
  }, [slide, onBack]);

  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      goBack();
      return true;
    });
    return () => sub.remove();
  }, [goBack]);

  // Busca só o que chegou depois da última mensagem conhecida e marca como lida.
  const atualizar = useCallback(async (signal) => {
    const primeira = cursor.current === null;
    try {
      const { data } = await api.get(`${rota}/mensagens`, { signal, params: cursor.current ? { depois: cursor.current } : {} });
      if (signal?.aborted) return;
      setConversa(data.conversa);
      if (primeira) setTemAnteriores(!!data.temMais);
      if (data.mensagens.length) {
        cursor.current = data.mensagens[data.mensagens.length - 1].id;
        setHistorico((atual) => mesclarPorId(atual, data.mensagens).sort((a, b) => a.id - b.id));
      }
      setErro('');
      const ultimaDela = [...data.mensagens].reverse().find((m) => !m.propria)?.id ?? 0;
      ultimaRecebida.current = Math.max(ultimaRecebida.current, ultimaDela);
      if (pertoDoFim.current && ultimaRecebida.current > lida.current) {
        const ate = ultimaRecebida.current;
        await api.put(`${rota}/lida`, { ate }, { signal });
        lida.current = ate;
      }
    } catch (falha) {
      if (!signal?.aborted) setErro(mensagemDeErro(falha, strings.error));
    }
  }, [rota, strings.error]);

  useAtualizacao(true, atualizar, 3000);

  async function carregarAnteriores() {
    if (!historico.length || carregandoAnteriores) return;
    setCarregandoAnteriores(true);
    try {
      const { data } = await api.get(`${rota}/mensagens`, { params: { antes: historico[0].id } });
      pertoDoFim.current = false;
      setHistorico((atual) => mesclarPorId(data.mensagens, atual).sort((a, b) => a.id - b.id));
      setTemAnteriores(!!data.temMais);
    } catch (falha) {
      setErro(mensagemDeErro(falha, strings.error));
    } finally {
      setCarregandoAnteriores(false);
    }
  }

  async function send(texto) {
    const t = (texto ?? input).trim();
    if (!t || emEnvio.current || !podeEnviar) return;
    if (pendente.current?.texto !== t) pendente.current = { texto: t, chaveCliente: novaChave() };
    emEnvio.current = true;
    setEnviando(true);
    setErroEnvio('');
    try {
      const { data } = await api.post(`${rota}/mensagens`, pendente.current);
      pendente.current = null;
      pertoDoFim.current = true;
      setHistorico((atual) => mesclarPorId(atual, [data.mensagem]).sort((a, b) => a.id - b.id));
      setInput((atual) => (atual.trim() === t ? '' : atual));
    } catch (falha) {
      setInput((atual) => atual || t);
      setErroEnvio(mensagemDeErro(falha, strings.error));
    } finally {
      emEnvio.current = false;
      setEnviando(false);
    }
  }

  async function bloquear() {
    if (emBloqueio.current) return;
    emBloqueio.current = true;
    try {
      await api.put(`${rota}/bloqueio`);
      setConversa((atual) => ({ ...atual, podeEnviar: false }));
      setNotice(strings.blocked);
    } catch (falha) {
      setNotice(mensagemDeErro(falha, strings.error));
    } finally {
      emBloqueio.current = false;
      setConfirmando(false);
    }
  }

  const topInset = Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0;
  const anonima = !!conversa?.anonima;
  const displayName = conversa ? (anonima ? strings.anonName : conversa.nome) : '';
  const lidaPeloPar = conversa?.lidaPeloParAte ?? 0;
  const sendScale = sendAnim;
  const heartScale = sendAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        { overflow: 'hidden', backgroundColor: colors.background, opacity: slide.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }), transform: [{ translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [width, 0] }) }] },
      ]}
    >
      {showHearts && <FloatingHearts reduce={reduce} dark={dark} />}
      <SafeAreaView style={{ flex: 1 }}>
        {/* Cabeçalho */}
        <View style={[styles.chatHeader, { paddingTop: 12 + topInset }, dark && { backgroundColor: colors.heroTint }]}>
          <Pressable style={styles.chatHeaderBtn} onPress={goBack} accessibilityRole="button" accessibilityLabel={strings.back}>
            <Ionicons name="chevron-back" size={22} color={COLORS.white} />
          </Pressable>

          <Avatar name={anonima ? ANON : displayName || '?'} size={44} reduce={reduce} ringColor={COLORS.headerPink} />

          <View style={styles.chatHeaderTexts}>
            <ScaledText style={styles.chatHeaderName} numberOfLines={1}>{displayName || ' '}</ScaledText>
            <View style={styles.chatStatusRow}>
              {!!conversa && <ScaledText style={styles.chatHeaderStatus} numberOfLines={1}>{strings.topics[conversa.tema] || ''}</ScaledText>}
            </View>
          </View>

          <Pressable style={styles.chatHeaderBtn} onPress={() => setMenu(true)} accessibilityRole="button" accessibilityLabel="Menu">
            <Ionicons name="ellipsis-horizontal" size={20} color={COLORS.white} />
          </Pressable>
        </View>

        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            ref={scrollRef}
            style={{ flex: 1 }}
            contentContainerStyle={styles.chatScroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            scrollEventThrottle={100}
            onScroll={({ nativeEvent }) => {
              pertoDoFim.current = nativeEvent.contentSize.height - nativeEvent.contentOffset.y - nativeEvent.layoutMeasurement.height < 90;
            }}
            onContentSizeChange={() => {
              if (pertoDoFim.current) scrollRef.current?.scrollToEnd({ animated: true });
            }}
          >
            {temAnteriores && (
              <Pressable onPress={carregarAnteriores} disabled={carregandoAnteriores} style={styles.dayPill} accessibilityRole="button">
                <ScaledText style={[styles.dayPillText, { color: colors.wine }]}>{strings.earlier}</ScaledText>
              </Pressable>
            )}

            <FadeUp reduce={reduce} style={[styles.privacyPill, { backgroundColor: dark ? '#35202A' : '#FDE9EE', borderColor: colors.border }]}>
              <Ionicons name="lock-closed" size={13} color={colors.wine} />
              <ScaledText style={[styles.privacyText, { color: colors.muted }]}>
                {conversa?.souAnonima ? strings.privacyAnon : strings.privacyNote}
              </ScaledText>
            </FadeUp>

            {!conversa && !erro && <ActivityIndicator color={colors.wine} style={{ marginTop: 16 }} />}
            {!!erro && (
              <ScaledText accessibilityLiveRegion="polite" style={[styles.dayPillText, { color: '#C23B3B', textAlign: 'center', marginVertical: 8 }]}>{erro}</ScaledText>
            )}
            {!!conversa && !historico.length && !erro && (
              <View style={styles.dayPill}>
                <ScaledText style={[styles.dayPillText, { color: colors.muted }]}>{strings.noMessagesYet}</ScaledText>
              </View>
            )}

            {historico.map((m) => (
              <Bubble
                key={m.id}
                text={m.texto}
                time={horario(m.enviadaEm, idioma, true)}
                mine={m.propria}
                read={showRead && m.propria && m.id <= lidaPeloPar}
                colors={colors}
                reduce={reduce}
              />
            ))}
          </ScrollView>

          {!!notice && (
            <FadeUp reduce={reduce} from={-10} style={styles.noticeWrap}>
              <View style={[styles.notice, { backgroundColor: colors.text }]}>
                <ScaledText style={[styles.noticeText, { color: colors.background }]}>{notice}</ScaledText>
              </View>
            </FadeUp>
          )}

          {!!erroEnvio && (
            <ScaledText accessibilityLiveRegion="polite" style={[styles.dayPillText, { color: '#C23B3B', textAlign: 'center', paddingHorizontal: 16 }]}>{erroEnvio}</ScaledText>
          )}

          {podeEnviar ? (
            <>
              {/* Respostas rápidas */}
              {!hasText && showQuick && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickScroll} contentContainerStyle={styles.quickContent} keyboardShouldPersistTaps="handled">
                  {strings.quick.map((q) => (
                    <PressableScale key={q} scaleTo={0.93} onPress={() => send(q)} style={[styles.quickChip, { backgroundColor: dark ? '#35202A' : '#FDE9EE', borderColor: colors.border, opacity: enviando ? 0.55 : 1 }]}>
                      <ScaledText style={[styles.quickText, { color: colors.wine }]}>{q}</ScaledText>
                    </PressableScale>
                  ))}
                </ScrollView>
              )}

              {/* Campo de mensagem */}
              <View style={styles.composer}>
                <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    value={input}
                    onChangeText={setInput}
                    placeholder={strings.write}
                    placeholderTextColor={colors.muted}
                    multiline
                    maxLength={2000}
                    accessibilityLabel={strings.write}
                  />
                </View>
                <Pressable
                  onPress={() => (hasText ? send() : send('💗'))}
                  disabled={enviando}
                  style={[styles.sendBtn, { backgroundColor: colors.wine, opacity: enviando ? 0.6 : 1 }]}
                  accessibilityRole="button"
                  accessibilityLabel={hasText ? 'Enviar' : '💗'}
                >
                  <Animated.View style={[styles.sendIcon, { transform: [{ scale: heartScale }] }]}>
                    <Ionicons name="heart" size={22} color={COLORS.white} />
                  </Animated.View>
                  <Animated.View style={[styles.sendIcon, { transform: [{ scale: sendScale }, { rotate: sendAnim.interpolate({ inputRange: [0, 1], outputRange: ['-45deg', '0deg'] }) }] }]}>
                    <Ionicons name="send" size={20} color={COLORS.white} style={{ marginLeft: 2 }} />
                  </Animated.View>
                </Pressable>
              </View>
            </>
          ) : (
            !!conversa && (
              <ScaledText accessibilityLiveRegion="polite" style={[styles.dayPillText, { color: colors.muted, textAlign: 'center', padding: 16 }]}>{strings.unavailable}</ScaledText>
            )
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>

      {/* Menu da conversa */}
      <Sheet visible={menu} onClose={() => { setMenu(false); setConfirmando(false); }} colors={colors}>
        <View style={{ paddingBottom: 8 }}>
          {confirmando ? (
            <View>
              <ScaledText style={[styles.sheetTitle, { color: colors.text, fontSize: 18 }]}>{strings.blockText}</ScaledText>
              <PressableScale onPress={async () => { await bloquear(); setMenu(false); }} style={[styles.primaryBtn, { backgroundColor: '#C23B3B' }]}>
                <ScaledText style={styles.primaryBtnText}>{strings.block}</ScaledText>
              </PressableScale>
              <Pressable style={[styles.menuRow, { borderTopColor: 'transparent', justifyContent: 'center' }]} onPress={() => setConfirmando(false)}>
                <ScaledText style={[styles.menuLabel, { color: colors.muted }]}>{strings.cancel}</ScaledText>
              </Pressable>
            </View>
          ) : (
            <>
              {podeEnviar && (
                <Pressable style={[styles.menuRow, { borderTopColor: colors.border }]} onPress={() => setConfirmando(true)} accessibilityRole="button">
                  <View style={[styles.menuIcon, { backgroundColor: dark ? '#35202A' : '#FDE9EE' }]}>
                    <Ionicons name="ban-outline" size={20} color="#C23B3B" />
                  </View>
                  <ScaledText style={[styles.menuLabel, { color: '#C23B3B' }]}>{strings.block}</ScaledText>
                </Pressable>
              )}
              <Pressable
                style={[styles.helpRow, { backgroundColor: dark ? '#4D2733' : '#FBD3DC' }]}
                onPress={() => {
                  setMenu(false);
                  Linking.openURL('tel:188').catch(() => setNotice(strings.helpNowText));
                }}
              >
                <Ionicons name="call-outline" size={22} color={colors.wine} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <ScaledText style={[styles.menuLabel, { color: colors.wine }]}>{strings.helpNow}</ScaledText>
                  <ScaledText style={[styles.toggleText, { color: colors.muted }]}>{strings.helpNowText}</ScaledText>
                </View>
              </Pressable>
            </>
          )}
        </View>
      </Sheet>
    </Animated.View>
  );
}

/* ───────────────────────── Tela Mensagens ───────────────────────── */

export default function Mensagens() {
  const { colors, dark, preferences } = usePreferences();
  const navigation = useNavigation();
  const focada = useIsFocused();
  const user = useUsuarioExibicao();
  const { width, height: windowHeight } = useWindowDimensions();
  const reduce = useReduceMotion();

  // Web: trava a rolagem da página inteira, só as listas internas rolam.
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return undefined;
    const html = document.documentElement;
    const body = document.body;
    const prev = { html: html.style.overflow, body: body.style.overflow };
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prev.html;
      body.style.overflow = prev.body;
    };
  }, []);
  const idioma = preferences.idiomaUsuario || 'pt-BR';
  const strings = MSG_TEXTS[idioma] || MSG_TEXTS['pt-BR'];

  const [fontsLoaded] = useFonts({
    BricolageGrotesque_400Regular,
    BricolageGrotesque_500Medium,
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    Nunito_400Regular,
  });

  const [conversas, setConversas] = useState([]);
  const [pareamento, setPareamento] = useState(null); // tema da fila de espera, se houver
  const [temMais, setTemMais] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState(null);
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [buscandoMais, setBuscandoMais] = useState(false);
  // Conversas de exemplo com outras usuárias (abrem na tela ConversaComunidade).
  const [exemplos, setExemplos] = useState(() => listarConversas());
  useEffect(() => { if (focada) setExemplos([...listarConversas()]); }, [focada]);

  const pagina = useRef(1);
  const sequencia = useRef(0);
  const esperando = useRef(false);
  const conhecidas = useRef(new Set());
  const abrirRef = useRef(() => {});

  // Header com a mesma lógica da Home: cresce se o texto quebrar, mantendo a sobreposição do card.
  const cardOverlap = (width * 62) / 412;
  const baseHeaderHeight = (width * 238) / 412;
  const [headerContentHeight, setHeaderContentHeight] = useState(0);
  const headerHeight = Math.max(baseHeaderHeight, headerContentHeight + cardOverlap + 20);

  const fabWave = useLoop(2000, { reduce });

  const abrir = useCallback((id) => setOpenId(id), []);
  abrirRef.current = abrir;

  const atualizar = useCallback(async (signal) => {
    if (!user) {
      setCarregando(false);
      return;
    }
    const versao = ++sequencia.current;
    try {
      const { data } = await api.get('/mensagens/conversas', { signal });
      if (signal?.aborted || versao !== sequencia.current) return;
      setConversas((atual) => (pagina.current === 1
        ? data.conversas
        : mesclarPorId(data.conversas, atual.filter((c) => !data.conversas.some((n) => n.id === c.id)))));
      if (pagina.current === 1) setTemMais(!!data.temMais);
      setPareamento(data.pareamento || null);
      setErro('');
      // Alguém entrou na fila com o mesmo tema: a conversa nova abre sozinha.
      if (esperando.current && !data.pareamento) {
        esperando.current = false;
        const nova = data.conversas.find((c) => !conhecidas.current.has(c.id));
        if (nova) abrirRef.current(nova.id);
      }
      if (data.pareamento) esperando.current = true;
      conhecidas.current = new Set(data.conversas.map((c) => c.id));
    } catch (falha) {
      if (!signal?.aborted && versao === sequencia.current) setErro(mensagemDeErro(falha, strings.error));
    } finally {
      if (!signal?.aborted && versao === sequencia.current) setCarregando(false);
    }
  }, [user, strings.error]);

  useAtualizacao(focada, atualizar, 5000);

  async function carregarMais() {
    if (buscandoMais) return;
    setBuscandoMais(true);
    try {
      const proxima = pagina.current + 1;
      const { data } = await api.get('/mensagens/conversas', { params: { pagina: proxima } });
      pagina.current = proxima;
      setConversas((atual) => mesclarPorId(atual, data.conversas));
      setTemMais(!!data.temMais);
    } catch (falha) {
      setErro(mensagemDeErro(falha, strings.error));
    } finally {
      setBuscandoMais(false);
    }
  }

  async function buscar(tema, anonima) {
    const resposta = await api.post('/mensagens/pareamento', { tema, anonima });
    setNewChatOpen(false);
    if (resposta.data?.conversaId) {
      esperando.current = false;
      setPareamento(null);
      setOpenId(resposta.data.conversaId);
      atualizar();
    } else {
      esperando.current = true;
      setPareamento(tema);
    }
  }

  async function cancelarBusca() {
    try {
      await api.delete('/mensagens/pareamento');
      esperando.current = false;
      setPareamento(null);
    } catch (falha) {
      setErro(mensagemDeErro(falha, strings.error));
    }
  }

  const fecharConversa = useCallback(() => {
    setOpenId(null);
    pagina.current = 1;
    atualizar();
  }, [atualizar]);

  function handleTabPress(tab) {
    if (tab.route === 'Mensagens') return;
    if (tab.route === 'Perfil') navigation.navigate('Perfil', { id: user?.codUsuario ?? user?.id });
    else if (tab.route) navigation.navigate(tab.route);
  }

  if (!fontsLoaded) return null;

  const smooth = () => LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  const wave = (v) => ({
    opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }),
    transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.7] }) }],
  });
  const pinkSurface = dark ? '#35202A' : '#FDE9EE';
  const nomeDe = (c) => (c.anonima ? strings.anonName : c.nome);

  const visiveis = conversas.filter((c) => {
    if (filter === 'unread' && !c.naoLidas) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return nomeDe(c).toLowerCase().includes(q) || (c.ultimaMensagem || '').toLowerCase().includes(q);
  });
  const exemplosVisiveis = exemplos.filter((e) => {
    if (filter === 'unread' && !e.naoLidas) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const ultima = e.mensagens[e.mensagens.length - 1];
    return nomeDe({ nome: e.nome }).toLowerCase().includes(q) || (ultima?.texto || '').toLowerCase().includes(q);
  });
  const totalVisiveis = exemplosVisiveis.length + visiveis.length;
  const resumoAberto = conversas.find((c) => c.id === openId) || null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }, Platform.OS === 'web' ? { height: windowHeight, maxHeight: windowHeight } : null, styles.noOverflow]}>
      <View style={{ flex: 1 }}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          {/* HEADER */}
          <ImageBackground source={dark ? require('../../assets/homeheader-escuro.png') : require('../../assets/homeheader.png')} style={[styles.header, { height: headerHeight }]} resizeMode="stretch">
            <View
              style={styles.headerContent}
              onLayout={(e) => {
                const h = e.nativeEvent.layout.height;
                setHeaderContentHeight((c) => (Math.abs(c - h) > 0.5 ? h : c));
              }}
            >
              <View style={styles.headerTopRow}>
                <View style={styles.headerPill}>
                  <Ionicons name="lock-closed" size={12} color={COLORS.white} />
                  <ScaledText style={styles.headerPillText} numberOfLines={1}>{strings.privatePill}</ScaledText>
                </View>
              </View>
              <ScaledText style={styles.headerTitle}>{strings.title}</ScaledText>
              <ScaledText style={styles.headerSubtitle}>{strings.subtitle}</ScaledText>
            </View>
          </ImageBackground>

          <View style={[styles.content, { marginTop: -cardOverlap }]}>
            {/* AGUARDANDO OUTRA USUÁRIA (fila real no banco) */}
            {!!pareamento && (
              <FadeUp reduce={reduce} style={[styles.listCard, { backgroundColor: colors.card, borderColor: colors.border, marginBottom: 16, padding: 16, flexDirection: 'row', alignItems: 'center' }]}>
                <View style={[styles.emptyIcon, { backgroundColor: pinkSurface, width: 48, height: 48, borderRadius: 24, marginBottom: 0, marginRight: 12 }]}>
                  <Ionicons name="heart" size={22} color={colors.wine} />
                </View>
                <View style={{ flex: 1 }}>
                  <ScaledText style={[styles.rowName, { color: colors.text }]}>{strings.waitingTitle}</ScaledText>
                  <ScaledText style={[styles.rowPreview, { color: colors.muted }]}>
                    {strings.waitingText((strings.topics[pareamento] || pareamento).toLowerCase())}
                  </ScaledText>
                </View>
                <Pressable onPress={cancelarBusca} accessibilityRole="button" hitSlop={8} style={{ paddingLeft: 10 }}>
                  <ScaledText style={[styles.rowName, { color: colors.wine, fontSize: 13 }]}>{strings.cancelSearch}</ScaledText>
                </Pressable>
              </FadeUp>
            )}

            {/* BUSCA + FILTROS */}
            <View style={[styles.searchBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="search-outline" size={18} color={colors.muted} />
              <TextInput
                style={[styles.searchInput, { color: colors.text }]}
                value={query}
                onChangeText={setQuery}
                placeholder={strings.search}
                placeholderTextColor={colors.muted}
                accessibilityLabel={strings.search}
              />
              {query.length > 0 && (
                <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityLabel="Limpar">
                  <Ionicons name="close-circle" size={18} color={colors.muted} />
                </Pressable>
              )}
            </View>
            <View style={styles.filtersRow}>
              {[['all', strings.fAll], ['unread', strings.fUnread]].map(([k, label]) => (
                <Chip
                  key={k}
                  label={label}
                  on={filter === k}
                  onPress={() => {
                    smooth();
                    setFilter(k);
                  }}
                  colors={colors}
                />
              ))}
            </View>

            {/* LISTA */}
            {carregando && !exemplosVisiveis.length ? (
              <ActivityIndicator color={colors.wine} style={{ marginTop: 32 }} />
            ) : !user ? (
              <EmptyState colors={colors} strings={strings} reduce={reduce} pinkSurface={pinkSurface} title={strings.emptyTitle} text={strings.loginNeeded} />
            ) : totalVisiveis === 0 ? (
              erro && !conversas.length && !exemplos.length ? (
                <View style={styles.empty}>
                  <ScaledText style={[styles.emptyText, { color: colors.muted }]}>{erro}</ScaledText>
                  <Pressable onPress={() => atualizar()} accessibilityRole="button" style={{ marginTop: 12 }}>
                    <ScaledText style={[styles.rowName, { color: colors.wine }]}>{strings.retry}</ScaledText>
                  </Pressable>
                </View>
              ) : (
                <EmptyState
                  colors={colors}
                  strings={strings}
                  reduce={reduce}
                  pinkSurface={pinkSurface}
                  title={conversas.length || exemplos.length ? strings.emptySearch : strings.emptyTitle}
                  text={conversas.length || exemplos.length ? '' : strings.emptyText}
                />
              )
            ) : (
              <View style={[styles.listCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {exemplosVisiveis.map((e, i) => {
                  const ultima = e.mensagens[e.mensagens.length - 1];
                  const previa = ultima ? `${ultima.de === 'eu' ? `${strings.you}: ` : ''}${ultima.texto}` : strings.noMessagesYet;
                  return (
                    <FadeUp key={`ex-${filter}-${e.id}`} index={i} reduce={reduce}>
                      <PressableScale
                        onPress={() => navigation.navigate('ConversaComunidade', { id: e.id })}
                        scaleTo={0.98}
                        style={[styles.threadRow, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}
                        accessibilityRole="button"
                        accessibilityLabel={`${e.nome}`}
                      >
                        <View style={styles.rowAvatar}>
                          <Avatar name={e.nome} size={50} online={e.online} reduce={reduce} ringColor={colors.card} />
                        </View>
                        <View style={styles.rowTexts}>
                          <View style={styles.rowTop}>
                            <ScaledText style={[styles.rowName, { color: colors.text }]} numberOfLines={1}>{e.nome}</ScaledText>
                            {(e.tema || e.topico) ? <TopicTag topic={e.tema} label={(e.tema && strings.topics[e.tema]) || e.topico} /> : null}
                          </View>
                          <ScaledText style={[styles.rowPreview, { color: e.naoLidas ? colors.text : colors.muted, fontFamily: e.naoLidas ? FONT.semibold : FONT.regular }]} numberOfLines={1}>
                            {previa}
                          </ScaledText>
                        </View>
                        <View style={styles.rowSide}>
                          <ScaledText style={[styles.rowTime, { color: e.naoLidas ? colors.wine : colors.muted, fontFamily: e.naoLidas ? FONT.bold : FONT.regular }]}>
                            {e.hora}
                          </ScaledText>
                          {e.naoLidas > 0 ? <UnreadBadge count={e.naoLidas} reduce={reduce} /> : <View style={{ height: 20 }} />}
                        </View>
                      </PressableScale>
                    </FadeUp>
                  );
                })}
                {visiveis.map((c, i) => {
                  const nome = nomeDe(c);
                  return (
                    <FadeUp key={`${filter}-${c.id}`} index={i} reduce={reduce}>
                      <PressableScale
                        onPress={() => abrir(c.id)}
                        scaleTo={0.98}
                        style={[styles.threadRow, (i > 0 || exemplosVisiveis.length > 0) && { borderTopWidth: 1, borderTopColor: colors.border }]}
                        accessibilityRole="button"
                      >
                        <View style={styles.rowAvatar}>
                          <Avatar name={c.anonima ? ANON : nome} size={50} reduce={reduce} ringColor={colors.card} />
                        </View>
                        <View style={styles.rowTexts}>
                          <View style={styles.rowTop}>
                            <ScaledText style={[styles.rowName, { color: colors.text }]} numberOfLines={1}>{nome}</ScaledText>
                            <TopicTag topic={c.tema} label={strings.topics[c.tema] || c.tema} />
                          </View>
                          <ScaledText style={[styles.rowPreview, { color: c.naoLidas ? colors.text : colors.muted, fontFamily: c.naoLidas ? FONT.semibold : FONT.regular }]} numberOfLines={1}>
                            {c.ultimaMensagem ? `${c.ultimaEPropria ? `${strings.you}: ` : ''}${c.ultimaMensagem}` : strings.noMessagesYet}
                          </ScaledText>
                        </View>
                        <View style={styles.rowSide}>
                          <ScaledText style={[styles.rowTime, { color: c.naoLidas ? colors.wine : colors.muted, fontFamily: c.naoLidas ? FONT.bold : FONT.regular }]}>
                            {horario(c.ultimaEnviadaEm, idioma, true)}
                          </ScaledText>
                          {c.naoLidas > 0 ? <UnreadBadge count={c.naoLidas} reduce={reduce} /> : <View style={{ height: 20 }} />}
                        </View>
                      </PressableScale>
                    </FadeUp>
                  );
                })}
              </View>
            )}

            {temMais && !carregando && (
              <Pressable onPress={carregarMais} disabled={buscandoMais} accessibilityRole="button" style={{ alignItems: 'center', paddingVertical: 16 }}>
                <ScaledText style={[styles.rowName, { color: colors.wine }]}>{strings.moreChats}</ScaledText>
              </Pressable>
            )}
          </View>
        </ScrollView>

        {/* BOTÃO NOVA CONVERSA */}
        {!!user && (
          <View style={styles.fabWrap} pointerEvents="box-none">
            <Animated.View style={[styles.fabRing, { backgroundColor: colors.wine }, wave(fabWave)]} pointerEvents="none" />
            <PressableScale onPress={() => setNewChatOpen(true)} scaleTo={0.88} style={[styles.fab, { backgroundColor: colors.wine }]} accessibilityRole="button" accessibilityLabel={strings.newChat}>
              <Ionicons name="add" size={30} color={COLORS.white} />
            </PressableScale>
          </View>
        )}
      </View>

      <AppTabBar image={require('../../assets/mapafooter.png')} tabs={TABS} activeKey="Mensagens" onTabPress={handleTabPress} />

      <NewChatSheet visible={newChatOpen} onClose={() => setNewChatOpen(false)} onBuscar={buscar} colors={colors} dark={dark} strings={strings} reduce={reduce} />

      {openId !== null && (
        <ChatScreen
          key={openId}
          id={openId}
          resumo={resumoAberto}
          colors={colors}
          dark={dark}
          strings={strings}
          idioma={idioma}
          reduce={reduce}
          onBack={fecharConversa}
        />
      )}
    </SafeAreaView>
  );
}

function EmptyState({ colors, strings, reduce, pinkSurface, title, text }) {
  const v = useLoop(2400, { reduce, bounce: true });
  return (
    <FadeUp reduce={reduce} style={styles.empty}>
      <Animated.View style={[styles.emptyIcon, { backgroundColor: pinkSurface, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) }] }]}>
        <Ionicons name="chatbubbles-outline" size={40} color={colors.wine} />
      </Animated.View>
      <ScaledText style={[styles.emptyTitle, { color: colors.text }]}>{title ?? strings.emptyTitle}</ScaledText>
      <ScaledText style={[styles.emptyText, { color: colors.muted }]}>{text ?? strings.emptyText}</ScaledText>
    </FadeUp>
  );
}

/* ───────────────────────── Estilos ───────────────────────── */

const cardShadow = {
  shadowColor: '#A81D37',
  shadowOpacity: 0.12,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  noOverflow: { overflow: 'hidden' },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 110 },

  /* Header */
  header: { width: '100%' },
  headerContent: { paddingHorizontal: 24, paddingTop: 44 },
  headerTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  headerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 6,
    flexShrink: 1,
  },
  headerPillText: { color: COLORS.white, fontSize: 12, fontFamily: FONT.bold, flexShrink: 1 },
  headerButton: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' },
  headerButtonBadge: { position: 'absolute', top: -4, right: -4, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  headerPillBadge: { minWidth: 18, height: 18, borderRadius: 9, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  headerPillBadgeText: { fontSize: 11, fontFamily: FONT.extrabold },
  headerTitle: { fontSize: 30, fontFamily: FONT.extrabold, color: COLORS.white, marginTop: 12 },
  headerSubtitle: { fontFamily: FONT.regular, fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 8 },

  content: { paddingHorizontal: 16 },

  /* Online agora */
  onlineCard: { borderRadius: 18, borderWidth: 1, paddingTop: 14, paddingBottom: 12, marginBottom: 20, ...cardShadow },
  onlineHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 12 },
  liveDotBox: { width: 12, height: 12, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  liveDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: COLORS.online },
  liveRing: { position: 'absolute', width: 9, height: 9, borderRadius: 5, backgroundColor: COLORS.online },
  onlineTitle: { fontSize: 14, fontFamily: FONT.bold },
  onlineCount: { fontSize: 12, fontFamily: FONT.regular, marginLeft: 6 },
  onlineRow: { paddingHorizontal: 12 },
  onlineItem: { width: 70, alignItems: 'center' },
  onlineName: { fontSize: 11, fontFamily: FONT.semibold, marginTop: 6, maxWidth: 66 },
  onlineDotWrap: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: COLORS.online,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onlineDotRing: { position: 'absolute', width: 15, height: 15, borderRadius: 8, backgroundColor: COLORS.online },

  /* Abas */
  segment: { flexDirection: 'row', borderRadius: 99, padding: 4, marginBottom: 18 },
  segmentThumb: { position: 'absolute', top: 4, left: 4, bottom: 4, borderRadius: 99 },
  segmentBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 11, gap: 6 },
  segmentText: { fontSize: 14, fontFamily: FONT.bold },
  segmentBadge: { minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center' },
  segmentBadgeText: { fontSize: 11, fontFamily: FONT.extrabold },

  /* Pedidos */
  requestsCard: { borderRadius: 20, borderWidth: 1, padding: 14, marginBottom: 16 },
  requestsHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  requestsTitle: { flex: 1, fontSize: 15, fontFamily: FONT.extrabold },
  requestsCount: { minWidth: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  requestsCountText: { color: COLORS.white, fontSize: 11, fontFamily: FONT.extrabold },
  requestRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 8, gap: 12 },
  requestTexts: { flex: 1 },
  requestText: { fontSize: 13, lineHeight: 18, fontFamily: FONT.regular },
  requestActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  reqBtn: { borderRadius: 99, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 7 },
  reqBtnText: { fontSize: 12, fontFamily: FONT.bold },

  /* Busca e filtros */
  searchBox: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, borderWidth: 1, paddingHorizontal: 14, height: 46, gap: 10, marginBottom: 12 },
  searchInput: { flex: 1, fontSize: 14, fontFamily: FONT.regular, paddingVertical: 0 },
  filtersRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 99, borderWidth: 1.5 },
  chipText: { fontSize: 13, fontFamily: FONT.bold },

  /* Lista de conversas */
  listCard: { borderRadius: 22, borderWidth: 1, overflow: 'hidden', ...cardShadow },
  threadRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 14 },
  rowAvatar: { marginRight: 12 },
  rowTexts: { flex: 1, minWidth: 0 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  rowName: { fontSize: 15, fontFamily: FONT.extrabold, flexShrink: 1 },
  rowPreview: { fontSize: 13, fontFamily: FONT.regular },
  rowTyping: { flexDirection: 'row', alignItems: 'center' },
  rowSide: { alignItems: 'flex-end', marginLeft: 10, gap: 6 },
  rowTime: { fontSize: 11 },
  topicTag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
  topicTagText: { fontSize: 10, fontFamily: FONT.semibold },
  unreadBadge: { minWidth: 20, height: 20, borderRadius: 10, backgroundColor: COLORS.wine, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  unreadHalo: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: 10, backgroundColor: COLORS.wine },
  unreadText: { color: COLORS.white, fontSize: 11, fontFamily: FONT.extrabold },

  empty: { alignItems: 'center', paddingVertical: 36, paddingHorizontal: 24 },
  emptyIcon: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontFamily: FONT.extrabold, marginBottom: 6 },
  emptyText: { fontSize: 13, lineHeight: 19, fontFamily: FONT.regular, textAlign: 'center' },

  /* Salas */
  sectionTitle: { fontSize: 21, fontFamily: FONT.extrabold },
  sectionText: { fontSize: 13, fontFamily: FONT.regular, marginTop: 4, marginBottom: 14 },
  roomCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 20, borderWidth: 1, padding: 14, marginBottom: 12, ...cardShadow },
  roomTile: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  roomTexts: { flex: 1, marginHorizontal: 12 },
  roomName: { fontSize: 15, fontFamily: FONT.extrabold },
  roomDesc: { fontSize: 12, lineHeight: 17, fontFamily: FONT.regular, marginTop: 2 },
  roomMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  roomLive: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.online, marginRight: 6 },
  roomMetaText: { fontSize: 11, fontFamily: FONT.regular },
  roomBtn: { flexDirection: 'row', alignItems: 'center', borderRadius: 99, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 7 },
  roomBtnText: { fontSize: 12, fontFamily: FONT.bold },

  /* FAB */
  fabWrap: { position: 'absolute', right: 20, bottom: 20, width: 58, height: 58, alignItems: 'center', justifyContent: 'center' },
  fabRing: { position: 'absolute', width: 58, height: 58, borderRadius: 29 },
  fab: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', shadowColor: '#A81D37', shadowOpacity: 0.4, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 6 },

  /* Sheet */
  sheetRoot: { flex: 1, justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 10, paddingBottom: 30 },
  sheetHandle: { width: 44, height: 5, borderRadius: 3, alignSelf: 'center', marginBottom: 14 },
  sheetTitle: { fontSize: 22, fontFamily: FONT.extrabold, paddingHorizontal: 22 },
  sheetText: { fontSize: 13, lineHeight: 19, fontFamily: FONT.regular, paddingHorizontal: 22, marginTop: 6 },
  sheetChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 22, marginTop: 16 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 22, marginTop: 18, paddingVertical: 14, borderTopWidth: 1, borderBottomWidth: 1 },
  toggleTitle: { fontSize: 14, fontFamily: FONT.bold },
  toggleText: { fontSize: 12, fontFamily: FONT.regular, marginTop: 2 },
  toggleTrack: { width: 48, height: 28, borderRadius: 14, padding: 4, justifyContent: 'center' },
  toggleThumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: COLORS.white },
  primaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginHorizontal: 22, marginTop: 18, borderRadius: 99, paddingVertical: 15 },
  primaryBtnText: { color: COLORS.white, fontSize: 15, fontFamily: FONT.extrabold },
  radarBox: { alignItems: 'center', paddingHorizontal: 22, paddingBottom: 12 },
  radarArea: { width: 200, height: 200, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  radarRing: { position: 'absolute', width: 120, height: 120, borderRadius: 60, borderWidth: 1.5 },
  radarCore: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  menuRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 22, borderTopWidth: 1 },
  menuIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  menuLabel: { fontSize: 15, fontFamily: FONT.bold },
  helpRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 22, marginTop: 10, padding: 14, borderRadius: 18 },

  /* Conversa */
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: COLORS.headerPink,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  chatHeaderBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' },
  chatHeaderTexts: { flex: 1, minWidth: 0 },
  chatHeaderName: { color: COLORS.white, fontSize: 18, fontFamily: FONT.extrabold },
  chatStatusRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  chatHeaderStatus: { color: 'rgba(255,255,255,0.9)', fontSize: 12, fontFamily: FONT.semibold },
  chatScroll: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12 },
  privacyPill: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'center', borderRadius: 16, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8, marginBottom: 14, maxWidth: '94%' },
  privacyText: { fontSize: 11, lineHeight: 15, fontFamily: FONT.regular, flexShrink: 1 },
  dayPill: { alignSelf: 'center', marginBottom: 8 },
  dayPillText: { fontSize: 11, fontFamily: FONT.semibold },

  bubbleWrap: { maxWidth: '82%', marginTop: 8 },
  bubbleWrapMine: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  bubbleWrapTheirs: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  senderName: { fontSize: 11, fontFamily: FONT.bold, marginBottom: 3, marginLeft: 6 },
  bubble: { borderRadius: 20, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 7 },
  bubbleText: { fontSize: 15, lineHeight: 21, fontFamily: FONT.comment },
  bubbleMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', marginTop: 3 },
  bubbleTime: { fontSize: 10, fontFamily: FONT.regular },
  reactionBadge: { position: 'absolute', bottom: -12, borderRadius: 14, borderWidth: 1, paddingHorizontal: 6, paddingVertical: 2 },
  picker: { flexDirection: 'row', borderRadius: 99, borderWidth: 1, paddingHorizontal: 6, paddingVertical: 4, marginTop: 16, ...cardShadow },
  pickerBtn: { paddingHorizontal: 6, paddingVertical: 2 },

  noticeWrap: { position: 'absolute', top: 8, left: 0, right: 0, alignItems: 'center' },
  notice: { borderRadius: 14, paddingHorizontal: 16, paddingVertical: 10 },
  noticeText: { fontSize: 13, fontFamily: FONT.bold },

  quickScroll: { flexGrow: 0 },
  quickContent: { paddingHorizontal: 16, paddingBottom: 8, gap: 8 },
  quickChip: { borderRadius: 99, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8 },
  quickText: { fontSize: 13, fontFamily: FONT.bold },

  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, paddingHorizontal: 16, paddingBottom: 12, paddingTop: 4 },
  inputWrap: { flex: 1, borderRadius: 24, borderWidth: 1, paddingHorizontal: 16, minHeight: 48, justifyContent: 'center' },
  input: { fontSize: 15, fontFamily: FONT.comment, maxHeight: 110, paddingTop: Platform.OS === 'ios' ? 12 : 8, paddingBottom: Platform.OS === 'ios' ? 12 : 8 },
  sendBtn: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', ...cardShadow },
  sendIcon: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
});