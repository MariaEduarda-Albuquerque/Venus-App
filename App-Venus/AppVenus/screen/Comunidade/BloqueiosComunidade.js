import { useRef, useState } from 'react';
import { ScrollView } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { confirmar, Corpo, Linha, Lista, Paragrafo, Tela, TopBar, useVenusFonts } from '../componentes/VenusUI';
import api from './apiComunidade';
import useListaComunidade from './useListaComunidade';
import { AcessoComunidade, ErroComunidade, FimListaComunidade } from './ComunidadeUI';

export default function BloqueiosComunidade() {
  const { user, isGuest, isLoadingSession } = useAuth();
  const carregou = useVenusFonts();
  const ativa = (!!user || isGuest) && !isLoadingSession;
  const [enviando, setEnviando] = useState(null);
  const [erro, setErro] = useState(null);
  const ocupada = useRef(false);
  const lista = useListaComunidade({ caminho: '/comunidade/bloqueios', ativa, identidade: user?.codUsuario ?? user?.id });

  function desbloquear(item) {
    confirmar('Desbloquear autora', `Quer desbloquear ${item.nome || 'esta autora'}?`, 'Desbloquear', async () => {
      if (ocupada.current || !ativa) return;
      ocupada.current = true;
      setEnviando(item.id);
      setErro(null);
      try {
        await api.delete(`/comunidade/bloqueios/${encodeURIComponent(item.id)}`);
        lista.recarregar();
      } catch (error) { setErro(error); }
      finally { ocupada.current = false; setEnviando(null); }
    });
  }

  if (!carregou) return null;
  return <Tela>
    <TopBar titulo="Autoras bloqueadas" />
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }}><Corpo>
      {!ativa ? <AcessoComunidade carregando={isLoadingSession} /> : <>
        <Paragrafo>Enquanto houver um bloqueio entre vocês, publicações e comentários não serão exibidos uma para a outra. Para autoras anônimas, mostramos apenas o nome anônimo.</Paragrafo>
        <ErroComunidade erro={erro} />
        {lista.itens.length ? <Lista>{lista.itens.map((item) => <Linha key={item.id} titulo={item.nome || 'Autora anônima'} subtitulo={enviando === item.id ? 'Desbloqueando…' : 'Toque para desbloquear'} icone="ban-outline" onPress={enviando ? undefined : () => desbloquear(item)} />)}</Lista> : null}
        <FimListaComunidade lista={lista} vazio="Você não bloqueou nenhuma autora." />
      </>}
    </Corpo></ScrollView>
  </Tela>;
}
