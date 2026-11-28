import { useState } from 'react';
import { ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { Botao, Corpo, Paragrafo, Tela, TopBar, useVenusFonts } from '../componentes/VenusUI';
import CartaoPublicacao from './CartaoPublicacao';
import OpcoesComunidade from './OpcoesComunidade';
import useListaComunidade from './useListaComunidade';
import useMinhaFoto from './useMinhaFoto';
import { AcessoComunidade, FimListaComunidade } from './ComunidadeUI';

export default function MinhasPublicacoes() {
  const navigation = useNavigation();
  const { user, isGuest, isLoadingSession } = useAuth();
  const carregou = useVenusFonts();
  const ativa = (!!user || isGuest) && !isLoadingSession;
  const [alvo, setAlvo] = useState(null);
  const fotoMinha = useMinhaFoto();
  const lista = useListaComunidade({ caminho: '/comunidade/minhas-publicacoes', ativa, identidade: user?.codUsuario ?? user?.id });
  if (!carregou) return null;

  return <Tela>
    <TopBar titulo="Minhas publicações" />
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
      <Corpo>{!ativa ? <AcessoComunidade carregando={isLoadingSession} /> : <>
        <Paragrafo>Suas publicações ficam visíveis ao publicar. Você pode excluí-las nas opções de cada publicação.</Paragrafo>
        <Botao texto="Nova publicação" onPress={() => navigation.navigate('NovaPublicacao')} />
        {lista.itens.map((post) => <CartaoPublicacao key={post.id} post={{ ...post, minhaPublicacao: true }} fotoMinha={fotoMinha} onAbrir={() => navigation.navigate('Publicacao', { id: post.id })} onMais={() => setAlvo({ tipo: 'publicacao', item: post })} onAtualizar={lista.atualizar} />)}
        <FimListaComunidade lista={lista} vazio="Você ainda não publicou nada." />
      </>}</Corpo>
    </ScrollView>
    {ativa ? <OpcoesComunidade alvo={alvo} onFechar={() => setAlvo(null)} onExcluida={() => lista.recarregar()} /> : null}
  </Tela>;
}
