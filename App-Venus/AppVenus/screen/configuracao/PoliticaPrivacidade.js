import { Text as ScaledText } from '../../context/ScaledText';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutAnimation,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePreferences } from '../../context/PreferencesContext';
import { Card, FONT, ScreenHeader, useConfigFonts } from './ConfigUI';
import AvisoFaleConosco from './AvisoFaleConosco';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const LAST_UPDATE = '08/09/2026'; // atualize quando a equipe revisar o texto

/* ───────────── Textos ───────────── */

const UI = {
  'pt-BR': {
    title: 'Política de privacidade',
    updated: 'Última atualização',
    intro: 'Aqui você entende, sem juridiquês, quais dados o Vênus usa e como protegemos você.',
    highlights: ['Não vendemos seus dados', 'Publicações anônimas, se você quiser', 'Você controla suas informações', 'Proteção reforçada para adolescentes'],
    toc: 'Neste documento',
    expandAll: 'Abrir todas',
    collapseAll: 'Fechar todas',
    rightsLabels: ['Confirmar tratamento', 'Acessar', 'Corrigir', 'Excluir', 'Portabilidade', 'Revogar consentimento'],
    footer: 'Esta política foi escrita para ser acessível e transparente. Cuidar da sua saúde começa por respeitar sua privacidade.',
  },
  es: {
    title: 'Política de privacidad',
    updated: 'Última actualización',
    intro: 'Aquí entiendes, sin tecnicismos, qué datos usa Vênus y cómo te protegemos.',
    highlights: ['No vendemos tus datos', 'Publicaciones anónimas, si quieres', 'Tú controlas tu información', 'Protección reforzada para adolescentes'],
    toc: 'En este documento',
    expandAll: 'Abrir todas',
    collapseAll: 'Cerrar todas',
    rightsLabels: ['Confirmar tratamiento', 'Acceder', 'Corregir', 'Eliminar', 'Portabilidad', 'Revocar consentimiento'],
    footer: 'Esta política fue escrita para ser accesible y transparente. Cuidar tu salud empieza por respetar tu privacidad.',
  },
  en: {
    title: 'Privacy policy',
    updated: 'Last updated',
    intro: 'Here you can understand, in plain language, what data Vênus uses and how we protect you.',
    highlights: ['We never sell your data', 'Anonymous posts, if you want', 'You control your information', 'Extra protection for teens'],
    toc: 'In this document',
    expandAll: 'Open all',
    collapseAll: 'Close all',
    rightsLabels: ['Confirm processing', 'Access', 'Correct', 'Delete', 'Portability', 'Withdraw consent'],
    footer: 'This policy was written to be accessible and transparent. Taking care of your health starts with respecting your privacy.',
  },
};

