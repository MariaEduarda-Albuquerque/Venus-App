import React, { Children, cloneElement, isValidElement } from 'react';
import {
  Alert,
  Modal,
  Platform,
  SafeAreaView,
  StyleSheet,
  Switch,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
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
import { usePreferences } from '../../context/PreferencesContext';
import { ScreenHeader } from '../configuracao/ConfigUI';

// Peças de interface usadas pela Comunidade (publicações, nova publicação, minhas publicações).

export const FONT = {
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  extrabold: 'Nunito_800ExtraBold',
  titleBold: 'BricolageGrotesque_700Bold',
  titleExtra: 'BricolageGrotesque_800ExtraBold',
};

// carrega as fontes; retorna true quando estiverem prontas
export function useVenusFonts() {
  const [loaded] = useFonts({
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });
  return loaded;
}

/* ───────────── Avisos ───────────── */

// Aviso simples (no web o Alert do React Native não aparece, então usa o do navegador)
export function avisar(mensagem, titulo = 'Vênus') {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') window.alert(mensagem);
    return;
  }
  Alert.alert(titulo, mensagem);
}

// Pergunta com Cancelar / confirmar; chama `aoConfirmar` só se a pessoa confirmar
export function confirmar(titulo, mensagem, rotuloConfirmar, aoConfirmar) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(`${titulo}\n\n${mensagem}`)) aoConfirmar?.();
    return;
  }
  Alert.alert(titulo, mensagem, [
    { text: 'Cancelar', style: 'cancel' },
    { text: rotuloConfirmar, style: 'destructive', onPress: aoConfirmar },
  ]);
}

/* ───────────── Estrutura ───────────── */

export function Tela({ children }) {
  const { colors } = usePreferences();
  return <SafeAreaView style={[styles.tela, { backgroundColor: colors.background }]}>{children}</SafeAreaView>;
}

export function TopBar({ titulo, onVoltar }) {
  return <ScreenHeader title={titulo} onBack={onVoltar} />;
}

export function Corpo({ children, style }) {
  return <View style={[styles.corpo, style]}>{children}</View>;
}

export function Cartao({ children, style, onPress }) {
  const { colors } = usePreferences();
  const estilo = [styles.cartao, { backgroundColor: colors.card, borderColor: colors.border }, style];
  if (onPress) {
    return (
      <TouchableOpacity style={estilo} activeOpacity={0.85} onPress={onPress} accessibilityRole="button">
        {children}
      </TouchableOpacity>
    );
  }
  return <View style={estilo}>{children}</View>;
}

/* ───────────── Textos ───────────── */

export function TituloSecao({ titulo }) {
  const { colors } = usePreferences();
  return <ScaledText style={[styles.tituloSecao, { color: colors.text }]}>{titulo}</ScaledText>;
}

export function Paragrafo({ children, style }) {
  const { colors } = usePreferences();
  return <ScaledText style={[styles.paragrafo, { color: colors.muted }, style]}>{children}</ScaledText>;
}

export function Rotulo({ children }) {
  const { colors } = usePreferences();
  return <ScaledText style={[styles.rotulo, { color: colors.wine }]}>{children}</ScaledText>;
}

export function Etiqueta({ children, tom }) {
  const { colors, dark } = usePreferences();
  const aviso = tom === 'aviso';
  const fundo = aviso ? (dark ? '#4A3A1E' : '#FFF1D6') : colors.selectedBg || '#FDE4EA';
  const cor = aviso ? (dark ? '#F5D58A' : '#8A5A00') : colors.wine;
  return (
    <View style={[styles.etiqueta, { backgroundColor: fundo }]}>
      <ScaledText style={[styles.etiquetaTexto, { color: cor }]}>{children}</ScaledText>
    </View>
  );
}

export function Avatar({ tamanho = 36 }) {
  const { colors, dark } = usePreferences();
  return (
    <View
      style={[
        styles.avatar,
        { width: tamanho, height: tamanho, borderRadius: tamanho / 2, backgroundColor: dark ? colors.iconBg : '#C9A4AC' },
      ]}
    >
      <Ionicons name="person" size={tamanho / 2} color={dark ? colors.wine : '#FFFFFF'} />
    </View>
  );
}

/* ───────────── Botões e campos ───────────── */

