import { Text as ScaledText } from '../context/ScaledText';
import React, { useEffect, useRef, useState } from 'react';
import { View, ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { hasCompletedOnboarding } from '../hooks/useOnboarding';
import { Colors } from '../screen/themes/theme';
import SplashScreen from '../screen/Inicio/SplashScreen';
import Slide1 from '../screen/Inicio/Slide1';
import Slide2 from '../screen/Inicio/Slide2';
import Slide3 from '../screen/Inicio/Slide3';
import Inicio from '../screen/Inicio/Inicio';
import Login from '../screen/CadastroeLogin/Login';
import Cadastro from '../screen/CadastroeLogin/Cadastro';
import EsqueciSenha from '../screen/senhas/EsqueciSenha';
import CriarNovaSenha from '../screen/senhas/CriarNovaSenha';
import Perfil from '../screen/perfil/Perfil';
import EditarPerfil from '../screen/perfil/EditarPerfil';
import Home from '../screen/home/Home';
import Configuracao from '../screen/configuracao/Configuracao';
import DadosPessoais from '../screen/configuracao/DadosPessoais';
import Privacidade from '../screen/configuracao/Privacidade';
import Aparencia from '../screen/configuracao/Aparencia';
import Notificacoes from '../screen/configuracao/Notificacoes';
import FiltrosInteresse from '../screen/configuracao/FiltrosInteresse';
import PoliticaPrivacidade from '../screen/configuracao/PoliticaPrivacidade';
import CentralAjuda from '../screen/configuracao/CentralAjuda';
import FaleConosco from '../screen/configuracao/FaleConosco';
import Diario from '../screen/Diario/Diario';
import MapaSUS from '../screen/mapa/MapaSUS';
import ServicosSUS from '../screen/mapa/ServicosSUS';
import Comunidade from '../screen/Comunidade/Comunidade';
import Publicacao from '../screen/Comunidade/Publicacao';
import NovaPublicacao from '../screen/Comunidade/NovaPublicacao';
import MinhasPublicacoes from '../screen/Comunidade/MinhasPublicacoes';
import BloqueiosComunidade from '../screen/Comunidade/BloqueiosComunidade';
import Catalogo from '../screen/aprender/Catalogo';
import Conteudo from '../screen/aprender/Conteudo';
import PerfilProfissional from '../screen/aprender/PerfilProfissional';
import Salvos from '../screen/aprender/Salvos';
import Trilhas, { Conquistas } from '../screen/aprender/Trilhas';
import Trilha from '../screen/aprender/Trilha';
import MinhasAvaliacoes from '../screen/aprender/MinhasAvaliacoes';

const Stack = createNativeStackNavigator();

// Visitante abre todas as telas; as privadas mostram dados de exemplo (ver api/demo.js).


export function RootNavigator() {
  const { isGuest, user, isLoadingSession, sessionError, refreshSession, continueAsGuest, signOut, signedOutRoute } = useAuth();
  const { colors } = usePreferences();
  const splashConcluida = useRef(false);
  const [erroAcao, setErroAcao] = useState('');
  const [ocupadoAcao, setOcupadoAcao] = useState(false);
  const [hasOnboarded, setHasOnboarded] = useState(null);

  useEffect(() => {
    let settled = false;
    const timeoutId = setTimeout(() => {
      if (!settled) {
        settled = true;
        setHasOnboarded(false);
      }
    }, 4000);

    hasCompletedOnboarding()
      .then((value) => {
        if (!settled) {
          settled = true;
          setHasOnboarded(value);
        }
      })
      .catch(() => {
        if (!settled) {
          settled = true;
          setHasOnboarded(false);
        }
      })
      .finally(() => clearTimeout(timeoutId));

    return () => clearTimeout(timeoutId);
  }, []);

  if (hasOnboarded === null || isLoadingSession) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.wine} />
        <ScaledText style={[styles.loadingText, { color: colors.text }]}>Carregando...</ScaledText>
      </View>
    );
  }

  if (sessionError && !isGuest && !user) {
    async function tentar(acao) {
      if (ocupadoAcao) return;
      setErroAcao(''); setOcupadoAcao(true);
      try { await acao(); } catch (error) { setErroAcao('Não foi possível continuar. Tente novamente.'); }
      finally { setOcupadoAcao(false); }
    }
    return <View style={[styles.loading, { backgroundColor: colors.background }]}>
      <ScaledText style={[styles.loadingText, { color: colors.text }]}>{sessionError}</ScaledText>
      {!!erroAcao && <ScaledText style={[styles.loadingText, { color: colors.text }]}>{erroAcao}</ScaledText>}
      {ocupadoAcao && <ActivityIndicator color={colors.wine} />}
      <TouchableOpacity
        disabled={ocupadoAcao}
        style={[styles.action, { backgroundColor: colors.wine }]}
        onPress={() => tentar(() => signOut({ nextRoute: 'Login' }))}
        accessibilityRole="button"
      >
        <ScaledText style={[styles.actionText, { color: colors.onWine }]}>Entrar na conta</ScaledText>
      </TouchableOpacity>
      <TouchableOpacity disabled={ocupadoAcao} style={[styles.action, { backgroundColor: colors.wine }]} onPress={() => tentar(refreshSession)} accessibilityRole="button"><ScaledText style={[styles.actionText, { color: colors.onWine }]}>Tentar novamente</ScaledText></TouchableOpacity>
      <TouchableOpacity disabled={ocupadoAcao} style={[styles.action, { backgroundColor: colors.wine }]} onPress={() => tentar(continueAsGuest)} accessibilityRole="button"><ScaledText style={[styles.actionText, { color: colors.onWine }]}>Continuar como visitante</ScaledText></TouchableOpacity>
    </View>;
  }
  const identidade = user ? `conta:${user.codUsuario ?? user.id}` : isGuest ? 'visitante' : 'sem-sessao';
  const destino = (user || isGuest) ? 'Home' : signedOutRoute || (hasOnboarded ? 'Inicio' : 'Slide1');
  const primeiraAbertura = !splashConcluida.current;

  return (
    <NavigationContainer key={identidade}>
      <Stack.Navigator initialRouteName={primeiraAbertura ? "SplashScreen" : destino} screenOptions={{ headerShown: false }}>
        <Stack.Screen name="SplashScreen">{(props) => <SplashScreen {...props} route={{ ...props.route, params: { ...(props.route.params || {}), nextRoute: destino } }} onComplete={() => { splashConcluida.current = true; }} />}</Stack.Screen>
        <Stack.Screen name="Slide1" component={Slide1} />
        <Stack.Screen name="Slide2" component={Slide2} />
        <Stack.Screen name="Slide3" component={Slide3} />
        <Stack.Screen name="Inicio" component={Inicio} />
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="Cadastro" component={Cadastro} />
        <Stack.Screen name="EsqueciSenha" component={EsqueciSenha} />
        <Stack.Screen name="CriarNovaSenha" component={CriarNovaSenha} />
        <Stack.Screen name="Perfil" component={Perfil} />
        <Stack.Screen name="EditarPerfil" component={EditarPerfil} />
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen name="Configuracoes" component={Configuracao} />
        <Stack.Screen name="DadosPessoais" component={DadosPessoais} />
        <Stack.Screen name="Privacidade" component={Privacidade} />
        <Stack.Screen name="Aparencia" component={Aparencia} />
        <Stack.Screen name="Notificacoes" component={Notificacoes} />
        <Stack.Screen name="FiltrosInteresse" component={FiltrosInteresse} />
        <Stack.Screen name="PoliticaPrivacidade" component={PoliticaPrivacidade} />
        <Stack.Screen name="CentralAjuda" component={CentralAjuda} />
        <Stack.Screen name="FaleConosco" component={FaleConosco} />
        <Stack.Screen name="Diario" component={Diario} />
        <Stack.Screen name="MapaSUS" component={MapaSUS} />
        <Stack.Screen name="ServicosSUS" component={ServicosSUS} />
        <Stack.Screen name="Comunidade" component={Comunidade} />
        <Stack.Screen name="Publicacao" component={Publicacao} />
        <Stack.Screen name="NovaPublicacao" component={NovaPublicacao} />
        <Stack.Screen name="MinhasPublicacoes" component={MinhasPublicacoes} />
        <Stack.Screen name="BloqueiosComunidade" component={BloqueiosComunidade} />
        <Stack.Screen name="Catalogo" component={Catalogo} />
        <Stack.Screen name="Conteudo" component={Conteudo} />
        <Stack.Screen name="PerfilProfissional" component={PerfilProfissional} />
        <Stack.Screen name="Salvos" component={Salvos} />
        <Stack.Screen name="Trilhas" component={Trilhas} />
        <Stack.Screen name="Trilha" component={Trilha} />
        <Stack.Screen name="Conquistas" component={Conquistas} />
        <Stack.Screen name="MinhasAvaliacoes" component={MinhasAvaliacoes} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  action: { marginTop: 16, padding: 14, borderRadius: 12, backgroundColor: Colors.primary },
  actionText: { color: '#FFFFFF', fontSize: 15 },
  loadingText: {
    marginTop: 12,
    color: Colors.textMuted,
    fontSize: 13,
  },
});
