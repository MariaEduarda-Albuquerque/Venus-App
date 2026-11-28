import React, { useState } from 'react';
import { View } from 'react-native';
import { Text } from '../../context/ScaledText';
import { useUsuarioExibicao } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import { dataLegivel, useRecurso } from './conteudos';
import { Pagina, Botao, Paginacao, PrecisaLogin, s } from './Componentes';

export default function Trilhas({ navigation }) {
  const user = useUsuarioExibicao();
  const { colors } = usePreferences();
  const [pagina, setPagina] = useState(1);
  const recurso = useRecurso('/trilhas', { page: pagina, porPagina: 12 }, !!user);
  return <Pagina navigation={navigation} titulo="Trilhas de aprendizagem" recurso={user ? recurso : undefined}>
    {!user ? <PrecisaLogin navigation={navigation} mensagem="Entre para acompanhar seu progresso nas trilhas." /> : <>
      <Botao texto="Minhas conquistas" secundario onPress={() => navigation.navigate('Conquistas')} />
      {recurso.dados && !recurso.dados.itens?.length && <Text style={[s.texto, { color: colors.muted }]}>Ainda não há trilhas disponíveis.</Text>}
      {(recurso.dados?.itens || []).map((trilha) => <View key={trilha.id} style={[s.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[s.legenda, { color: colors.muted }]}>{trilha.categoria || 'Aprender'}</Text>
        <Text style={[s.subtitulo, { color: colors.text }]}>{trilha.titulo}</Text>
        <Text style={[s.texto, { color: colors.muted }]}>{trilha.descricao}</Text>
        <Text style={[s.texto, { color: colors.text, marginTop: 10 }]}>{trilha.concluidos} de {trilha.totalConteudos} concluídos · {trilha.progresso}%</Text>
        <View accessibilityLabel={`${trilha.progresso}% concluído`} style={{ height: 8, borderRadius: 4, backgroundColor: colors.iconBg, marginTop: 8 }}><View style={{ width: `${Math.max(0, Math.min(100, Number(trilha.progresso) || 0))}%`, height: 8, borderRadius: 4, backgroundColor: colors.wine }} /></View>
        <Botao texto={trilha.concluida ? 'Rever trilha concluída' : 'Continuar trilha'} onPress={() => navigation.navigate('Trilha', { id: trilha.id })} />
      </View>)}
      <Paginacao pagina={recurso.dados?.pagina || pagina} ultimaPagina={recurso.dados?.ultimaPagina || 1} carregando={recurso.carregando} onChange={setPagina} />
    </>}
  </Pagina>;
}

export function Conquistas({ navigation }) {
  const user = useUsuarioExibicao();
  const { colors } = usePreferences();
  const [pagina, setPagina] = useState(1);
  const recurso = useRecurso('/conquistas', { page: pagina, porPagina: 12 }, !!user);
  return <Pagina navigation={navigation} titulo="Minhas conquistas" recurso={user ? recurso : undefined}>
    {!user ? <PrecisaLogin navigation={navigation} /> : <>
      {recurso.dados && !recurso.dados.itens?.length && <Text style={[s.texto, { color: colors.muted }]}>Conclua todos os conteúdos de uma trilha para receber uma conquista.</Text>}
      {(recurso.dados?.itens || []).map((item) => <View key={item.id} style={[s.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[s.subtitulo, { color: colors.wine }]}>✦ {item.titulo}</Text>
        <Text style={[s.texto, { color: colors.text }]}>{item.descricao}</Text>
        <Text style={[s.legenda, { color: colors.muted }]}>Conquistada em {dataLegivel(item.conquistadoEm)}</Text>
        <Botao texto="Rever trilha" secundario onPress={() => navigation.navigate('Trilha', { id: item.trilhaId })} />
      </View>)}
      <Paginacao pagina={recurso.dados?.pagina || pagina} ultimaPagina={recurso.dados?.ultimaPagina || 1} carregando={recurso.carregando} onChange={setPagina} />
      <Botao texto="Explorar trilhas" onPress={() => navigation.navigate('Trilhas')} />
    </>}
  </Pagina>;
}
