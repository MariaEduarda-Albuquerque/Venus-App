import { urlFoto } from '../utils/fotoPerfil';
import { useCallback, useRef, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Text as ScaledText, TextInput as ScaledTextInput } from '../../context/ScaledText';
import { useAuth } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import { Avatar, avisar, Cartao, Corpo, FONT, LinhaSwitch, Paragrafo, Tela, TituloSecao, TopBar, useVenusFonts } from '../componentes/VenusUI';
import api, { comentarioResposta, dataPublicacao, publicacaoResposta, publicacaoUrl } from './apiComunidade';
import CartaoPublicacao from './CartaoPublicacao';
import OpcoesComunidade from './OpcoesComunidade';
import useListaComunidade from './useListaComunidade';
import { AcessoComunidade, CarregandoComunidade, ErroComunidade, FimListaComunidade } from './ComunidadeUI';

function CartaoComentario({ comentario, onMais }) {
  const { colors } = usePreferences();
  return <Cartao style={{ padding: 14, marginTop: 10 }}>
    <View style={styles.topoComentario}>
      {!comentario.anonima && urlFoto(comentario.autor?.foto) ? <Image source={{ uri: urlFoto(comentario.autor.foto) }} style={{ width: 30, height: 30, borderRadius: 15 }} /> : <Avatar tamanho={30} />}
      <View style={{ flex: 1, marginHorizontal: 10 }}>
        <ScaledText style={[styles.autor, { color: colors.text }]}>{comentario.autor?.nome || (comentario.anonima ? 'Anônima' : 'Participante')}</ScaledText>
        <ScaledText style={[styles.meta, { color: colors.muted }]}>{dataPublicacao(comentario.publicadoEm)}</ScaledText>
      </View>
      <TouchableOpacity onPress={onMais} accessibilityRole="button" accessibilityLabel="Opções do comentário" hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}><Ionicons name="ellipsis-horizontal" size={20} color={colors.text} /></TouchableOpacity>
    </View>
    <ScaledText style={[styles.comentario, { color: colors.text }]}>{comentario.texto}</ScaledText>
  </Cartao>;
}