// [título, texto, ícone] — a última seção mostra o bloco de direitos
const SECTIONS = {
  'pt-BR': [
    ['Quem somos', 'O Vênus é um aplicativo de saúde feminina criado para levar informação confiável, acolhedora e acessível sobre saúde sexual e reprodutiva a adolescentes e mulheres jovens. Esta política explica quais dados tratamos e quais são seus direitos.', 'heart-outline'],
    ['Quais dados coletamos', 'Dados de cadastro: nome ou apelido, e-mail, data de nascimento e informações que você decidir adicionar ao perfil.\n\nDados de saúde: registros do Diário de Saúde, sintomas, humor e ciclo menstrual.\n\nDados técnicos: informações básicas do dispositivo e registros de erros para melhorar a experiência.', 'document-text-outline'],
    ['Como usamos seus dados', 'Usamos as informações para personalizar o conteúdo, conectar você a outras usuárias com interesses parecidos, permitir o funcionamento do Diário de Saúde e do mapa de unidades, melhorar o aplicativo e cumprir obrigações legais. Não vendemos seus dados a terceiros.', 'options-outline'],
    ['Com quem compartilhamos', 'Outras usuárias veem apenas o que você escolhe mostrar, como seu apelido. Também podemos compartilhar dados com prestadores técnicos necessários para manter o aplicativo funcionando e quando houver obrigação legal. Fora dessas situações, não compartilhamos seus dados pessoais.', 'people-outline'],
    ['Proteção de dados de adolescentes', 'Coletamos apenas os dados necessários para oferecer o serviço. Respeitamos os direitos previstos no Estatuto da Criança e do Adolescente e na legislação de proteção de dados. Quando identificamos risco grave à vida ou à saúde, podemos priorizar a segurança conforme a lei.', 'happy-outline'],
    ['Segurança das informações', 'Adotamos medidas técnicas e organizacionais para proteger suas informações, incluindo comunicações criptografadas quando disponíveis e controles de acesso. Nenhum sistema é totalmente imune a falhas; caso ocorra um incidente relevante, adotaremos as medidas cabíveis.', 'lock-closed-outline'],
    ['Seus direitos', 'De acordo com a LGPD, você pode exercer os direitos abaixo e saber com quem compartilhamos suas informações. Para exercê-los, entre em contato pelo canal de suporte do aplicativo.', 'shield-checkmark-outline'],
  ],
  es: [
    ['Quiénes somos', 'Vênus es una aplicación de salud femenina que ofrece información confiable y accesible sobre salud sexual y reproductiva. Esta política explica qué datos tratamos y cuáles son tus derechos.', 'heart-outline'],
    ['Qué datos recopilamos', 'Datos de registro: nombre o apodo, correo, fecha de nacimiento e información que agregues al perfil.\n\nDatos de salud: registros del Diario de Salud, síntomas, ánimo y ciclo menstrual.\n\nDatos técnicos: información básica del dispositivo y registros de errores para mejorar la aplicación.', 'document-text-outline'],
    ['Cómo usamos tus datos', 'Usamos la información para personalizar contenidos, conectarte con otras usuarias con intereses parecidos, permitir el Diario de Salud y el mapa de unidades, mejorar la aplicación y cumplir obligaciones legales. No vendemos tus datos.', 'options-outline'],
    ['Con quién compartimos', 'Otras usuarias solo ven lo que eliges mostrar, como tu apodo. También podemos compartir datos con proveedores técnicos necesarios para operar la aplicación o cuando la ley lo exige.', 'people-outline'],
    ['Protección de adolescentes', 'Recopilamos solo los datos necesarios y respetamos la legislación de protección de menores y de datos personales.', 'happy-outline'],
    ['Seguridad de la información', 'Aplicamos medidas técnicas y organizativas para proteger la información. Ningún sistema está completamente libre de riesgos.', 'lock-closed-outline'],
    ['Tus derechos', 'Según la LGPD, puedes ejercer los derechos de abajo y saber con quién compartimos tu información. Contacta con el soporte de la aplicación para ejercerlos.', 'shield-checkmark-outline'],
  ],
  en: [
    ['Who we are', 'Vênus is a women’s health app offering reliable, supportive and accessible information about sexual and reproductive health. This policy explains what data we process and your rights.', 'heart-outline'],
    ['Data we collect', 'Registration data: name or nickname, email, date of birth and information you add to your profile.\n\nHealth data: Health Journal entries, symptoms, mood and menstrual cycle.\n\nTechnical data: basic device information and error logs to improve the app.', 'document-text-outline'],
    ['How we use data', 'We use information to personalize content, connect you with other users who share your interests, run the Health Journal and the units map, improve the app and meet legal obligations. We do not sell your data.', 'options-outline'],
    ['Who we share data with', 'Other users only see what you choose to show, such as your nickname. We may also share data with technical providers needed to run the app, or when legally required.', 'people-outline'],
    ['Teen privacy', 'We collect only the data needed to provide the service and respect applicable child and data protection laws.', 'happy-outline'],
    ['Information security', 'We use technical and organizational safeguards to protect information. No system is completely risk-free.', 'lock-closed-outline'],
    ['Your rights', 'Under Brazil’s LGPD, you can exercise the rights below and know who we share your information with. Contact in-app support to exercise them.', 'shield-checkmark-outline'],
  ],
};

