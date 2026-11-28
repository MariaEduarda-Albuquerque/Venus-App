import React, { useState } from 'react';
import { Text } from '../../context/ScaledText';
import { useUsuarioExibicao } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import { dataLegivel, useRecurso } from './conteudos';
import { Pagina, Botao, CartaoConteudo, Paginacao, PrecisaLogin, s } from './Componentes';

export default function MinhasAvaliacoes({ navigation }) {
  const user = useUsuarioExibicao();
  const { colors } = usePreferences();
  const [pagina, setPagina] = useState(1);
  const recurso = useRecurso('/minhas-avaliacoes', { page: pagina, porPagina: 12 }, !!user);
  return <Pagina navigation={navigation} titulo="Minhas avaliações" recurso={user ? recurso : undefined}>
    {!user ? <PrecisaLogin navigation={navigation} /> : <>
      {recurso.dados && !recurso.dados.itens?.length && <Text style={[s.texto, { color: colors.muted }]}>Você ainda não avaliou conteúdos.</Text>}
      {(recurso.dados?.itens || []).map((item) => <CartaoConteudo key={item.id} item={item} navigation={navigation}>
        <Text style={[s.texto, { color: colors.text, marginTop: 8 }]}>Sua nota: {item.minhaAvaliacao?.nota} ★ · {dataLegivel(item.avaliadoEm)}</Text>
        {!!item.minhaAvaliacao?.comentario && <Text style={[s.texto, { color: colors.muted }]}>{item.minhaAvaliacao.comentario}</Text>}
        <Botao texto="Editar avaliação" secundario onPress={() => navigation.navigate('Conteudo', { id: item.id, avaliar: true })} />
      </CartaoConteudo>)}
      <Paginacao pagina={recurso.dados?.pagina || pagina} ultimaPagina={recurso.dados?.ultimaPagina || 1} carregando={recurso.carregando} onChange={setPagina} />
    </>}
  </Pagina>;
}
