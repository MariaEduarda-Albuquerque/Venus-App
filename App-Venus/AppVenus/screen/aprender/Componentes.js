import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, RefreshControl, SafeAreaView, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFonts, BricolageGrotesque_400Regular, BricolageGrotesque_700Bold, BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque';
import { Text } from '../../context/ScaledText';
import { usePreferences } from '../../context/PreferencesContext';
import { TIPOS } from './conteudos';

export function Pagina({ navigation, titulo, children, recurso }) {
  const { colors } = usePreferences();
  const [fontsLoaded] = useFonts({ BricolageGrotesque_400Regular, BricolageGrotesque_700Bold, BricolageGrotesque_800ExtraBold });
  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: colors.background }}><ActivityIndicator color={colors.wine} /></View>;
  return <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
    <View style={[s.cabecalho, { borderColor: colors.border }]}>
      <TouchableOpacity onPress={() => navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Home')} accessibilityRole="button" accessibilityLabel="Voltar" style={s.voltar}>
        <Ionicons name="chevron-back" size={25} color={colors.wine} />
      </TouchableOpacity>
      <Text accessibilityRole="header" style={[s.titulo, { color: colors.text, flex: 1 }]}>{titulo}</Text>
    </View>
    <ScrollView contentContainerStyle={s.conteudo} keyboardShouldPersistTaps="handled" refreshControl={recurso ? <RefreshControl refreshing={recurso.carregando && !!recurso.dados} onRefresh={recurso.recarregar} tintColor={colors.wine} /> : undefined}>
      {recurso && <Estado recurso={recurso} />}
      {children}
    </ScrollView>
  </SafeAreaView>;
}

export function Estado({ recurso, vazio }) {
  const { colors } = usePreferences();
  return <>
    {recurso.carregando && !recurso.dados && <ActivityIndicator style={{ margin: 20 }} color={colors.wine} accessibilityLabel="Carregando" />}
    {!!recurso.erro && <View accessibilityLiveRegion="polite" style={[s.aviso, { borderColor: colors.border, backgroundColor: colors.card }]}>
      <Text style={[s.texto, { color: colors.text }]}>{recurso.dados ? 'Exibindo dados carregados anteriormente. ' : ''}{recurso.erro}</Text>
      <Botao texto="Tentar novamente" onPress={recurso.recarregar} carregando={recurso.carregando} secundario />
    </View>}
    {!recurso.carregando && !recurso.erro && vazio && <Text style={[s.texto, { color: colors.muted, marginVertical: 16 }]}>{vazio}</Text>}
  </>;
}

export function Botao({ texto, onPress, carregando = false, desabilitado = false, secundario = false }) {
  const { colors } = usePreferences();
  return <TouchableOpacity accessibilityRole="button" accessibilityState={{ disabled: desabilitado || carregando, busy: carregando }} disabled={desabilitado || carregando} onPress={onPress} style={[s.botao, { backgroundColor: secundario ? colors.card : colors.wine, borderColor: colors.wine, opacity: desabilitado || carregando ? 0.6 : 1 }]}>
    {carregando && <ActivityIndicator color={secundario ? colors.wine : colors.onWine} />}
    <Text style={[s.botaoTexto, { color: secundario ? colors.wine : colors.onWine }]}>{texto}</Text>
  </TouchableOpacity>;
}

export function Chip({ texto, ativo, onPress }) {
  const { colors } = usePreferences();
  return <TouchableOpacity accessibilityRole="button" accessibilityState={{ selected: !!ativo }} onPress={onPress} style={[s.chip, { borderColor: ativo ? colors.wine : colors.border, backgroundColor: ativo ? colors.selectedBg : colors.card }]}>
    <Text style={[s.texto, { color: ativo ? colors.wine : colors.text }]}>{texto}</Text>
  </TouchableOpacity>;
}

export function PrecisaLogin({ navigation, mensagem = 'Entre na sua conta para acompanhar seus conteúdos.' }) {
  const { colors } = usePreferences();
  return <View style={[s.card, { borderColor: colors.border, backgroundColor: colors.card }]}><Text style={[s.texto, { color: colors.text }]}>{mensagem}</Text><Botao texto="Entrar / Registrar" onPress={() => navigation.navigate('Login')} /></View>;
}