const RIGHTS_ICONS = ['checkmark-circle-outline', 'eye-outline', 'create-outline', 'trash-outline', 'swap-horizontal-outline', 'hand-left-outline'];
const HIGHLIGHT_ICONS = ['pricetag-outline', 'eye-off-outline', 'toggle-outline', 'happy-outline'];

/* ───────────── Peças ───────────── */

function FadeUp({ index = 0, children, style }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 400, delay: Math.min(index, 8) * 70, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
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
      <Ionicons name="chevron-down" size={16} color={color} />
    </Animated.View>
  );
}

/* ───────────── Tela ───────────── */

export default function PoliticaPrivacidade() {
  const loaded = useConfigFonts();
  const { colors, preferences, dark } = usePreferences();
  const scrollRef = useRef(null);
  const ys = useRef({});
  const [open, setOpen] = useState({ 0: true });
  if (!loaded) return null;

  const lang = preferences.idiomaUsuario;
  const ui = UI[lang] || UI['pt-BR'];
  const sections = SECTIONS[lang] || SECTIONS['pt-BR'];
  const allOpen = sections.every((_, i) => open[i]);
  const pinkSurface = dark ? colors.selectedBg : '#FDE4EA';

  const smooth = () => LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  const toggle = (i) => {
    smooth();
    setOpen((o) => ({ ...o, [i]: !o[i] }));
  };
  const toggleAll = () => {
    smooth();
    setOpen(allOpen ? {} : Object.fromEntries(sections.map((_, i) => [i, true])));
  };
  const goTo = (i) => {
    smooth();
    setOpen((o) => ({ ...o, [i]: true }));
    scrollRef.current?.scrollTo({ y: Math.max((ys.current[i] || 0) - 12, 0), animated: true });
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title={ui.title} />
      <ScrollView ref={scrollRef} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* resumo */}
        <FadeUp>
          <Card style={styles.hero}>
            <View style={[styles.heroBadge, { backgroundColor: pinkSurface }]}>
              <Ionicons name="shield-checkmark" size={30} color={colors.wine} />
            </View>
            <ScaledText style={[styles.heading, { color: colors.wine }]}>{ui.title}</ScaledText>
            <ScaledText style={[styles.updated, { color: colors.muted }]}>{`${ui.updated}: ${LAST_UPDATE}`}</ScaledText>
            <ScaledText style={[styles.intro, { color: colors.text }]}>{ui.intro}</ScaledText>
          </Card>
        </FadeUp>

        <View style={styles.grid}>
          {ui.highlights.map((text, i) => (
            <FadeUp key={text} index={i + 1} style={styles.gridItem}>
              <View style={[styles.tile, { backgroundColor: pinkSurface, borderColor: colors.border }]}>
                <View style={[styles.tileIcon, { backgroundColor: dark ? colors.iconBg : '#FFFFFF' }]}>
                  <Ionicons name={HIGHLIGHT_ICONS[i]} size={20} color={colors.wine} />
                </View>
                <ScaledText style={[styles.tileText, { color: colors.text }]}>{text}</ScaledText>
              </View>
            </FadeUp>
          ))}
        </View>

        {/* índice */}
        <ScaledText style={[styles.label, { color: colors.muted }]}>{ui.toc}</ScaledText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.toc}>
          {sections.map(([title], i) => (
            <TouchableOpacity
              key={title}
              activeOpacity={0.85}
              onPress={() => goTo(i)}
              style={[styles.tocChip, { backgroundColor: colors.card, borderColor: colors.border }]}
              accessibilityRole="button"
            >
              <View style={[styles.tocNum, { backgroundColor: colors.wine }]}>
                <ScaledText style={styles.tocNumText}>{i + 1}</ScaledText>
              </View>
              <ScaledText style={[styles.tocText, { color: colors.text }]}>{title}</ScaledText>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <TouchableOpacity style={styles.toggleAll} onPress={toggleAll} accessibilityRole="button">
          <Ionicons name={allOpen ? 'contract-outline' : 'expand-outline'} size={14} color={colors.wine} />
          <ScaledText style={[styles.toggleAllText, { color: colors.wine }]}>{allOpen ? ui.collapseAll : ui.expandAll}</ScaledText>
        </TouchableOpacity>

        {/* seções */}
        {sections.map(([title, body, icon], i) => {
          const isOpen = !!open[i];
          const isRights = i === sections.length - 1;
          return (
            <View key={title} onLayout={(e) => { ys.current[i] = e.nativeEvent.layout.y; }}>
              <Card style={styles.section}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => toggle(i)}
                  style={styles.sectionHead}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: isOpen }}
                >
                  <View style={[styles.sectionIcon, { backgroundColor: pinkSurface }]}>
                    <Ionicons name={icon} size={20} color={colors.wine} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <ScaledText style={[styles.sectionNum, { color: colors.muted }]}>{String(i + 1).padStart(2, '0')}</ScaledText>
                    <ScaledText style={[styles.sectionTitle, { color: colors.wine }]}>{title}</ScaledText>
                  </View>
                  <Chevron open={isOpen} color={colors.wine} />
                </TouchableOpacity>

                {isOpen && (
                  <View style={styles.sectionBody}>
                    {body.split('\n\n').map((p) => (
                      <ScaledText key={p} style={[styles.body, { color: colors.text }]}>{p}</ScaledText>
                    ))}
                    {isRights && (
                      <View style={styles.rights}>
                        {ui.rightsLabels.map((label, k) => (
                          <View key={label} style={[styles.rightChip, { backgroundColor: pinkSurface, borderColor: colors.border }]}>
                            <Ionicons name={RIGHTS_ICONS[k]} size={14} color={colors.wine} />
                            <ScaledText style={[styles.rightText, { color: colors.text }]}>{label}</ScaledText>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                )}
              </Card>
            </View>
          );
        })}

        {/* contato */}
        <AvisoFaleConosco style={{ marginTop: 6 }} />

        <ScaledText style={[styles.footer, { color: colors.muted }]}>{ui.footer}</ScaledText>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 36 },

  hero: { borderRadius: 22, padding: 20, alignItems: 'center', overflow: 'hidden' },
  heroBadge: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  heading: { fontFamily: FONT.extrabold, fontSize: 22, textAlign: 'center' },
  updated: { fontFamily: FONT.regular, fontSize: 11, marginTop: 4 },
  intro: { fontFamily: FONT.regular, fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 12 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5, marginTop: 12 },
  gridItem: { width: '50%', padding: 5 },
  tile: { borderRadius: 18, borderWidth: 1, padding: 12, minHeight: 104 },
  tileIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  tileText: { fontFamily: FONT.bold, fontSize: 12, lineHeight: 17 },

  label: { fontFamily: FONT.bold, fontSize: 11, letterSpacing: 0.6, textTransform: 'uppercase', marginTop: 18, marginBottom: 8 },
  toc: { gap: 8, paddingRight: 8 },
  tocChip: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 99, borderWidth: 1, paddingVertical: 6, paddingLeft: 6, paddingRight: 14 },
  tocNum: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  tocNumText: { color: '#FFFFFF', fontSize: 11, fontFamily: FONT.extrabold },
  tocText: { fontFamily: FONT.semibold, fontSize: 12 },

  toggleAll: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-end', paddingVertical: 12 },
  toggleAllText: { fontFamily: FONT.bold, fontSize: 12 },

  section: { borderRadius: 20, padding: 0, marginBottom: 12, overflow: 'hidden' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  sectionIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  sectionNum: { fontFamily: FONT.bold, fontSize: 10, letterSpacing: 0.8 },
  sectionTitle: { fontFamily: FONT.extrabold, fontSize: 15 },
  sectionBody: { paddingHorizontal: 16, paddingBottom: 16 },
  body: { fontFamily: FONT.regular, fontSize: 13, lineHeight: 20, marginBottom: 8 },
  rights: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  rightChip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 99, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 7 },
  rightText: { fontFamily: FONT.semibold, fontSize: 12 },


  footer: { fontFamily: FONT.regular, fontSize: 11, lineHeight: 16, textAlign: 'center', marginTop: 16, paddingHorizontal: 8 },
});