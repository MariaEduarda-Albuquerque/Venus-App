import { Text as ScaledText } from '../../context/ScaledText';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutAnimation,
  Linking,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePreferences } from '../../context/PreferencesContext';
import { FONT, ScreenHeader, useConfigFonts } from './ConfigUI';
import AvisoFaleConosco from './AvisoFaleConosco';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

/* ───────────── Textos da tela ───────────── */

const T = {
  'pt-BR': {
    title: 'Central de ajuda',
    subtitle: 'Vamos explorar mais dicas sobre o Vênus',
    search: 'Buscar uma dúvida…',
    cats: { all: 'Todas', diario: 'Diário', mapa: 'Mapa', conta: 'Conta' },
    emptyTitle: 'Não encontramos nada',
    emptyText: 'Tente outras palavras ou fale com a nossa equipe aqui embaixo.',
    helpful: 'Isso ajudou?',
    yes: 'Sim',
    no: 'Não',
    thanks: 'Obrigada pelo retorno 💛',
    thanksNo: 'Obrigada! Se quiser, fale com o suporte logo abaixo.',
    urgentTitle: 'Precisa de ajuda agora?',
    urgentText: 'Ligações gratuitas, 24 horas por dia.',
    urgent: [
      { n: '192', label: 'SAMU', desc: 'Urgências médicas', icon: 'medkit-outline' },
      { n: '188', label: 'CVV', desc: 'Apoio emocional', icon: 'heart-outline' },
      { n: '180', label: 'Ligue 180', desc: 'Violência contra a mulher', icon: 'shield-checkmark-outline' },
    ],
  },
  es: {
    title: 'Centro de ayuda',
    subtitle: 'Exploremos más consejos sobre Vênus',
    search: 'Buscar una duda…',
    cats: { all: 'Todas', diario: 'Diario', mapa: 'Mapa', conta: 'Cuenta' },
    emptyTitle: 'No encontramos nada',
    emptyText: 'Prueba con otras palabras o habla con nuestro equipo aquí abajo.',
    helpful: '¿Te ayudó?',
    yes: 'Sí',
    no: 'No',
    thanks: 'Gracias por tu opinión 💛',
    thanksNo: '¡Gracias! Si quieres, habla con soporte aquí abajo.',
    urgentTitle: '¿Necesitas ayuda ahora?',
    urgentText: 'Llamadas gratuitas, las 24 horas.',
    urgent: [
      { n: '192', label: 'SAMU', desc: 'Urgencias médicas', icon: 'medkit-outline' },
      { n: '188', label: 'CVV', desc: 'Apoyo emocional (Brasil)', icon: 'heart-outline' },
      { n: '180', label: 'Ligue 180', desc: 'Violencia contra la mujer', icon: 'shield-checkmark-outline' },
    ],
  },
  en: {
    title: 'Help center',
    subtitle: "Let's explore more tips about Vênus",
    search: 'Search a question…',
    cats: { all: 'All', diario: 'Journal', mapa: 'Map', conta: 'Account' },
    emptyTitle: 'We found nothing',
    emptyText: 'Try other words or talk to our team below.',
    helpful: 'Was this helpful?',
    yes: 'Yes',
    no: 'No',
    thanks: 'Thanks for your feedback 💛',
    thanksNo: 'Thanks! If you like, contact support below.',
    urgentTitle: 'Need help right now?',
    urgentText: 'Free calls, 24 hours a day.',
    urgent: [
      { n: '192', label: 'SAMU', desc: 'Medical emergencies', icon: 'medkit-outline' },
      { n: '188', label: 'CVV', desc: 'Emotional support (Brazil)', icon: 'heart-outline' },
      { n: '180', label: 'Ligue 180', desc: 'Violence against women', icon: 'shield-checkmark-outline' },
    ],
  },
};

