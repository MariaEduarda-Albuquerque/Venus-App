import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Text as ScaledText, TextInput as ScaledTextInput } from '../../context/ScaledText';
import { usePreferences } from '../../context/PreferencesContext';
import { Botao, Cartao, FONT, Paragrafo } from '../componentes/VenusUI';
import api, { mensagemErro } from './apiComunidade';

export function AcessoComunidade({ carregando }) {
  const navigation = useNavigation();
  return <Cartao style={{ padding: 18, marginTop: 12 }}>
    {carregando ? <CarregandoComunidade /> : <>
      <Paragrafo style={{ marginTop: 0 }}>Entre na sua conta para ler e participar da comunidade.</Paragrafo>
      <Botao texto="Entrar na minha conta" onPress={() => navigation.navigate('Login')} />
    </>}
  </Cartao>;
}

export function CarregandoComunidade() {
  const { colors } = usePreferences();
  return <View style={{ paddingVertical: 20 }} accessibilityLabel="Carregando"><ActivityIndicator color={colors.wine} /></View>;
}

export function ErroComunidade({ erro, tentar }) {
  const navigation = useNavigation();
  if (!erro) return null;
  return <View accessibilityLiveRegion="polite">
    <Paragrafo>{mensagemErro(erro)}</Paragrafo>
    {erro?.response?.status === 401
      ? <Botao texto="Entrar novamente" onPress={() => navigation.navigate('Login')} />
      : tentar ? <Botao texto="Tentar novamente" onPress={tentar} /> : null}
  </View>;
}

export function FimListaComunidade({ lista, vazio = 'Ainda não há publicações por aqui.' }) {
  return <>
    {lista.carregando ? <CarregandoComunidade /> : null}
    <ErroComunidade erro={lista.erro} tentar={lista.pagina > 0 ? lista.carregarMais : lista.recarregar} />
    {!lista.carregando && !lista.erro && lista.pagina > 0 && !lista.itens.length ? <Paragrafo>{vazio}</Paragrafo> : null}
    {!lista.carregando && !lista.erro && lista.pagina > 0 && lista.pagina < lista.ultimaPagina ? <Botao texto="Carregar mais" onPress={lista.carregarMais} /> : null}
  </>;
}

export function useCategoriasComunidade(ativa, identidade) {
  const [categorias, setCategorias] = useState([]);
  const [erro, setErro] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  useEffect(() => {
    let cancelada = false;
    setCategorias([]);
    setErro(null);
    if (!ativa) { setCarregando(false); return; }
    setCarregando(true);
    api.get('/categorias', { params: { porPagina: 50 } }).then(({ data }) => {
      if (!cancelada) setCategorias(Array.isArray(data) ? data : data.itens || []);
    }).catch((error) => { if (!cancelada) setErro(error); }).finally(() => { if (!cancelada) setCarregando(false); });
    return () => { cancelada = true; };
  }, [ativa, identidade, tentativa]);
  return { categorias, erro, carregando, recarregar: () => setTentativa((valor) => valor + 1) };
}

export function CampoComunidade({ rotulo, linhas = 1, contador, style, ...props }) {
  const { colors, fontScale } = usePreferences();
  return <View style={[styles.campo, { backgroundColor: colors.card, borderColor: colors.border }, style]}>
    {rotulo ? <ScaledText style={[styles.campoRotulo, { color: colors.wine }]}>{rotulo}</ScaledText> : null}
    <ScaledTextInput style={[styles.campoEntrada, { color: colors.text, minHeight: linhas > 1 ? linhas * 22 * fontScale : undefined }]} placeholderTextColor={colors.muted} selectionColor={colors.wine} multiline={linhas > 1} textAlignVertical={linhas > 1 ? 'top' : 'center'} accessibilityLabel={rotulo} {...props} />
    {contador ? <ScaledText style={[styles.campoContador, { color: colors.muted }]}>{contador}</ScaledText> : null}
  </View>;
}

