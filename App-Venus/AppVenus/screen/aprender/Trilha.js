import React, { useState } from 'react';
import { View } from 'react-native';
import { Text } from '../../context/ScaledText';
import { useUsuarioExibicao } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import api from '../../api/api';
import { mensagemErro, useRecurso } from './conteudos';
import { Pagina, Botao, CartaoConteudo, PrecisaLogin, s } from './Componentes';

export default function Trilha({ navigation, route }) {
  const user = useUsuarioExibicao();
  const { colors } = usePreferences();
  const id = route.params?.id;
  const recurso = useRecurso(`/trilhas/${id}`, {}, !!user && !!id);
  const [ocupado, setOcupado] = useState(null);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');
  async function concluir(item) {
    if (ocupado != null) return;
    setOcupado(item.id); setErro(''); setMensagem('');
    try {
      const { data } = await api.put(`/trilhas/${id}/conteudos/${item.id}/conclusao`, { concluido: !item.concluido });
      setMensagem(data.conquistasNovas?.length ? 'Trilha concluída! Sua conquista foi registrada.' : 'Progresso salvo.');
      await recurso.recarregar();
    } catch (error) { setErro(mensagemErro(error)); }
    finally { setOcupado(null); }
  }
  const trilha = recurso.dados;
  return <Pagina navigation={navigation} titulo={trilha?.titulo || 'Trilha'} recurso={user ? recurso : undefined}>
    {!user ? <PrecisaLogin navigation={navigation} /> : trilha && <>
      <Text style={[s.texto, { color: colors.muted }]}>{trilha.descricao}</Text>
      <Text style={[s.subtitulo, { color: colors.text }]}>{trilha.concluidos} de {trilha.totalConteudos} concluídos · {trilha.progresso}%</Text>
      {!!erro && <Text accessibilityLiveRegion="polite" style={[s.texto, { color: colors.wine }]}>{erro}</Text>}
      {!!mensagem && <Text accessibilityLiveRegion="polite" style={[s.texto, { color: colors.text, marginVertical: 8 }]}>{mensagem}</Text>}
      {(trilha.conteudos || []).map((item, index) => <View key={item.id}>
        <Text style={[s.legenda, { color: colors.muted }]}>{index + 1}. {item.concluido ? 'Concluído' : 'A concluir'}</Text>
        <CartaoConteudo item={item} navigation={navigation}><Botao texto={item.concluido ? 'Marcar como não concluído' : 'Marcar como concluído'} secundario carregando={ocupado === item.id} desabilitado={ocupado != null} onPress={() => concluir(item)} /></CartaoConteudo>
      </View>)}
      {!trilha.conteudos?.length && <Text style={[s.texto, { color: colors.muted }]}>Esta trilha ainda não tem conteúdos.</Text>}
      <Botao texto="Ver conquistas" onPress={() => navigation.navigate('Conquistas')} />
    </>}
  </Pagina>;
}