// [categoria, ícone, pergunta, resposta] — mesma ordem em todos os idiomas
const FAQ = {
  'pt-BR': [
    ['diario', 'moon-outline', 'Como funciona o Diário de Saúde e o meu ciclo?', 'Registre o início do seu ciclo no calendário. Depois de 3 ciclos, o Vênus começa a prever automaticamente sua próxima menstruação.'],
    ['mapa', 'location-outline', 'Como encontro o posto de saúde mais perto de mim?', 'Abra a área de localização e permita o acesso à localização para ver unidades próximas. Você também pode pesquisar manualmente por bairro.'],
    ['conta', 'settings-outline', 'Como altero minhas preferências?', 'Entre em Perfil > Configurações para ajustar aparência, idioma, notificações e filtros de interesse. Lembre-se de tocar em Salvar quando a tela oferecer essa opção.'],
    ['conta', 'lock-closed-outline', 'Como peço para apagar meus dados?', 'Envie um e-mail para a equipe do Vênus pelo botão “Fale conosco”, aqui embaixo, pedindo a exclusão. Você também pode pedir acesso ou correção dos seus dados.'],
  ],
  es: [
    ['diario', 'moon-outline', '¿Cómo funciona el Diario de Salud?', 'Registra el inicio de tu ciclo y añade síntomas o estado de ánimo cuando quieras. Las predicciones son estimaciones.'],
    ['mapa', 'location-outline', '¿Cómo encuentro un centro de salud cercano?', 'Abre la ubicación y permite el acceso, o busca manualmente por barrio.'],
    ['conta', 'settings-outline', '¿Cómo cambio mis preferencias?', 'Ve a Perfil > Configuración para ajustar apariencia, idioma, notificaciones y filtros.'],
    ['conta', 'lock-closed-outline', '¿Cómo pido que borren mis datos?', 'Escribe al equipo de Vênus con el botón “Contáctanos”, aquí abajo, solicitando la eliminación. También puedes pedir acceso o corrección.'],
  ],
  en: [
    ['diario', 'moon-outline', 'How does the Health Journal work?', 'Record the start of your cycle and add symptoms or mood whenever you want. Predictions are estimates.'],
    ['mapa', 'location-outline', 'How do I find a nearby health center?', 'Open Location and allow access, or search manually by neighborhood.'],
    ['conta', 'settings-outline', 'How do I change my preferences?', 'Go to Profile > Settings to adjust appearance, language, notifications and interest filters.'],
    ['conta', 'lock-closed-outline', 'How do I ask to delete my data?', 'Email the Vênus team using the “Contact us” button below and ask for deletion. You can also ask for access or correction.'],
  ],
};

const CAT_IDS = ['all', 'diario', 'mapa', 'conta'];
const CAT_ICON = { all: 'apps-outline', diario: 'moon-outline', mapa: 'location-outline', conta: 'person-outline' };

// cores dos cards, alternando como antes: rosa claro, rosa queimado, rosa forte, bege
const CARD_CLARO = ['#FDE4EA', '#EBC9CF', '#FACAD6', '#F3E2D8', '#FDE4EA'];
const RESPOSTA_CLARO = ['#E9C4CB', '#FFFFFF', '#FFFFFF', '#FFFFFF', '#E9C4CB'];

/* ───────────── Peças ───────────── */

