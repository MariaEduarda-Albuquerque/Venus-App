import React, { useState } from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '../../context/ScaledText';
import { usePreferences } from '../../context/PreferencesContext';
import { useRecurso } from './conteudos';
import { Avatar, CartaoConteudo, Estado, Paginacao, Pagina, s } from './Componentes';

function Dado({ valor, rotulo }) {
  const { colors } = usePreferences();
  return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-start' }}>
    <Text style={[s.subtitulo, { color: colors.text, marginVertical: 0, textAlign: 'center' }]}>{valor}</Text>
    <Text numberOfLines={1} style={[s.legenda, { color: colors.muted, textAlign: 'center' }]}>{rotulo}</Text>
  </View>;
}

export default function PerfilProfissional({ navigation, route }) {
  const { colors } = usePreferences();
  const id = route.params?.id;
  const [pagina, setPagina] = useState(1);
  const perfil = useRecurso(`/profissionais/${id}`, {}, !!id);
  const conteudos = useRecurso('/conteudos', { profissionalId: id, page: pagina, porPagina: 10 }, !!id);
  const p = perfil.dados;
  return <Pagina navigation={navigation} titulo="Perfil" recurso={perfil}>
    {!!p && <>
      <View style={{ alignItems: 'center', marginBottom: 14 }}>
        <Avatar tamanho={104} />
        <Text accessibilityRole="header" style={[s.titulo, { color: colors.text, fontSize: 22, marginTop: 12, textAlign: 'center' }]}>{p.nome}</Text>
        <Text style={[s.texto, { color: colors.muted, textAlign: 'center' }]}>{[p.categoria, p.especialidade].filter(Boolean).join(' · ')}</Text>
        {!!p.local && <View style={[s.linha, { gap: 4, marginTop: 4 }]}><Ionicons name="location-outline" size={15} color={colors.muted} /><Text style={[s.legenda, { color: colors.muted }]}>{p.local}</Text></View>}
      </View>
      <View style={[s.card, s.linha, { borderColor: colors.border, backgroundColor: colors.card, paddingVertical: 14, alignItems: 'flex-start', gap: 4 }]}>
        <Dado valor={p.media == null ? '—' : `★ ${p.media.toFixed(1)}`} rotulo={p.quantidadeAvaliacoes ? `${p.quantidadeAvaliacoes} avaliações` : 'Sem avaliações'} />
        <Dado valor={p.totalConteudos} rotulo={p.totalConteudos === 1 ? 'conteúdo' : 'conteúdos'} />
        {!!p.membroDesde && <Dado valor={p.membroDesde} rotulo="Membro desde" />}
      </View>
      <View style={[s.card, { borderColor: colors.border, backgroundColor: colors.card }]}>
        <Text style={[s.subtitulo, { color: colors.text, marginTop: 0 }]}>Sobre</Text>
        <Text style={[s.texto, { color: p.bio ? colors.text : colors.muted }]}>{p.bio || 'Esta profissional ainda não escreveu uma apresentação.'}</Text>
      </View>
      <Text style={[s.subtitulo, { color: colors.text }]}>Conteúdos publicados</Text>
      <Estado recurso={{ ...conteudos, dados: conteudos.dados }} vazio={conteudos.dados && !conteudos.dados.itens?.length ? 'Nenhum conteúdo publicado por enquanto.' : ''} />
      {(conteudos.dados?.itens || []).map((item) => <CartaoConteudo key={item.id} item={item} navigation={navigation} compacto />)}
      <Paginacao pagina={conteudos.dados?.pagina || pagina} ultimaPagina={conteudos.dados?.ultimaPagina || 1} carregando={conteudos.carregando} onChange={setPagina} />
    </>}
  </Pagina>;
}