export function CategoriasComunidade({ categorias, selecionada, onSelecionar, todos = false, desabilitado = false, horizontal = false }) {
  const { colors } = usePreferences();
  const itens = todos ? [{ id: null, nome: 'Todos' }, ...categorias] : categorias;
  const chips = itens.map((item) => {
    const selecionado = String(item.id) === String(selecionada);
    return <TouchableOpacity key={item.id ?? 'todos'} accessibilityRole="button" accessibilityLabel={item.nome} accessibilityState={{ selected: selecionado, disabled: desabilitado }} disabled={desabilitado} onPress={() => onSelecionar(item.id)} style={[styles.chip, { backgroundColor: selecionado ? colors.wine : colors.card, borderColor: selecionado ? colors.wine : colors.border }]}>
      <ScaledText style={[styles.chipTexto, { color: selecionado ? '#FFFFFF' : colors.text }]}>{item.nome}</ScaledText>
    </TouchableOpacity>;
  });
  // Em linha única, rolando para o lado (o formulário de nova publicação continua em grade).
  if (horizontal) return <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsLinha} contentContainerStyle={styles.chipsLinhaConteudo} keyboardShouldPersistTaps="handled">{chips}</ScrollView>;
  return <View style={styles.chips}>{chips}</View>;
}

// Busca compacta: lupa, campo e "x" para limpar. Busca ao tocar em buscar no teclado ou ao parar de digitar.
export function BuscaComunidade({ value, onChangeText, onBuscar, placeholder = 'Pesquisar publicações' }) {
  const { colors } = usePreferences();
  return <View style={[styles.busca, { backgroundColor: colors.card, borderColor: colors.border }]}>
    <Ionicons name="search" size={18} color={colors.muted} />
    <ScaledTextInput style={[styles.buscaEntrada, { color: colors.text }]} value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={colors.muted} selectionColor={colors.wine} maxLength={100} returnKeyType="search" onSubmitEditing={onBuscar} accessibilityLabel="Buscar na comunidade" />
    {value ? <TouchableOpacity onPress={() => { onChangeText(''); onBuscar?.(''); }} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityRole="button" accessibilityLabel="Limpar busca">
      <Ionicons name="close-circle" size={18} color={colors.muted} />
    </TouchableOpacity> : null}
  </View>;
}

// Duas ou mais opções lado a lado (ex.: Mais recentes / Mais apoiadas).
export function Segmentado({ opcoes, ativa, onChange }) {
  const { colors, dark } = usePreferences();
  return <View style={[styles.segmento, { backgroundColor: dark ? colors.selectedBg : '#FBE7EC' }]}>
    {opcoes.map((op) => {
      const ligado = op.id === ativa;
      return <TouchableOpacity key={op.id} activeOpacity={0.85} onPress={() => onChange(op.id)} style={[styles.segmentoBotao, ligado && { backgroundColor: colors.card }, ligado && styles.segmentoAtivo]} accessibilityRole="button" accessibilityState={{ selected: ligado }}>
        <Ionicons name={op.icone} size={15} color={ligado ? colors.wine : colors.muted} />
        <ScaledText style={[styles.segmentoTexto, { color: ligado ? colors.wine : colors.muted }]}>{op.nome}</ScaledText>
      </TouchableOpacity>;
    })}
  </View>;
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12, marginBottom: 4 },
  chip: { borderWidth: 1, borderRadius: 18, paddingHorizontal: 13, paddingVertical: 8 },
  chipTexto: { fontSize: 12, fontFamily: FONT.bold },
  chipsLinha: { marginHorizontal: -16, marginTop: 12, flexGrow: 0 },
  chipsLinhaConteudo: { paddingHorizontal: 16, gap: 8, alignItems: 'center' },
  busca: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 48, borderRadius: 24, borderWidth: 1, paddingHorizontal: 16 },
  buscaEntrada: { flex: 1, fontSize: 14.5, fontFamily: FONT.regular, paddingVertical: 0, outlineStyle: 'none' },
  segmento: { flexDirection: 'row', borderRadius: 99, padding: 4, marginTop: 14 },
  segmentoBotao: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 9, borderRadius: 99 },
  segmentoAtivo: { shadowColor: '#A81D37', shadowOpacity: 0.12, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  segmentoTexto: { fontSize: 13, fontFamily: FONT.bold },
  campo: { borderRadius: 16, borderWidth: 1, paddingHorizontal: 15, paddingTop: 9, paddingBottom: 8 },
  campoRotulo: { fontSize: 10, fontFamily: FONT.extrabold },
  campoEntrada: { fontSize: 15, fontFamily: FONT.regular, paddingVertical: 2, paddingHorizontal: 0, outlineStyle: 'none' },
  campoContador: { fontSize: 10.5, fontFamily: FONT.regular, textAlign: 'right', marginTop: 4 },
});
