import { Text as ScaledText } from '../../context/ScaledText';
import { SafeAreaView, ScrollView, StyleSheet } from 'react-native';
import { usePreferences } from '../../context/PreferencesContext';
import { useModalConfirmacao } from '../themes/ModalConfirmacao';
import { Card, COLORS, FONT, Row, ScreenHeader, Section, ToggleRow, useConfigFonts } from './ConfigUI';

// Valores originais das opções desta tela (usados em "Restaurar padrões")
const PADROES_CONVERSA = {
  respostasRapidasUsuario: true,
  indicadorDigitandoUsuario: true,
  confirmacaoLeituraUsuario: true,
  reacoesMensagemUsuario: true,
};

const TEXTS = {
  'pt-BR': {
    titulo: 'Configurações de conversa',
    secao: 'Aparência da conversa',
    coracoes: 'Corações flutuantes',
    coracoesSub: 'Mostra corações subindo suavemente ao fundo das conversas',
    secaoRespostas: 'Mensagens',
    respostas: 'Respostas rápidas',
    respostasSub: 'Mostra sugestões como “Obrigada 💛” acima do campo de mensagem',
    reacoes: 'Reações às mensagens',
    reacoesSub: 'Permite segurar uma mensagem para reagir com um emoji',
    secaoPrivacidade: 'Atividade na conversa',
    digitando: 'Indicador de digitação',
    digitandoSub: 'Mostra “digitando…” quando a outra pessoa está escrevendo',
    leitura: 'Confirmação de leitura',
    leituraSub: 'Mostra o check duplo quando suas mensagens são lidas',
    secaoAcoes: 'Ações',
    restaurar: 'Restaurar padrões da conversa',
    restaurarSub: 'Volta todas as opções desta tela ao original',
    restaurarTitulo: 'Restaurar padrões?',
    restaurarMensagem: 'Todas as opções de conversa voltam para como eram no início.',
    restaurarConfirmar: 'Restaurar',
    restaurado: 'Pronto',
    restauradoMensagem: 'As opções de conversa foram restauradas.',
    cancelar: 'Cancelar',
    ok: 'OK',
    nota: 'Essas escolhas ficam salvas neste aparelho e valem para todas as suas conversas.',
  },
  es: {
    titulo: 'Configuración de conversaciones',
    secao: 'Apariencia de la conversación',
    coracoes: 'Corazones flotantes',
    coracoesSub: 'Muestra corazones subiendo suavemente al fondo de las conversaciones',
    secaoRespostas: 'Mensajes',
    respostas: 'Respuestas rápidas',
    respostasSub: 'Muestra sugerencias como “Gracias 💛” sobre el campo de mensaje',
    reacoes: 'Reacciones a los mensajes',
    reacoesSub: 'Permite mantener pulsado un mensaje para reaccionar con un emoji',
    secaoPrivacidade: 'Actividad en la conversación',
    digitando: 'Indicador de escritura',
    digitandoSub: 'Muestra “escribiendo…” cuando la otra persona está escribiendo',
    leitura: 'Confirmación de lectura',
    leituraSub: 'Muestra el doble check cuando tus mensajes son leídos',
    secaoAcoes: 'Acciones',
    restaurar: 'Restablecer valores de la conversación',
    restaurarSub: 'Devuelve todas las opciones de esta pantalla al original',
    restaurarTitulo: '¿Restablecer valores?',
    restaurarMensagem: 'Todas las opciones de conversación vuelven a como estaban al inicio.',
    restaurarConfirmar: 'Restablecer',
    restaurado: 'Listo',
    restauradoMensagem: 'Las opciones de conversación fueron restablecidas.',
    cancelar: 'Cancelar',
    ok: 'OK',
    nota: 'Estas opciones se guardan en este dispositivo y valen para todas tus conversaciones.',
  },
  en: {
    titulo: 'Conversation settings',
    secao: 'Conversation appearance',
    coracoes: 'Floating hearts',
    coracoesSub: 'Shows hearts gently floating up in the background of conversations',
    secaoRespostas: 'Messages',
    respostas: 'Quick replies',
    respostasSub: 'Shows suggestions like “Thank you 💛” above the message field',
    reacoes: 'Message reactions',
    reacoesSub: 'Lets you press and hold a message to react with an emoji',
    secaoPrivacidade: 'Conversation activity',
    digitando: 'Typing indicator',
    digitandoSub: 'Shows “typing…” when the other person is writing',
    leitura: 'Read receipts',
    leituraSub: 'Shows the double check when your messages are read',
    secaoAcoes: 'Actions',
    restaurar: 'Restore conversation defaults',
    restaurarSub: 'Sets every option on this screen back to the original',
    restaurarTitulo: 'Restore defaults?',
    restaurarMensagem: 'All conversation options go back to how they were at the start.',
    restaurarConfirmar: 'Restore',
    restaurado: 'Done',
    restauradoMensagem: 'Conversation options were restored.',
    cancelar: 'Cancel',
    ok: 'OK',
    nota: 'These choices are saved on this device and apply to all your conversations.',
  },
};

