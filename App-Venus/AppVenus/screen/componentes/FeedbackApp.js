import { Text as ScaledText, TextInput as ScaledTextInput } from '../../context/ScaledText';
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../../api/api';
import { useAuth } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';

const FONT = {
  medium: 'BricolageGrotesque_500Medium',
  semibold: 'BricolageGrotesque_600SemiBold',
  bold: 'BricolageGrotesque_700Bold',
  extrabold: 'BricolageGrotesque_800ExtraBold',
};

const MENSAGENS_PRONTAS = [
  'Fácil de usar',
  'Conteúdos úteis',
  'Comunidade acolhedora',
  'Visual bonito',
  'Pode melhorar',
  'Encontrei um problema',
];

const ROTULOS_NOTA = ['', 'Muito ruim', 'Ruim', 'Mais ou menos', 'Bom', 'Ótimo'];

// Regras de exibição (guardadas no aparelho):
// - aparece ATRASO_MS depois de a pessoa entrar no app (logada ou como visitante), uma vez por abertura;
// - depois de enviar o feedback: não aparece mais;
// - se tocar em "Agora não": volta a perguntar só depois de ADIAR_ABERTURAS aberturas.
const ABERTURAS_KEY = 'venus_feedback_aberturas';
const ENVIADO_KEY = 'venus_feedback_enviado';
const ADIAR_KEY = 'venus_feedback_adiar_ate';
const ADIAR_ABERTURAS = 5;
const ATRASO_MS = 15000;

// Mostra o painel só uma vez por abertura do app, e conta a abertura uma única vez.
let jaMostrado = false;
let decisao = null;

async function devePerguntar() {
  try {
    if ((await AsyncStorage.getItem(ENVIADO_KEY)) === 'true') return { perguntar: false, primeira: false };
    const aberturas = (parseInt(await AsyncStorage.getItem(ABERTURAS_KEY), 10) || 0) + 1;
    await AsyncStorage.setItem(ABERTURAS_KEY, String(aberturas));
    const adiarAte = parseInt(await AsyncStorage.getItem(ADIAR_KEY), 10) || 0;
    return { perguntar: aberturas >= adiarAte, primeira: aberturas === 1 };
  } catch (error) {
    return { perguntar: false, primeira: false };
  }
}

async function adiarPergunta() {
  try {
    const aberturas = parseInt(await AsyncStorage.getItem(ABERTURAS_KEY), 10) || 0;
    await AsyncStorage.setItem(ADIAR_KEY, String(aberturas + ADIAR_ABERTURAS));
  } catch (error) {}
}

