import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { Text as ScaledText } from '../../context/ScaledText';
import { usePreferences } from '../../context/PreferencesContext';
import { avisar, Botao, Corpo, FONT, Folha, Linha, Lista, Paragrafo, Tela, TopBar, useVenusFonts } from '../componentes/VenusUI';
import api, { publicacaoResposta } from './apiComunidade';
import { AcessoComunidade, CampoComunidade, CarregandoComunidade, ErroComunidade, Segmentado, useCategoriasComunidade } from './ComunidadeUI';

export default function NovaPublicacao() {
  const navigation = useNavigation();
  const { colors } = usePreferences();
  const { height } = useWindowDimensions();
  const { user, isGuest, isLoadingSession } = useAuth();
  const carregou = useVenusFonts();
  const ativa = (!!user || isGuest) && !isLoadingSession;
  const identidade = user?.codUsuario ?? user?.id;
  const categorias = useCategoriasComunidade(ativa, identidade);
  const [categoriaId, setCategoriaId] = useState(null);
  const [escolhendoTema, setEscolhendoTema] = useState(false);
  const [texto, setTexto] = useState('');
  const [anonima, setAnonima] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);
  const ocupada = useRef(false);

  const temaEscolhido = categorias.categorias.find((c) => String(c.id) === String(categoriaId));

  async function publicar() {
    if (!ativa || ocupada.current) return;
    if (!texto.trim() || texto.trim().length > 500) { avisar('Escreva uma publicação de até 500 caracteres.'); return; }
    if (!categoriaId) { avisar('Escolha um tema.'); return; }
    ocupada.current = true;
    setSalvando(true);
    setErro(null);
    try {
      const { data } = await api.post('/comunidade/publicacoes', { texto: texto.trim(), categoriaId, anonima });
      const post = publicacaoResposta(data);
      setTexto('');
      avisar('Publicação publicada.');
      navigation.replace('Publicacao', { id: post.id });
    } catch (error) { setErro(error); }
    finally { ocupada.current = false; setSalvando(false); }
  }

  if (!carregou) return null;
  return <Tela>
    <TopBar titulo="Nova publicação" />
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
      <Corpo>{!ativa ? <AcessoComunidade carregando={isLoadingSession} /> : <>
        <Segmentado
          opcoes={[{ id: 'anonima', nome: 'Anônima', icone: 'eye-off-outline' }, { id: 'nome', nome: 'Com meu nome', icone: 'person-outline' }]}
          ativa={anonima ? 'anonima' : 'nome'}
          onChange={(id) => { if (!salvando) setAnonima(id === 'anonima'); }}
        />
        <Paragrafo style={{ marginTop: 8 }}>{anonima ? 'Seu nome real não aparece. A comunidade verá um nome anônimo.' : 'Seu nome ou apelido vai aparecer na publicação.'}</Paragrafo>

        {/* Tema: um único campo que abre uma lista, em vez de dezenas de botões. */}
        {categorias.carregando ? <CarregandoComunidade /> : (
          <TouchableOpacity
            activeOpacity={0.8}
            disabled={salvando || !categorias.categorias.length}
            onPress={() => setEscolhendoTema(true)}
            accessibilityRole="button"
            accessibilityLabel={`Tema: ${temaEscolhido?.nome || 'escolher'}`}
            style={[styles.tema, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View style={{ flex: 1 }}>
              <ScaledText style={[styles.temaRotulo, { color: colors.wine }]}>Tema</ScaledText>
              <ScaledText style={[styles.temaValor, { color: temaEscolhido ? colors.text : colors.muted }]} numberOfLines={1}>{temaEscolhido?.nome || 'Escolha um tema'}</ScaledText>
            </View>
            <Ionicons name="chevron-down" size={20} color={colors.muted} />
          </TouchableOpacity>
        )}
        <ErroComunidade erro={categorias.erro} tentar={categorias.recarregar} />
        {!categorias.carregando && !categorias.erro && !categorias.categorias.length ? <Paragrafo>Não há categorias disponíveis para publicar.</Paragrafo> : null}

        <CampoComunidade rotulo="O que você quer compartilhar?" value={texto} onChangeText={setTexto} placeholder="Escreva sua dúvida, desabafo ou experiência…" maxLength={500} linhas={8} contador={`${texto.length} / 500`} style={{ marginTop: 12 }} editable={!salvando} />

        <ErroComunidade erro={erro} />
        <Botao texto={salvando ? 'Publicando…' : 'Publicar'} onPress={publicar} desabilitado={salvando || !categorias.categorias.length || !texto.trim() || !categoriaId} />
        <Paragrafo>Não compartilhe dados pessoais seus ou de outras pessoas.</Paragrafo>
      </>}</Corpo>
    </ScrollView>

    <Folha visivel={escolhendoTema} titulo="Escolha um tema" onFechar={() => setEscolhendoTema(false)}>
      <ScrollView style={{ maxHeight: height * 0.6 }}>
        <Lista>
          {categorias.categorias.map((item, indice) => (
            <Linha
              key={item.id}
              primeira={indice === 0}
              semSeta
              titulo={`${String(item.id) === String(categoriaId) ? '✓ ' : ''}${item.nome}`}
              onPress={() => { setCategoriaId(item.id); setEscolhendoTema(false); }}
            />
          ))}
        </Lista>
      </ScrollView>
    </Folha>
  </Tela>;
}

const styles = StyleSheet.create({
  tema: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, borderWidth: 1, paddingHorizontal: 15, paddingVertical: 10, marginTop: 6 },
  temaRotulo: { fontSize: 10, fontFamily: FONT.extrabold },
  temaValor: { fontSize: 15, fontFamily: FONT.regular, marginTop: 2 },
});