export function Capa({ uri, grande = false }) {
  const { colors } = usePreferences();
  const [falhou, setFalhou] = useState(false);
  useEffect(() => { setFalhou(false); }, [uri]);
  return uri && !falhou
    ? <Image key={uri} source={{ uri }} resizeMode="cover" accessibilityLabel="Capa do conteúdo" onError={() => setFalhou(true)} style={grande ? s.capaGrande : s.capa} />
    : <View style={[grande ? s.capaGrande : s.capa, { backgroundColor: colors.iconBg, alignItems: 'center', justifyContent: 'center' }]}><Ionicons name="book-outline" size={grande ? 45 : 26} color={colors.wine} /></View>;
}

// Sem foto de perfil: sempre o ícone padrão de pessoa (cinza, como nos apps de mensagem).
export function Avatar({ tamanho = 28 }) {
  const { colors } = usePreferences();
  return <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: tamanho, height: tamanho, borderRadius: tamanho / 2, backgroundColor: colors.iconBg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
    <Ionicons name="person" size={tamanho * 0.62} color={colors.muted} />
  </View>;
}

export function CartaoConteudo({ item, navigation, children, compacto = false }) {
  const { colors } = usePreferences();
  return <View style={[s.card, { borderColor: colors.border, backgroundColor: colors.card }]}>
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Abrir ${item.titulo}`} onPress={() => navigation.navigate('Conteudo', { id: item.id })} style={s.linha}>
      <Capa uri={item.capa} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[s.legenda, { color: colors.muted }]}>{[TIPOS[item.tipo] || 'Conteúdo', item.categoria, item.tempoLeituraMinutos ? `${item.tempoLeituraMinutos} min` : null].filter(Boolean).join(' · ')}</Text>
        <Text numberOfLines={compacto ? 2 : undefined} style={[s.subtitulo, { color: colors.text }]}>{item.titulo}</Text>
        {!compacto && !!item.resumo && <Text numberOfLines={2} style={[s.texto, { color: colors.muted }]}>{item.resumo}</Text>}
        {item.profissional
          ? <Text numberOfLines={1} style={[s.legenda, { color: colors.muted }]}>{item.profissional.nome}{item.profissional.media != null ? `  ★ ${item.profissional.media.toFixed(1)}` : ''}</Text>
          : <Text style={[s.legenda, { color: colors.muted }]}>Equipe Vênus</Text>}
        {!compacto && <Text style={[s.legenda, { color: colors.muted }]}>{item.media == null ? 'Sem avaliações' : `★ ${Number(item.media).toFixed(1)} · ${item.quantidadeAvaliacoes} avaliações`}{item.recomendado ? ' · Recomendado' : ''}</Text>}
      </View>
    </TouchableOpacity>
    {children}
  </View>;
}

export function Paginacao({ pagina, ultimaPagina, carregando, onChange }) {
  const { colors } = usePreferences();
  if (ultimaPagina <= 1 && pagina <= 1) return null;
  return <View style={[s.linha, { justifyContent: 'space-between', marginVertical: 16 }]}>
    <Botao texto="Anterior" secundario desabilitado={pagina <= 1 || carregando} onPress={() => onChange(pagina - 1)} />
    <Text style={[s.texto, { color: colors.muted }]}>{pagina > ultimaPagina ? `Página ${pagina}` : `${pagina} / ${ultimaPagina}`}</Text>
    <Botao texto="Próxima" secundario desabilitado={pagina >= ultimaPagina || carregando} onPress={() => onChange(pagina + 1)} />
  </View>;
}

export const s = StyleSheet.create({
  cabecalho: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, gap: 8 },
  voltar: { padding: 8 }, conteudo: { padding: 16, paddingBottom: 36 },
  titulo: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 24 },
  subtitulo: { fontFamily: 'BricolageGrotesque_700Bold', fontSize: 18, lineHeight: 24, marginVertical: 6 },
  texto: { fontFamily: 'BricolageGrotesque_400Regular', fontSize: 14, lineHeight: 21 },
  legenda: { fontFamily: 'BricolageGrotesque_400Regular', fontSize: 12, lineHeight: 18 },
  card: { borderWidth: 1, borderRadius: 18, padding: 16, marginBottom: 14 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  botoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginVertical: 8 },
  aviso: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 12 },
  botao: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 15, paddingVertical: 12, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginVertical: 6 },
  botaoTexto: { fontFamily: 'BricolageGrotesque_700Bold', fontSize: 14 },
  chip: { paddingHorizontal: 12, paddingVertical: 9, borderWidth: 1, borderRadius: 20 },
  capa: { width: 70, height: 88, borderRadius: 12 },
  capaGrande: { width: '100%', height: 210, borderRadius: 16, marginBottom: 14 },
  entrada: { borderWidth: 1, borderRadius: 12, padding: 13, fontSize: 15, fontFamily: 'BricolageGrotesque_400Regular', marginVertical: 8 },
});