export default function FeedbackApp() {
  const { isLoadingSession, user, isGuest } = useAuth();
  const entrou = !!user || isGuest; // já passou do onboarding/login
  const { colors } = usePreferences();

  const [visivel, setVisivel] = useState(false);
  const [nota, setNota] = useState(0);
  const [mensagens, setMensagens] = useState([]);
  const [comentario, setComentario] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (isLoadingSession || !entrou || jaMostrado) return undefined;
    let cancelado = false;
    let timer;
    if (!decisao) decisao = devePerguntar();
    decisao.then(({ perguntar }) => {
      if (!perguntar || cancelado) return;
      // Só começa a contar quando a pessoa já está dentro do app.
      timer = setTimeout(() => {
        jaMostrado = true;
        setNota(0);
        setMensagens([]);
        setComentario('');
        setEnviado(false);
        setErro('');
        setVisivel(true);
      }, ATRASO_MS);
    });
    return () => {
      cancelado = true;
      clearTimeout(timer);
    };
  }, [isLoadingSession, entrou]);

  function dispensar() {
    setVisivel(false);
    if (!enviado) adiarPergunta();
  }

  function alternarMensagem(texto) {
    setMensagens((atual) => (atual.includes(texto) ? atual.filter((item) => item !== texto) : [...atual, texto]));
  }

  async function publicar() {
    if (!nota || enviando) return;
    setEnviando(true);
    setErro('');
    try {
      await api.post('/feedback-app', { nota, mensagens, comentario: comentario.trim() });
      setEnviado(true);
      AsyncStorage.setItem(ENVIADO_KEY, 'true').catch(() => {});
      setTimeout(() => setVisivel(false), 1600);
    } catch (error) {
      if (!error.response) {
        setErro('Sem conexão com o servidor. Verifique o endereço da API e tente novamente.');
      } else if (error.response.status === 422) {
        setErro('Confira a nota e o texto do comentário e tente novamente.');
      } else if (error.response.status === 429) {
        setErro('Muitas tentativas seguidas. Aguarde um minuto e tente de novo.');
      } else {
        const detalhe = error.response.data?.detalhe;
        setErro(`Não foi possível enviar agora (erro ${error.response.status}).${detalhe ? ` ${String(detalhe).slice(0, 280)}` : ''}`);
      }
      if (__DEV__) console.warn('Feedback do app falhou:', error.response?.data || error.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Modal visible={visivel} transparent animationType="slide" onRequestClose={dispensar}>
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <TouchableOpacity style={styles.fundo} activeOpacity={1} onPress={dispensar} accessibilityLabel="Fechar" />
        <View style={[styles.caixa, { backgroundColor: colors.card }]}>
          {enviado ? (
            <View style={styles.agradecimento}>
              <View style={[styles.logoAnel, { backgroundColor: colors.iconBg }]}>
                <Ionicons name="heart" size={34} color={colors.accent} />
              </View>
              <ScaledText style={[styles.titulo, { color: colors.text }]}>Obrigada pelo feedback!</ScaledText>
              <ScaledText style={[styles.texto, { color: colors.muted }]}>Sua opinião ajuda a Vênus a cuidar melhor de você.</ScaledText>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.conteudo}>
              <View style={styles.topo}>
                <View style={[styles.logo, { backgroundColor: colors.iconBg }]}>
                  <Ionicons name="heart" size={22} color={colors.accent} />
                </View>
                <View style={styles.topoTextos}>
                  <ScaledText style={[styles.nomeApp, { color: colors.text }]}>Vênus</ScaledText>
                  <ScaledText style={[styles.subtitulo, { color: colors.muted }]}>Avalie este app</ScaledText>
                </View>
                <TouchableOpacity onPress={dispensar} accessibilityRole="button" accessibilityLabel="Fechar" hitSlop={10}>
                  <Ionicons name="close" size={24} color={colors.muted} />
                </TouchableOpacity>
              </View>

              <ScaledText style={[styles.titulo, { color: colors.text }]}>
                Bem-vinda! Gostaria de deixar um feedback sobre o que está achando do nosso app?
              </ScaledText>

              <View style={styles.estrelas}>
                {[1, 2, 3, 4, 5].map((valor) => (
                  <TouchableOpacity
                    key={valor}
                    onPress={() => setNota(valor)}
                    accessibilityRole="button"
                    accessibilityLabel={`${valor} ${valor === 1 ? 'estrela' : 'estrelas'}`}
                    hitSlop={4}
                  >
                    <Ionicons name={valor <= nota ? 'star' : 'star-outline'} size={38} color={valor <= nota ? colors.wine : colors.border} />
                  </TouchableOpacity>
                ))}
              </View>
              <ScaledText style={[styles.rotuloNota, { color: colors.accent }]}>{ROTULOS_NOTA[nota] || ' '}</ScaledText>

              <View style={styles.chips}>
                {MENSAGENS_PRONTAS.map((texto) => {
                  const ativo = mensagens.includes(texto);
                  return (
                    <TouchableOpacity
                      key={texto}
                      onPress={() => alternarMensagem(texto)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: ativo }}
                      style={[
                        styles.chip,
                        { borderColor: ativo ? colors.wine : colors.border, backgroundColor: ativo ? colors.selectedBg : colors.card },
                      ]}
                    >
                      <ScaledText style={[styles.chipTexto, { color: ativo ? colors.accent : colors.text }]}>{texto}</ScaledText>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <ScaledTextInput
                value={comentario}
                onChangeText={setComentario}
                placeholder="Conte como foi sua experiência"
                placeholderTextColor={colors.muted}
                multiline
                maxLength={500}
                textAlignVertical="top"
                style={[styles.campo, { borderColor: colors.border, backgroundColor: colors.input, color: colors.text }]}
              />

              {!!erro && <ScaledText style={[styles.erro, { color: colors.accent }]}>{erro}</ScaledText>}

              <TouchableOpacity
                onPress={publicar}
                disabled={!nota || enviando}
                accessibilityRole="button"
                style={[styles.botao, { backgroundColor: colors.wine, opacity: nota ? 1 : 0.45 }]}
              >
                <ScaledText style={[styles.botaoTexto, { color: colors.onWine }]}>Publicar</ScaledText>
              </TouchableOpacity>

              <TouchableOpacity onPress={dispensar} accessibilityRole="button" style={styles.agora}>
                <ScaledText style={[styles.agoraTexto, { color: colors.muted }]}>Agora não</ScaledText>
              </TouchableOpacity>
            </ScrollView>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  fundo: {
    flex: 1,
  },
  caixa: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '92%',
  },
  conteudo: {
    padding: 22,
    paddingBottom: 30,
  },
  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topoTextos: {
    flex: 1,
    marginLeft: 12,
  },
  nomeApp: {
    fontFamily: FONT.extrabold,
    fontSize: 17,
  },
  subtitulo: {
    fontFamily: FONT.medium,
    fontSize: 13,
    marginTop: 1,
  },
  titulo: {
    fontFamily: FONT.bold,
    fontSize: 17,
    lineHeight: 24,
    textAlign: 'center',
  },
  texto: {
    fontFamily: FONT.medium,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
  },
  estrelas: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20,
  },
  rotuloNota: {
    fontFamily: FONT.semibold,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    minHeight: 20,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  chipTexto: {
    fontFamily: FONT.semibold,
    fontSize: 13,
  },
  campo: {
    minHeight: 84,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 16,
    fontFamily: FONT.medium,
    fontSize: 14,
  },
  erro: {
    fontFamily: FONT.semibold,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 14,
  },
  botao: {
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 18,
  },
  botaoTexto: {
    fontFamily: FONT.bold,
    fontSize: 15,
  },
  agora: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  agoraTexto: {
    fontFamily: FONT.semibold,
    fontSize: 13,
  },
  agradecimento: {
    alignItems: 'center',
    padding: 32,
  },
  logoAnel: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
});
