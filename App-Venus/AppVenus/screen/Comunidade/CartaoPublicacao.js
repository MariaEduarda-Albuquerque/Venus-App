import { useEffect, useRef, useState } from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text as ScaledText } from '../../context/ScaledText';
import { usePreferences } from '../../context/PreferencesContext';
import { urlFoto } from '../utils/fotoPerfil';
import { Cartao, FONT } from '../componentes/VenusUI';
import api, { dataPublicacao, publicacaoUrl } from './apiComunidade';
import { ErroComunidade } from './ComunidadeUI';
import { AvatarMulher } from './AvatarMulher';

export default function CartaoPublicacao({ post, onAbrir, onMais, onAtualizar, fotoMinha }) {
  const { colors, dark } = usePreferences();
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);
  const ocupada = useRef(false);
  const nome = post.autor?.nome || (post.anonima ? 'Anônima' : 'Participante');
  // Foto: a da autora; nas minhas publicações, a foto que coloquei no cadastro.
  const foto = post.anonima ? null : (urlFoto(post.autor?.foto) || (post.minhaPublicacao ? fotoMinha : null));
  const [fotoFalhou, setFotoFalhou] = useState(false);
  useEffect(() => { setFotoFalhou(false); }, [foto]);

  async function apoiar() {
    if (ocupada.current) return;
    ocupada.current = true;
    setEnviando(true);
    setErro(null);
    try {
      const url = `${publicacaoUrl(post.id)}/apoio`;
      const { data } = post.apoiadoPorMim ? await api.delete(url) : await api.put(url);
      // A API devolve o estado e a contagem persistidos, inclusive em pedidos repetidos.
      onAtualizar?.({ id: post.id, apoiadoPorMim: data.apoiadoPorMim, quantidadeApoios: data.quantidadeApoios });
    } catch (error) { setErro(error); }
    finally { ocupada.current = false; setEnviando(false); }
  }

  return <Cartao style={[styles.cartao, { shadowColor: colors.wine }]}>
    <View style={styles.topo}>
      {foto && !fotoFalhou
        ? <Image source={{ uri: foto }} style={styles.foto} onError={() => setFotoFalhou(true)} accessibilityLabel="Foto da autora" />
        : <AvatarMulher nome={post.anonima ? 'Anônima' : nome} tamanho={40} />}
      <View style={{ flex: 1, marginLeft: 12 }}>
        <ScaledText style={[styles.autor, { color: colors.text }]} numberOfLines={1}>{nome}</ScaledText>
        <ScaledText style={[styles.meta, { color: colors.muted }]}>{dataPublicacao(post.publicadoEm)}</ScaledText>
      </View>
      {onMais ? <TouchableOpacity onPress={onMais} style={styles.mais} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityRole="button" accessibilityLabel="Mais opções da publicação">
        <Ionicons name="ellipsis-horizontal" size={20} color={colors.muted} />
      </TouchableOpacity> : null}
    </View>

    {post.categoria ? <View style={[styles.etiqueta, { backgroundColor: dark ? colors.selectedBg : '#FDE4EA' }]}>
      <ScaledText style={[styles.etiquetaTexto, { color: colors.wine }]}>{post.categoria}</ScaledText>
    </View> : null}

    <TouchableOpacity activeOpacity={0.8} onPress={onAbrir} disabled={!onAbrir} accessibilityRole={onAbrir ? 'button' : undefined} accessibilityLabel={onAbrir ? 'Abrir publicação' : undefined}>
      <ScaledText style={[styles.texto, { color: colors.text }]}>{post.texto}</ScaledText>
    </TouchableOpacity>

    <View style={[styles.acoes, { borderTopColor: colors.border }]}>
      <TouchableOpacity style={styles.acao} onPress={apoiar} disabled={enviando} accessibilityRole="button" accessibilityState={{ selected: !!post.apoiadoPorMim, disabled: enviando }} accessibilityLabel={post.apoiadoPorMim ? 'Retirar apoio' : 'Apoiar'}>
        <Ionicons name={post.apoiadoPorMim ? 'heart' : 'heart-outline'} size={20} color={post.apoiadoPorMim ? colors.wine : colors.muted} />
        <ScaledText style={[styles.acaoTexto, { color: post.apoiadoPorMim ? colors.wine : colors.muted }]}>{post.quantidadeApoios ?? 0}</ScaledText>
      </TouchableOpacity>
      <TouchableOpacity style={styles.acao} onPress={onAbrir} disabled={!onAbrir} accessibilityRole={onAbrir ? 'button' : undefined} accessibilityLabel="Comentários">
        <Ionicons name="chatbubble-outline" size={18} color={colors.muted} />
        <ScaledText style={[styles.acaoTexto, { color: colors.muted }]}>{post.quantidadeComentarios ?? 0}</ScaledText>
      </TouchableOpacity>
      <View style={{ flex: 1 }} />
    </View>
    {enviando ? <ScaledText style={[styles.meta, { color: colors.muted, marginTop: 4 }]}>Salvando apoio…</ScaledText> : null}
    <ErroComunidade erro={erro} tentar={apoiar} />
  </Cartao>;
}

const styles = StyleSheet.create({
  cartao: { padding: 16, marginTop: 14, borderRadius: 22, shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  topo: { flexDirection: 'row', alignItems: 'center' },
  foto: { width: 40, height: 40, borderRadius: 20 },
  autor: { fontSize: 15, fontFamily: FONT.titleExtra },
  meta: { fontSize: 11, fontFamily: FONT.regular, marginTop: 2 },
  mais: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  etiqueta: { alignSelf: 'flex-start', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4, marginTop: 12 },
  etiquetaTexto: { fontSize: 11, fontFamily: FONT.bold },
  texto: { fontSize: 14.5, lineHeight: 22, fontFamily: FONT.regular, marginTop: 10, marginBottom: 12 },
  acoes: { flexDirection: 'row', alignItems: 'center', gap: 18, borderTopWidth: 1, paddingTop: 6 },
  acao: { flexDirection: 'row', alignItems: 'center', minHeight: 38 },
  acaoTexto: { fontSize: 12.5, fontFamily: FONT.bold, marginLeft: 6 },
});