export default function ConfiguracoesConversa() {
  const { colors, preferences, updatePreferences } = usePreferences();
  const { modal, mostrarModal } = useModalConfirmacao();
  const fontsLoaded = useConfigFonts();
  const strings = TEXTS[preferences.idiomaUsuario || 'pt-BR'] || TEXTS['pt-BR'];

  if (!fontsLoaded) return null;

  // pede confirmação antes de voltar tudo ao original
  function confirmarRestaurar() {
    mostrarModal({
      tipo: 'confirmar',
      titulo: strings.restaurarTitulo,
      mensagem: strings.restaurarMensagem,
      textoConfirmar: strings.restaurarConfirmar,
      textoCancelar: strings.cancelar,
      onConfirmar: async () => {
        await updatePreferences(PADROES_CONVERSA);
        mostrarModal({ tipo: 'sucesso', titulo: strings.restaurado, mensagem: strings.restauradoMensagem, textoConfirmar: strings.ok });
      },
    });
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader title={strings.titulo} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Section title={strings.secaoRespostas}>
          <Card>
            <ToggleRow
              isFirst
              label={strings.respostas}
              subtitle={strings.respostasSub}
              value={preferences.respostasRapidasUsuario !== false}
              onValueChange={(v) => updatePreferences({ respostasRapidasUsuario: v })}
            />
            <ToggleRow
              label={strings.reacoes}
              subtitle={strings.reacoesSub}
              value={preferences.reacoesMensagemUsuario !== false}
              onValueChange={(v) => updatePreferences({ reacoesMensagemUsuario: v })}
            />
          </Card>
        </Section>

        <Section title={strings.secaoPrivacidade}>
          <Card>
            <ToggleRow
              isFirst
              label={strings.digitando}
              subtitle={strings.digitandoSub}
              value={preferences.indicadorDigitandoUsuario !== false}
              onValueChange={(v) => updatePreferences({ indicadorDigitandoUsuario: v })}
            />
            <ToggleRow
              label={strings.leitura}
              subtitle={strings.leituraSub}
              value={preferences.confirmacaoLeituraUsuario !== false}
              onValueChange={(v) => updatePreferences({ confirmacaoLeituraUsuario: v })}
            />
          </Card>
        </Section>

        <Section title={strings.secaoAcoes}>
          <Card>
            <Row
              isFirst
              icon="refresh-outline"
              label={strings.restaurar}
              subtitle={strings.restaurarSub}
              onPress={confirmarRestaurar}
            />
          </Card>
        </Section>

        <ScaledText style={[styles.note, { color: colors.muted }]}>{strings.nota}</ScaledText>
      </ScrollView>

      {modal}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 40 },
  note: { fontSize: 12, fontFamily: FONT.regular, lineHeight: 18, paddingHorizontal: 4 },
});