export function BotaoIcone({ icone, rotulo, onPress, claro }) {
  return (
    <TouchableOpacity
      style={[styles.botaoIcone, claro && styles.botaoIconeClaro]}
      activeOpacity={0.8}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
    >
      <Ionicons name={icone} size={20} color={claro ? '#FFFFFF' : '#3A1620'} />
    </TouchableOpacity>
  );
}

export function Botao({ texto, onPress, desabilitado }) {
  const { colors } = usePreferences();
  return (
    <TouchableOpacity
      style={[styles.botao, { backgroundColor: colors.wine }, desabilitado && { opacity: 0.6 }]}
      activeOpacity={0.85}
      onPress={onPress}
      disabled={desabilitado}
      accessibilityRole="button"
      accessibilityLabel={texto}
    >
      <ScaledText style={styles.botaoTexto}>{texto}</ScaledText>
    </TouchableOpacity>
  );
}

export function Campo({ rotulo, linhas = 1, contador, style, ...inputProps }) {
  const { colors } = usePreferences();
  return (
    <View style={[styles.campo, { backgroundColor: colors.card, borderColor: colors.border }, style]}>
      {rotulo ? <ScaledText style={[styles.campoRotulo, { color: colors.wine }]}>{rotulo}</ScaledText> : null}
      <TextInput
        style={[styles.campoEntrada, { color: colors.text, minHeight: linhas > 1 ? linhas * 22 : undefined }]}
        placeholderTextColor={colors.muted}
        selectionColor={colors.wine}
        multiline={linhas > 1}
        textAlignVertical={linhas > 1 ? 'top' : 'center'}
        accessibilityLabel={rotulo}
        {...inputProps}
      />
      {contador ? <ScaledText style={[styles.campoContador, { color: colors.muted }]}>{contador}</ScaledText> : null}
    </View>
  );
}

