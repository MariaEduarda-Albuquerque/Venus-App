import { Text as ScaledText } from '../../context/ScaledText';
import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { usePreferences } from '../../context/PreferencesContext';
import { useModalConfirmacao } from '../themes/ModalConfirmacao';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  TouchableOpacity,
  useWindowDimensions,
  View
} from 'react-native';
import {
  COLORS,
  FONT,
  ScreenHeader,
  useConfigFonts,
} from './ConfigUI';

const TEXTS = {
  'pt-BR': {
    title: 'Filtros de interesse', clear: 'Limpar', save: 'Salvar', saved: 'Filtros salvos', savedText: 'Seus filtros de interesse foram atualizados.', ok: 'OK', feedTitle: 'Personalizar seu feed',
    description: 'Escolha os temas que mais importam pra você. Dá pra mudar quando quiser.',
    preferences: 'Preferências',
    sensivel: 'Ocultar conteúdo sensível',
  },
  es: {
    title: 'Filtros de interés', clear: 'Limpiar', save: 'Guardar', saved: 'Filtros guardados', savedText: 'Tus filtros de interés se actualizaron.', ok: 'OK', feedTitle: 'Personaliza tu feed',
    description: 'Elige los temas que más te importan. Puedes cambiarlo cuando quieras.',
    preferences: 'Preferencias',
    sensivel: 'Ocultar contenido sensible',
  },
  en: {
    title: 'Interest filters', clear: 'Clear', save: 'Save', saved: 'Filters saved', savedText: 'Your interest filters have been updated.', ok: 'OK', feedTitle: 'Personalize your feed',
    description: 'Choose the topics that matter most to you. You can change it anytime.',
    preferences: 'Preferences',
    sensivel: 'Hide sensitive content',
  },
};

// Lista usada só se o servidor não responder; o normal é vir da tabela codtipocategoria.
const TEMAS = [
  'Gravidez',
  'ISTs e prevenção',
  'Menopausa',
  'Contracepção',
  'Saúde mental',
  'Higiene',
  'Ciclo menstrual',
  'Violência e acolhimento',
];

const SELECIONADOS_INICIAIS = []; // nenhum filtro = a Home mostra todos os temas

const COLUNAS = 3;
const GAP = 7;
const PADDING = 15;

export default function FiltrosInteresse({ onVoltar }) {
  const fontsLoaded = useConfigFonts();
  const { width } = useWindowDimensions();
  const { modal, mostrarModal } = useModalConfirmacao();
  const { preferences, updatePreferences, colors, categoriasInteresse } = usePreferences();
  const temas = categoriasInteresse.length ? categoriasInteresse.map((c) => c.nomeTipoCategoria) : TEMAS;
  const strings = TEXTS[preferences.idiomaUsuario || 'pt-BR'] || TEXTS['pt-BR'];
  const [selecionados, setSelecionados] = useState(preferences.filtrosInteresseUsuario || SELECIONADOS_INICIAIS);
  const [ocultarSensivel, setOcultarSensivel] = useState(!!preferences.ocultarSensivelUsuario);
  useEffect(() => { setSelecionados(preferences.filtrosInteresseUsuario || SELECIONADOS_INICIAIS); setOcultarSensivel(!!preferences.ocultarSensivelUsuario); }, [preferences.filtrosInteresseUsuario, preferences.ocultarSensivelUsuario]);

  const chipWidth = (width - PADDING * 2 - GAP * (COLUNAS - 1)) / COLUNAS;

  function alternarTema(tema) {
    setSelecionados((atuais) => atuais.includes(tema) ? atuais.filter((t) => t !== tema) : [...atuais, tema]);
  }
  async function salvarFiltros() {
    try { await updatePreferences({ filtrosInteresseUsuario: selecionados, ocultarSensivelUsuario: ocultarSensivel }); mostrarModal({ tipo: 'sucesso', titulo: strings.saved, mensagem: strings.savedText, textoConfirmar: strings.ok }); }
    catch (error) { Alert.alert('Erro ao salvar', error.response?.data?.message || 'Não foi possível salvar os filtros agora. Tente de novo.'); }
  }
  function alterarSensivel(valor) { setOcultarSensivel(valor); }
  function limparFiltros() { setSelecionados([]); setOcultarSensivel(false); }

  if (!fontsLoaded) return null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader title={strings.title} onBack={onVoltar} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* PERSONALIZAR SEU FEED */}
        <View style={styles.sectionRow}>
          <ScaledText style={[styles.sectionTitle, { color: colors.muted }]}>{strings.feedTitle}</ScaledText>
          <TouchableOpacity
            style={[styles.clearButton, { borderColor: colors.border, backgroundColor: colors.card }]}
            onPress={limparFiltros}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={strings.clear}
          >
            <ScaledText style={[styles.clearText, { color: colors.wine }]}>{strings.clear}</ScaledText>
          </TouchableOpacity>
        </View>

        <ScaledText style={[styles.description, { color: colors.text }]}>
          {strings.description}
        </ScaledText>

        <View style={styles.chips}>
          {temas.map((tema, index) => {
            const ativo = selecionados.includes(tema);
            const ultimaColuna = index % COLUNAS === COLUNAS - 1;
            return (
              <TouchableOpacity
                key={tema}
                activeOpacity={0.8}
                onPress={() => alternarTema(tema)}
                accessibilityRole="button"
                accessibilityState={{ selected: ativo }}
                style={[
                  styles.chip,
                  { width: chipWidth, marginRight: ultimaColuna ? 0 : GAP },
                  {
                    backgroundColor: colors.card,
                    borderColor: ativo ? colors.wine : colors.border,
                    borderWidth: ativo ? 1.5 : 1,
                  },
                ]}
              >
                <ScaledText
                  style={[styles.chipText, { color: colors.text }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                >
                  {tema}
                </ScaledText>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: colors.wine }]}
          activeOpacity={0.85}
          onPress={salvarFiltros}
          accessibilityRole="button"
          accessibilityLabel={strings.save}
        >
          <ScaledText style={styles.saveButtonText}>{strings.save}</ScaledText>
        </TouchableOpacity>
      </View>
      {modal}
    </SafeAreaView>
  );
}

const softShadow = {
  shadowColor: '#A81D37',
  shadowOpacity: 0.1,
  shadowRadius: 6,
  shadowOffset: { width: 0, height: 2 },
  elevation: 2,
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
    paddingHorizontal: PADDING,
    paddingTop: 28,
    paddingBottom: 40,
  },

  /* Títulos de seção */
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: FONT.medium,
  },
  clearButton: {
    height: 24,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearText: {
    fontSize: 11,
    lineHeight: 14,
    fontFamily: FONT.bold,
  },

  description: {
    fontSize: 13,
    lineHeight: 16,
    fontFamily: FONT.medium,
    marginBottom: 9,
  },

  /* Chips */
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    marginBottom: 14,
    ...softShadow,
  },
  chipText: {
    fontSize: 11,
    fontFamily: FONT.bold,
  },

  /* Rodapé com o botão salvar */
  footer: {
    paddingHorizontal: PADDING,
    paddingTop: 12,
    paddingBottom: 20,
    borderTopWidth: 1,
  },
  saveButton: {
    width: '100%',
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#A81D37',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontFamily: FONT.extrabold,
    fontSize: 16,
  },

  /* Preferências */
  preferencesTitle: {
    marginTop: 22,
    marginBottom: 25,
  },
  card: {
    height: 58,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardLabel: {
    flex: 1,
    fontSize: 15,
    fontFamily: FONT.medium,
    marginRight: 12,
  },
  switch: {
    transform: [{ scale: 0.95 }],
  },
});