function FadeUp({ index = 0, children, style }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 380, delay: Math.min(index, 8) * 60, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

function Chevron({ open, color }) {
  const v = useRef(new Animated.Value(open ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: open ? 1 : 0, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [open, v]);
  return (
    <Animated.View style={{ transform: [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }}>
      <Ionicons name="chevron-down" size={14} color={color} />
    </Animated.View>
  );
}

function FaqCard({ index, item, open, onToggle, vote, onVote, colors, dark, t }) {
  const [, icon, question, answer] = item;
  const fundo = dark ? (index % 2 ? colors.selectedBg : colors.card) : CARD_CLARO[index % CARD_CLARO.length];
  const fundoResposta = dark ? colors.input : RESPOSTA_CLARO[index % RESPOSTA_CLARO.length];
  const corTitulo = dark ? colors.text : colors.wine;
  return (
    <FadeUp index={index}>
      <TouchableOpacity
        style={[styles.card, { backgroundColor: fundo }]}
        activeOpacity={0.9}
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
      >
        <View style={styles.cardTopo}>
          <View style={[styles.iconeCaixa, { backgroundColor: dark ? colors.iconBg : '#FFFFFF' }]}>
            <Ionicons name={icon} size={24} color={colors.text} />
          </View>
          <ScaledText style={[styles.pergunta, { color: corTitulo }]}>{question}</ScaledText>
          <Chevron open={open} color={colors.text} />
        </View>

        {open && (
          <View style={[styles.respostaBox, { backgroundColor: fundoResposta }]}>
            <ScaledText style={[styles.resposta, { color: colors.text }]}>{answer}</ScaledText>
            <View style={styles.feedbackRow}>
              {vote ? (
                <ScaledText style={[styles.feedbackThanks, { color: colors.muted }]}>
                  {vote === 'up' ? t.thanks : t.thanksNo}
                </ScaledText>
              ) : (
                <>
                  <ScaledText style={[styles.feedbackLabel, { color: colors.muted }]}>{t.helpful}</ScaledText>
                  <TouchableOpacity style={[styles.voteBtn, { borderColor: colors.border }]} onPress={() => onVote('up')} accessibilityRole="button" accessibilityLabel={t.yes}>
                    <Ionicons name="thumbs-up-outline" size={14} color={colors.wine} />
                    <ScaledText style={[styles.voteText, { color: colors.wine }]}>{t.yes}</ScaledText>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.voteBtn, { borderColor: colors.border }]} onPress={() => onVote('down')} accessibilityRole="button" accessibilityLabel={t.no}>
                    <Ionicons name="thumbs-down-outline" size={14} color={colors.muted} />
                    <ScaledText style={[styles.voteText, { color: colors.muted }]}>{t.no}</ScaledText>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        )}
      </TouchableOpacity>
    </FadeUp>
  );
}

/* ───────────── Tela ───────────── */

export default function CentralAjuda() {
  const loaded = useConfigFonts();
  const { colors, preferences, dark } = usePreferences();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');
  const [openId, setOpenId] = useState(null);
  const [votes, setVotes] = useState({});
  if (!loaded) return null;

  const lang = preferences.idiomaUsuario || 'pt-BR';
  const t = T[lang] || T['pt-BR'];
  const faq = FAQ[lang] || FAQ['pt-BR'];
  const corTitulo = dark ? colors.text : colors.wine;
  const pinkSurface = dark ? colors.selectedBg : '#FDE4EA';

  const q = query.trim().toLowerCase();
  const visible = faq
    .map((item, id) => ({ item, id }))
    .filter(({ item }) => (cat === 'all' || item[0] === cat) && (!q || item[2].toLowerCase().includes(q) || item[3].toLowerCase().includes(q)));

  const smooth = () => LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  const toggle = (id) => {
    smooth();
    setOpenId((cur) => (cur === id ? null : id));
  };
  const call = (n) => Linking.openURL(`tel:${n}`).catch(() => {});

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title={t.title} />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <ScaledText style={[styles.subtitulo, { color: colors.muted }]}>{t.subtitle}</ScaledText>

        {/* busca */}
        <View style={[styles.busca, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="search-outline" size={18} color={colors.muted} />
          <TextInput
            style={[styles.buscaInput, { color: colors.text }]}
            value={query}
            onChangeText={(v) => {
              setQuery(v);
              setOpenId(null);
            }}
            placeholder={t.search}
            placeholderTextColor={colors.muted}
            accessibilityLabel={t.search}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} accessibilityLabel="Limpar">
              <Ionicons name="close-circle" size={18} color={colors.muted} />
            </TouchableOpacity>
          )}
        </View>

        {/* categorias */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={styles.cats}>
          {CAT_IDS.map((id) => {
            const on = cat === id;
            return (
              <TouchableOpacity
                key={id}
                activeOpacity={0.85}
                onPress={() => {
                  smooth();
                  setCat(id);
                  setOpenId(null);
                }}
                style={[styles.chip, { backgroundColor: on ? colors.wine : colors.card, borderColor: on ? colors.wine : colors.border }]}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
              >
                <Ionicons name={CAT_ICON[id]} size={14} color={on ? '#FFFFFF' : colors.wine} />
                <ScaledText style={[styles.chipText, { color: on ? '#FFFFFF' : colors.text }]}>{t.cats[id]}</ScaledText>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* perguntas */}
        <View style={styles.lista}>
          {visible.length === 0 ? (
            <FadeUp style={styles.vazio}>
              <View style={[styles.vazioIcone, { backgroundColor: pinkSurface }]}>
                <Ionicons name="search-outline" size={32} color={colors.wine} />
              </View>
              <ScaledText style={[styles.vazioTitulo, { color: colors.text }]}>{t.emptyTitle}</ScaledText>
              <ScaledText style={[styles.vazioTexto, { color: colors.muted }]}>{t.emptyText}</ScaledText>
            </FadeUp>
          ) : (
            visible.map(({ item, id }, index) => (
              <FaqCard
                key={`${cat}-${id}`}
                index={index}
                item={item}
                open={openId === id}
                onToggle={() => toggle(id)}
                vote={votes[id]}
                onVote={(v) => setVotes((s) => ({ ...s, [id]: v }))}
                colors={colors}
                dark={dark}
                t={t}
              />
            ))
          )}
        </View>

        {/* urgência */}
        <View style={[styles.urgente, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.urgenteTopo}>
            <Ionicons name="alert-circle-outline" size={20} color={colors.wine} />
            <View style={{ flex: 1, marginLeft: 8 }}>
              <ScaledText style={[styles.urgenteTitulo, { color: corTitulo }]}>{t.urgentTitle}</ScaledText>
              <ScaledText style={[styles.urgenteTexto, { color: colors.muted }]}>{t.urgentText}</ScaledText>
            </View>
          </View>
          {t.urgent.map((u, i) => (
            <TouchableOpacity
              key={u.n}
              activeOpacity={0.85}
              onPress={() => call(u.n)}
              style={[styles.urgenteLinha, { borderTopColor: colors.border }]}
              accessibilityRole="button"
              accessibilityLabel={`${u.label} ${u.n}`}
            >
              <View style={[styles.urgenteIcone, { backgroundColor: colors.iconBg }]}>
                <Ionicons name={u.icon} size={18} color={colors.wine} />
              </View>
              <View style={{ flex: 1 }}>
                <ScaledText style={[styles.urgenteNome, { color: colors.text }]}>{u.label}</ScaledText>
                <ScaledText style={[styles.urgenteDesc, { color: colors.muted }]}>{u.desc}</ScaledText>
              </View>
              <View style={[styles.urgenteNumero, { backgroundColor: colors.wine }]}>
                <Ionicons name="call" size={12} color="#FFFFFF" />
                <ScaledText style={styles.urgenteNumeroTexto}>{u.n}</ScaledText>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* suporte */}
        <AvisoFaleConosco />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 40 },

  subtitulo: { fontSize: 12, fontFamily: FONT.regular, marginBottom: 14 },

  busca: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, borderWidth: 1, paddingHorizontal: 14, height: 46 },
  buscaInput: { flex: 1, fontSize: 14, fontFamily: FONT.regular, paddingVertical: 0 },

  cats: { paddingHorizontal: 16, paddingTop: 14, gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 99, borderWidth: 1.5, paddingHorizontal: 14, paddingVertical: 8 },
  chipText: { fontSize: 13, fontFamily: FONT.bold },

  lista: { paddingTop: 18 },
  card: { borderRadius: 18, padding: 14, marginBottom: 12 },
  cardTopo: { flexDirection: 'row', alignItems: 'center' },
  iconeCaixa: {
    width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
    shadowColor: '#9E182B', shadowOpacity: 0.12, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  pergunta: { flex: 1, fontSize: 14, lineHeight: 20, fontFamily: FONT.extrabold, paddingHorizontal: 12 },
  respostaBox: { borderRadius: 12, padding: 12, marginTop: 12 },
  resposta: { fontSize: 12, lineHeight: 18, fontFamily: FONT.regular },
  feedbackRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  feedbackLabel: { fontSize: 11, fontFamily: FONT.semibold, marginRight: 2 },
  feedbackThanks: { fontSize: 11, fontFamily: FONT.semibold },
  voteBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 5, backgroundColor: 'rgba(255,255,255,0.55)' },
  voteText: { fontSize: 11, fontFamily: FONT.bold },

  vazio: { alignItems: 'center', paddingVertical: 24, paddingHorizontal: 20 },
  vazioIcone: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  vazioTitulo: { fontSize: 16, fontFamily: FONT.extrabold, marginBottom: 4 },
  vazioTexto: { fontSize: 12, lineHeight: 18, fontFamily: FONT.regular, textAlign: 'center' },

  urgente: { marginTop: 8, borderRadius: 18, borderWidth: 1, padding: 16 },
  urgenteTopo: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  urgenteTitulo: { fontSize: 14, fontFamily: FONT.extrabold },
  urgenteTexto: { fontSize: 11, fontFamily: FONT.regular, marginTop: 1 },
  urgenteLinha: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1, marginTop: 6, gap: 12 },
  urgenteIcone: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  urgenteNome: { fontSize: 13, fontFamily: FONT.bold },
  urgenteDesc: { fontSize: 11, fontFamily: FONT.regular, marginTop: 1 },
  urgenteNumero: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6 },
  urgenteNumeroTexto: { color: '#FFFFFF', fontSize: 12, fontFamily: FONT.extrabold },

});