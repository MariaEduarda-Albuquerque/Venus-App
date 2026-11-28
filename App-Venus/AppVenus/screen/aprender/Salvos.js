import React, { useState } from 'react';
import { Text } from '../../context/ScaledText';
import { useUsuarioExibicao } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import api from '../../api/api';
import { mensagemErro, useRecurso } from './conteudos';
import { Pagina, CartaoConteudo, Botao, Paginacao, PrecisaLogin, s } from './Componentes';

export default function Salvos({ navigation }) {
  const user = useUsuarioExibicao();
  const { colors } = usePreferences();
  const [pagina, setPagina] = useState(1);
  const [ocupado, setOcupado] = useState(null);
  const [erro, setErro] = useState('');
  const recurso = useRecurso('/salvos', { page: pagina, porPagina: 12 }, !!user);
  async function remover(id) {
    if (ocupado) return;
    setOcupado(id); setErro('');
    try {
      await api.delete(`/conteudos/${id}/salvo`);
      if (recurso.dados?.itens?.length === 1 && pagina > 1) setPagina(pagina - 1);
      else await recurso.recarregar();
    } catch (error) { setErro(mensagemErro(error)); }
    finally { setOcupado(null); }
  }
  return <Pagina navigation={navigation} titulo="Meus salvos" recurso={user ? recurso : undefined}>
    {!user ? <PrecisaLogin navigation={navigation} mensagem="Entre para guardar e reencontrar seus conteúdos favoritos." /> : <>
      {!!erro && <Text accessibilityLiveRegion="polite" style={[s.texto, { color: colors.wine }]}>{erro}</Text>}
      {recurso.dados && !recurso.dados.itens?.length && <Text style={[s.texto, { color: colors.muted }]}>Você ainda não salvou conteúdos.</Text>}
      {(recurso.dados?.itens || []).map((item) => <CartaoConteudo key={item.id} item={item} navigation={navigation}><Botao texto="Remover dos salvos" secundario carregando={ocupado === item.id} desabilitado={ocupado != null} onPress={() => remover(item.id)} /></CartaoConteudo>)}
      <Paginacao pagina={recurso.dados?.pagina || pagina} ultimaPagina={recurso.dados?.ultimaPagina || 1} carregando={recurso.carregando} onChange={setPagina} />
      <Botao texto="Explorar conteúdos" onPress={() => navigation.navigate('Catalogo')} />
    </>}
  </Pagina>;
}
