import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Text as ScaledText } from '../../context/ScaledText';
import { useAuth } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import AppTabBar from '../themes/AppTabBar';
import { Corpo, FONT, Paragrafo, Tela, useVenusFonts } from '../componentes/VenusUI';
import CabecalhoComunidade from './CabecalhoComunidade';
import CartaoPublicacao from './CartaoPublicacao';
import OpcoesComunidade from './OpcoesComunidade';
import useListaComunidade from './useListaComunidade';
import useMinhaFoto from './useMinhaFoto';
import { AcessoComunidade, BuscaComunidade, FimListaComunidade } from './ComunidadeUI';

const TABS = [
  { key: 'Home', label: 'Home', icon: 'home-outline', flex: 62, route: 'Home' },
  { key: 'Diario', label: 'Diário', icon: 'calendar-outline', flex: 58, route: 'Diario' },
  { key: 'Mapa', label: 'Mapa', icon: 'location-outline', flex: 69, route: 'MapaSUS' },
  { key: 'Servicos', label: 'Serviços', icon: 'sparkles-outline', flex: 79, route: 'ServicosSUS' },
  { key: 'Comunidade', label: 'Comunidade', icon: 'people-outline', flex: 76, route: 'Comunidade' },
  { key: 'Perfil', label: 'Perfil', icon: 'person-outline', flex: 68, route: 'Perfil' },
];

// Botão redondo do cabeçalho: mostra a foto de perfil (a do cadastro) e abre "Minhas publicações".
function BotaoFotoPerfil({ foto, onPress }) {
  const [falhou, setFalhou] = useState(false);
  useEffect(() => { setFalhou(false); }, [foto]);
  return <TouchableOpacity style={styles.botaoFoto} activeOpacity={0.85} onPress={onPress} accessibilityRole="button" accessibilityLabel="Minhas publicações">
    {foto && !falhou
      ? <Image source={{ uri: foto }} style={styles.botaoFotoImagem} onError={() => setFalhou(true)} />
      : <Ionicons name="person-outline" size={20} color="#FFFFFF" />}
  </TouchableOpacity>;
}

export default function Comunidade() {
  const navigation = useNavigation();
  const { colors } = usePreferences();
  const { user, isGuest, isLoadingSession } = useAuth();
  const carregou = useVenusFonts();
  const ativa = (!!user || isGuest) && !isLoadingSession;
  const identidade = user?.codUsuario ?? user?.id;
  const [busca, setBusca] = useState('');
  const [termo, setTermo] = useState('');
  const [alvo, setAlvo] = useState(null);
  const fotoPerfil = useMinhaFoto();
  const lista = useListaComunidade({ caminho: '/comunidade/publicacoes', ativa, identidade, parametros: { ...(termo ? { busca: termo } : {}), ordenacao: 'recentes' } });

  // Busca sozinha quando a pessoa para de digitar (e na hora, ao tocar em buscar no teclado).
  useEffect(() => {
    const t = setTimeout(() => setTermo(busca.trim()), 450);
    return () => clearTimeout(t);
  }, [busca]);

  if (!carregou) return null;
  return <Tela>
    <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 130 }}>
      <CabecalhoComunidade titulo="Comunidade" rotulo="Você não está sozinha" direita={ativa ? <BotaoFotoPerfil foto={fotoPerfil} onPress={() => navigation.navigate('MinhasPublicacoes')} /> : null}>
        <Corpo>
          <Paragrafo style={styles.intro}>Compartilhe dúvidas e experiências com respeito. Você pode usar um nome anônimo.</Paragrafo>
          {!ativa ? <AcessoComunidade carregando={isLoadingSession} /> : <>
            <View style={styles.tituloLinha}>
              <ScaledText style={[styles.titulo, { color: colors.text }]}>Publicações</ScaledText>
            </View>
            <BuscaComunidade value={busca} onChangeText={setBusca} onBuscar={(t) => setTermo(typeof t === 'string' ? t.trim() : busca.trim())} />

            {lista.itens.map((post) => {
              return <CartaoPublicacao
                key={post.id}
                post={post}
                fotoMinha={fotoPerfil}
                onAbrir={() => navigation.navigate('Publicacao', { id: post.id })}
                onMais={() => setAlvo({ tipo: 'publicacao', item: post })}
                onAtualizar={lista.atualizar}
              />;
            })}
            <FimListaComunidade lista={lista} vazio="Nenhuma publicação encontrada." />
          </>}
        </Corpo>
      </CabecalhoComunidade>
    </ScrollView>
    {ativa ? <>
      <TouchableOpacity style={[styles.fab, { backgroundColor: colors.wine }]} activeOpacity={0.85} onPress={() => navigation.navigate('NovaPublicacao')} accessibilityRole="button" accessibilityLabel="Nova publicação">
        <Ionicons name="add" size={24} color="#FFFFFF" />
        <ScaledText style={styles.fabTexto}>Publicar</ScaledText>
      </TouchableOpacity>
      <OpcoesComunidade alvo={alvo} onFechar={() => setAlvo(null)} onExcluida={() => lista.recarregar()} onBloqueada={() => lista.recarregar()} />
    </> : null}
    <AppTabBar tabs={TABS} activeKey="Comunidade" onTabPress={(tab) => {
      if (tab.route === 'Comunidade') return;
      if (tab.route === 'Perfil') navigation.navigate('Perfil', { id: identidade });
      else navigation.navigate(tab.route);
    }} />
  </Tela>;
}

const styles = StyleSheet.create({
  botaoFoto: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.3)', borderWidth: 2, borderColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  botaoFotoImagem: { width: '100%', height: '100%' },
  intro: { marginTop: 0, marginBottom: 2 },
  tituloLinha: { flexDirection: 'row', alignItems: 'center', marginTop: 24, marginBottom: 12 },
  titulo: { fontSize: 21, fontFamily: FONT.titleExtra },
  fab: { position: 'absolute', right: 18, bottom: 100, height: 52, paddingLeft: 16, paddingRight: 20, borderRadius: 26, flexDirection: 'row', alignItems: 'center', gap: 6, elevation: 6, shadowColor: '#A81D37', shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } },
  fabTexto: { color: '#FFFFFF', fontSize: 14, fontFamily: FONT.bold },
});
