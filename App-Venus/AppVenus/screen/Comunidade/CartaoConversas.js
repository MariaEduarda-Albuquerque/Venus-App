import { useCallback, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Text as ScaledText } from '../../context/ScaledText';
import { usePreferences } from '../../context/PreferencesContext';
import { Cartao, FONT } from '../componentes/VenusUI';
import { AvatarMulher } from './ConversaComunidade';
import { listarConversas } from './conversasFake';

// "Conversas privadas" no alto da Comunidade: atalho para falar com outras mulheres (dados de exemplo).
export default function CartaoConversas() {
  const navigation = useNavigation();
  const { colors, dark } = usePreferences();
  const [conversas, setConversas] = useState(() => listarConversas());
  useFocusEffect(useCallback(() => { setConversas([...listarConversas()]); }, []));

  const naoLidas = conversas.reduce((total, c) => total + (c.naoLidas || 0), 0);
  const recentes = conversas.slice(0, 2);
  if (!recentes.length) return null;

  return <Cartao style={[styles.cartao, { shadowColor: colors.wine }]}>
    <View style={styles.topo}>
      <View style={[styles.icone, { backgroundColor: colors.iconBg }]}><Ionicons name="chatbubbles" size={17} color={colors.wine} /></View>
      <ScaledText style={[styles.titulo, { color: colors.text }]}>Conversas privadas</ScaledText>
      {naoLidas ? <View style={[styles.contador, { backgroundColor: colors.wine }]}><ScaledText style={styles.contadorTexto}>{naoLidas}</ScaledText></View> : null}
      <View style={{ flex: 1 }} />
      <TouchableOpacity onPress={() => navigation.navigate('Mensagens')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityRole="button" accessibilityLabel="Ver todas as conversas">
        <ScaledText style={[styles.verTodas, { color: colors.wine }]}>Ver todas</ScaledText>
      </TouchableOpacity>
    </View>

    {recentes.map((c, i) => {
      const ultima = c.mensagens[c.mensagens.length - 1];
      const previa = ultima ? `${ultima.de === 'eu' ? 'Você: ' : ''}${ultima.texto}` : '';
      return <TouchableOpacity key={c.id} activeOpacity={0.75} onPress={() => navigation.navigate('ConversaComunidade', { id: c.id })} style={[styles.linha, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]} accessibilityRole="button" accessibilityLabel={`Abrir conversa com ${c.nome}`}>
        <AvatarMulher nome={c.nome} tamanho={46} online={c.online} borda={colors.card} />
        <View style={styles.textos}>
          <View style={styles.nomeLinha}>
            <ScaledText style={[styles.nome, { color: colors.text }]} numberOfLines={1}>{c.nome}</ScaledText>
            {c.topico ? <View style={[styles.topico, { backgroundColor: dark ? colors.selectedBg : '#E4E6F8' }]}><ScaledText style={[styles.topicoTexto, { color: dark ? colors.accent : '#5A5FB0' }]}>{c.topico}</ScaledText></View> : null}
          </View>
          <ScaledText style={[styles.previa, { color: c.naoLidas ? colors.text : colors.muted, fontFamily: c.naoLidas ? FONT.semibold : FONT.regular }]} numberOfLines={1}>{previa}</ScaledText>
        </View>
        <View style={styles.lado}>
          <ScaledText style={[styles.hora, { color: c.naoLidas ? colors.wine : colors.muted }]}>{c.hora}</ScaledText>
          {c.naoLidas ? <View style={[styles.contador, { backgroundColor: colors.wine }]}><ScaledText style={styles.contadorTexto}>{c.naoLidas}</ScaledText></View> : null}
        </View>
      </TouchableOpacity>;
    })}
  </Cartao>;
}

const styles = StyleSheet.create({
  cartao: { paddingHorizontal: 14, paddingTop: 14, paddingBottom: 4, marginTop: 16, borderRadius: 22, shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  icone: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  titulo: { fontSize: 15, fontFamily: FONT.titleExtra },
  verTodas: { fontSize: 12.5, fontFamily: FONT.bold },
  linha: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  textos: { flex: 1, minWidth: 0, marginLeft: 12 },
  nomeLinha: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 3 },
  nome: { fontSize: 15, fontFamily: FONT.titleExtra, flexShrink: 1 },
  topico: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 20 },
  topicoTexto: { fontSize: 10, fontFamily: FONT.semibold },
  previa: { fontSize: 13 },
  lado: { alignItems: 'flex-end', marginLeft: 10, gap: 6 },
  hora: { fontSize: 11, fontFamily: FONT.semibold },
  contador: { minWidth: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  contadorTexto: { color: '#FFFFFF', fontSize: 11, fontFamily: FONT.extrabold },
});