export default function Publicacao({ route }) {
  const navigation = useNavigation();
  const { colors } = usePreferences();
  const { user, isGuest, isLoadingSession } = useAuth();
  const carregou = useVenusFonts();
  const ativa = (!!user || isGuest) && !isLoadingSession;
  const identidade = user?.codUsuario ?? user?.id;
  const id = route?.params?.id;
  const [post, setPost] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);
  const [alvo, setAlvo] = useState(null);
  const [texto, setTexto] = useState('');
  const [anonima, setAnonima] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erroComentario, setErroComentario] = useState(null);
  const versao = useRef(0);
  const ocupada = useRef(false);
  const comentarios = useListaComunidade({ caminho: `${publicacaoUrl(id)}/comentarios`, ativa: ativa && !!id, identidade });

  const carregarPost = useCallback(async (limpar = true) => {
    if (!ativa || !id) return;
    const atual = ++versao.current;
    if (limpar) { setPost(null); setCarregando(true); }
    setErro(null);
    try {
      const { data } = await api.get(publicacaoUrl(id));
      if (atual === versao.current) setPost(publicacaoResposta(data));
    } catch (error) { if (atual === versao.current) setErro(error); }
    finally { if (atual === versao.current) setCarregando(false); }
  }, [id, ativa, identidade]);

  useFocusEffect(useCallback(() => {
    setAlvo(null);
    if (ativa) carregarPost();
    else setPost(null);
    return () => { versao.current += 1; };
  }, [carregarPost, ativa]));

  async function comentar() {
    if (!ativa || !post || ocupada.current || comentarios.carregando) return;
    if (!texto.trim() || texto.trim().length > 1000) { avisar('Escreva um comentário de até 1000 caracteres.'); return; }
    ocupada.current = true;
    setEnviando(true);
    setErroComentario(null);
    try {
      const { data } = await api.post(`${publicacaoUrl(id)}/comentarios`, { texto: texto.trim(), anonima });
      comentarios.inserir(comentarioResposta(data));
      setTexto('');
      carregarPost(false);
    } catch (error) { setErroComentario(error); }
    finally { ocupada.current = false; setEnviando(false); }
  }

  function voltar() {
    if (navigation.canGoBack()) navigation.goBack();
    else navigation.navigate('Comunidade');
  }

  if (!carregou) return null;
  return <Tela>
    <TopBar titulo="Publicação" />
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }}>
        <Corpo>{!ativa ? <AcessoComunidade carregando={isLoadingSession} /> : <>
          {!id ? <Paragrafo>Publicação não encontrada.</Paragrafo> : null}
          {carregando ? <CarregandoComunidade /> : null}
          <ErroComunidade erro={erro} tentar={() => carregarPost()} />
          {post ? <>
            <CartaoPublicacao post={post} onMais={() => setAlvo({ tipo: 'publicacao', item: post })} onAtualizar={(apoio) => setPost((atual) => atual?.id === apoio.id ? { ...atual, ...apoio } : atual)} />
            <TituloSecao titulo="Comentários" />
            {comentarios.itens.map((item) => <CartaoComentario key={item.id} comentario={item} onMais={() => setAlvo({ tipo: 'comentario', item })} />)}
            <FimListaComunidade lista={comentarios} vazio="Seja a primeira a comentar 💛" />
          </> : null}
        </>}</Corpo>
      </ScrollView>
      {ativa && post ? <View style={[styles.compositor, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
        <ErroComunidade erro={erroComentario} />
        <View style={styles.barra}>
          <ScaledTextInput style={[styles.entrada, { color: colors.text, backgroundColor: colors.card, borderColor: colors.border }]} value={texto} onChangeText={setTexto} placeholder="Escreva um comentário de apoio…" placeholderTextColor={colors.muted} selectionColor={colors.wine} accessibilityLabel="Comentário" multiline maxLength={1000} editable={!enviando} />
          <TouchableOpacity style={[styles.enviar, { backgroundColor: colors.wine, opacity: enviando || comentarios.carregando || !texto.trim() ? 0.6 : 1 }]} onPress={comentar} disabled={enviando || comentarios.carregando || !texto.trim()} accessibilityRole="button" accessibilityLabel={enviando ? 'Enviando comentário' : 'Enviar comentário'}>
            <Ionicons name="send" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        <ScaledText style={[styles.meta, { color: colors.muted, textAlign: 'right', marginTop: 4 }]}>{texto.length} / 1000</ScaledText>
        <LinhaSwitch titulo="Comentar como anônima" valor={anonima} onChange={(valor) => { if (!enviando) setAnonima(valor); }} primeira />
      </View> : null}
    </KeyboardAvoidingView>
    {ativa ? <OpcoesComunidade alvo={alvo} onFechar={() => setAlvo(null)} onExcluida={(excluida) => {
      if (excluida.tipo === 'publicacao') voltar();
      else { comentarios.recarregar(); carregarPost(false); }
    }} onBloqueada={voltar} /> : null}
  </Tela>;
}

const styles = StyleSheet.create({
  topoComentario: { flexDirection: 'row', alignItems: 'center' },
  autor: { fontSize: 13, fontFamily: FONT.titleBold },
  meta: { fontSize: 11, fontFamily: FONT.regular },
  comentario: { fontSize: 13.5, lineHeight: 20, fontFamily: FONT.regular, marginTop: 10 },
  compositor: { paddingHorizontal: 12, paddingTop: 10, borderTopWidth: 1 },
  barra: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  entrada: { flex: 1, minHeight: 42, maxHeight: 120, borderRadius: 21, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 10, fontSize: 14, fontFamily: FONT.regular, outlineStyle: 'none' },
  enviar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
});