// Chips de seleção. `onToggle(item)` é chamado ao tocar; `selecionados` é a lista dos marcados.
export function ListaChips({ itens, selecionados = [], onToggle, style }) {
  const { colors } = usePreferences();
  return (
    <View style={[styles.chips, style]}>
      {itens.map((item) => {
        const ligado = selecionados.includes(item);
        return (
          <TouchableOpacity
            key={item}
            activeOpacity={0.85}
            onPress={() => onToggle?.(item)}
            style={[
              styles.chip,
              { backgroundColor: ligado ? colors.wine : colors.card, borderColor: ligado ? colors.wine : colors.border },
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: ligado }}
          >
            <ScaledText style={[styles.chipTexto, { color: ligado ? '#FFFFFF' : colors.text }]}>{item}</ScaledText>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

/* ───────────── Listas ───────────── */

// Cartão com linhas separadas por divisória; marca a primeira linha automaticamente
export function Lista({ children, style }) {
  const { colors } = usePreferences();
  const itens = Children.toArray(children).filter(Boolean);
  return (
    <View style={[styles.lista, { backgroundColor: colors.card, borderColor: colors.border }, style]}>
      {itens.map((filho, i) => (isValidElement(filho) ? cloneElement(filho, { primeira: i === 0 }) : filho))}
    </View>
  );
}

export function Linha({ icone, avatar, titulo, subtitulo, semSeta, onPress, primeira }) {
  const { colors } = usePreferences();
  const Conteudo = onPress ? TouchableOpacity : View;
  return (
    <Conteudo
      style={[styles.linha, !primeira && { borderTopWidth: 1, borderTopColor: colors.border }]}
      {...(onPress ? { activeOpacity: 0.7, onPress, accessibilityRole: 'button', accessibilityLabel: titulo } : {})}
    >
      {avatar ? (
        <View style={{ marginRight: 12 }}>
          <Avatar />
        </View>
      ) : icone ? (
        <View style={[styles.linhaIcone, { backgroundColor: colors.iconBg }]}>
          <Ionicons name={icone} size={18} color={colors.wine} />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <ScaledText style={[styles.linhaTitulo, { color: colors.text }]}>{titulo}</ScaledText>
        {subtitulo ? <ScaledText style={[styles.linhaSub, { color: colors.muted }]}>{subtitulo}</ScaledText> : null}
      </View>
      {onPress && !semSeta ? <Ionicons name="chevron-forward" size={14} color={colors.wine} /> : null}
    </Conteudo>
  );
}

export function LinhaSwitch({ titulo, subtitulo, valor, onChange, primeira }) {
  const { colors } = usePreferences();
  return (
    <View style={[styles.linha, !primeira && { borderTopWidth: 1, borderTopColor: colors.border }]}>
      <View style={{ flex: 1, paddingRight: 12 }}>
        <ScaledText style={[styles.linhaTitulo, { color: colors.text }]}>{titulo}</ScaledText>
        {subtitulo ? <ScaledText style={[styles.linhaSub, { color: colors.muted }]}>{subtitulo}</ScaledText> : null}
      </View>
      <Switch
        value={!!valor}
        onValueChange={onChange}
        trackColor={{ false: colors.border, true: colors.wine }}
        thumbColor="#FFFFFF"
        activeThumbColor="#FFFFFF"
        ios_backgroundColor={colors.border}
      />
    </View>
  );
}

// Folha que sobe de baixo (ex.: motivos de denúncia)
export function Folha({ visivel, titulo, onFechar, children }) {
  const { colors } = usePreferences();
  return (
    <Modal visible={!!visivel} transparent animationType="slide" onRequestClose={onFechar}>
      <TouchableOpacity style={styles.folhaFundo} activeOpacity={1} onPress={onFechar} accessibilityLabel="Fechar" />
      <View style={[styles.folha, { backgroundColor: colors.background }]}>
        <View style={styles.folhaTopo}>
          <ScaledText style={[styles.folhaTitulo, { color: colors.text }]}>{titulo}</ScaledText>
          <TouchableOpacity onPress={onFechar} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} accessibilityLabel="Fechar">
            <Ionicons name="close" size={22} color={colors.text} />
          </TouchableOpacity>
        </View>
        {children}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1 },
  corpo: { paddingHorizontal: 16, paddingTop: 8 },
  cartao: { borderRadius: 18, borderWidth: 1 },

  tituloSecao: { fontSize: 19, fontFamily: FONT.titleExtra, marginTop: 20, marginBottom: 10 },
  paragrafo: { fontSize: 12.5, lineHeight: 19, fontFamily: FONT.regular, marginTop: 14 },
  rotulo: { fontSize: 12, fontFamily: FONT.extrabold, marginBottom: 8 },
  etiqueta: { alignSelf: 'flex-start', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
  etiquetaTexto: { fontSize: 11, fontFamily: FONT.bold },
  avatar: { alignItems: 'center', justifyContent: 'center', marginRight: 12 },

  botaoIcone: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  botaoIconeClaro: { backgroundColor: 'rgba(255,255,255,0.3)' },
  botao: { borderRadius: 22, paddingVertical: 13, alignItems: 'center', marginTop: 18 },
  botaoTexto: { color: '#FFFFFF', fontSize: 14, fontFamily: FONT.bold },

  campo: { borderRadius: 16, borderWidth: 1, paddingHorizontal: 15, paddingTop: 9, paddingBottom: 8 },
  campoRotulo: { fontSize: 10, fontFamily: FONT.extrabold },
  campoEntrada: { fontSize: 15, fontFamily: FONT.regular, paddingVertical: 2, paddingHorizontal: 0, outlineStyle: 'none' },
  campoContador: { fontSize: 10.5, fontFamily: FONT.regular, textAlign: 'right', marginTop: 4 },

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  chip: { borderRadius: 99, borderWidth: 1.5, paddingHorizontal: 14, paddingVertical: 8 },
  chipTexto: { fontSize: 13, fontFamily: FONT.bold },

  lista: { borderRadius: 16, borderWidth: 1, overflow: 'hidden', marginTop: 4 },
  linha: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13, paddingHorizontal: 15, minHeight: 56 },
  linhaIcone: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 13 },
  linhaTitulo: { fontSize: 14, fontFamily: FONT.semibold },
  linhaSub: { fontSize: 11.5, lineHeight: 16, fontFamily: FONT.regular, marginTop: 2 },

  folhaFundo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' },
  folha: { borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 16, paddingTop: 18, paddingBottom: 30 },
  folhaTopo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  folhaTitulo: { fontSize: 18, fontFamily: FONT.titleExtra },
});
