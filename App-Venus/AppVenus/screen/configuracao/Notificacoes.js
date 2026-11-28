import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { usePreferences } from '../../context/PreferencesContext';
import { mostrarLembreteDeRemedio } from '../../services/alarme';
import { solicitarPermissaoNotificacoes } from '../../services/lembretes';
import { SafeAreaView, ScrollView, StyleSheet } from 'react-native';
import {
  Card,
  COLORS,
  ScreenHeader,
  Section,
  ToggleRow,
  useConfigFonts,
} from './ConfigUI';

const TEXTS = {
  'pt-BR': {
    atendimento: 'Atendimento',
    comunidade: 'Comunidade',
    saude: 'Saúde',
    especialistas: 'Avisos de especialistas',
    consulta: 'Lembrete de consulta agendada',
    diarioAtendimento: 'Lembretes do diário de saúde',
    respostas: 'Respostas às minhas publicações',
    atividade: 'Atividade na comunidade',
    diarioSaude: 'Lembretes do Diário de Saúde',
    diarioSaudeSub: 'Avisa na hora dos seus medicamentos',
    consultaSub: '1 dia e 1 hora antes',
    campanhas: 'Campanhas e conteúdos novos',
    campanhaTitulo: 'Campanhas e conteúdos novos',
    campanhaMensagem: 'Pronto! Vamos avisar aqui quando uma campanha ou um conteúdo novo for publicado.\n\n(Prévia: é assim que o aviso vai aparecer.)',
    lembreteTitulo: 'Lembrete de remédio',
    lembreteMensagem: 'Está na hora de tomar o seu remédio.\n\n(Prévia: é assim que você será avisada nos horários que cadastrar no Diário de Saúde.)',
  },
  es: {
    atendimento: 'Atención',
    comunidade: 'Comunidad',
    saude: 'Salud',
    especialistas: 'Avisos de especialistas',
    consulta: 'Recordatorio de consulta programada',
    diarioAtendimento: 'Recordatorios del diario de salud',
    respostas: 'Respuestas a mis publicaciones',
    atividade: 'Actividad en la comunidad',
    diarioSaude: 'Recordatorios del Diario de Salud',
    diarioSaudeSub: 'Avisa a la hora de tus medicamentos',
    consultaSub: '1 día y 1 hora antes',
    campanhas: 'Campañas y contenido nuevo',
    campanhaTitulo: 'Campañas y contenido nuevo',
    campanhaMensagem: '¡Listo! Te avisaremos aquí cuando se publique una campaña o un contenido nuevo.\n\n(Vista previa: así aparecerá el aviso.)',
    lembreteTitulo: 'Recordatorio de medicamento',
    lembreteMensagem: 'Es hora de tomar tu medicamento.\n\n(Vista previa: así te avisaremos en los horarios que registres en el Diario de Salud.)',
  },
  en: {
    atendimento: 'Care',
    comunidade: 'Community',
    saude: 'Health',
    especialistas: 'Notices from specialists',
    consulta: 'Scheduled appointment reminder',
    diarioAtendimento: 'Health journal reminders',
    respostas: 'Replies to my posts',
    atividade: 'Community activity',
    diarioSaude: 'Health Journal reminders',
    diarioSaudeSub: 'Alerts at your medication times',
    consultaSub: '1 day and 1 hour before',
    campanhas: 'Campaigns and new content',
    campanhaTitulo: 'Campaigns and new content',
    campanhaMensagem: 'All set! We will let you know here when a new campaign or piece of content is published.\n\n(Preview: this is how the alert will look.)',
    lembreteTitulo: 'Medication reminder',
    lembreteMensagem: 'It is time to take your medication.\n\n(Preview: this is how you will be alerted at the times you set in the Health Journal.)',
  },
};

export default function Notificacoes({ onVoltar }) {
  const fontsLoaded = useConfigFonts();
  const { preferences, updatePreferences, colors } = usePreferences();
  const strings = TEXTS[preferences.idiomaUsuario || 'pt-BR'] || TEXTS['pt-BR'];
  const [valores, setValores] = useState(preferences.preferenciasNotificacaoUsuario || {});
  useEffect(() => setValores(preferences.preferenciasNotificacaoUsuario || {}), [preferences.preferenciasNotificacaoUsuario]);
  async function alterar(chave, valor) {
    const novos = { ...valores, [chave]: valor };
    setValores(novos);
    try {
      await updatePreferences({ preferenciasNotificacaoUsuario: novos });
      if (chave === 'diarioSaude' && valor) {
        await solicitarPermissaoNotificacoes();
        mostrarLembreteDeRemedio({ titulo: strings.lembreteTitulo, mensagem: strings.lembreteMensagem });
      }
      if (chave === 'campanhas' && valor) {
        await solicitarPermissaoNotificacoes();
        mostrarLembreteDeRemedio({ titulo: strings.campanhaTitulo, mensagem: strings.campanhaMensagem });
      }
    }
    catch (error) { Alert.alert('Erro ao salvar', error.response?.data?.message || 'Não foi possível salvar esta preferência.'); }
  }

  if (!fontsLoaded) return null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Notificações" onBack={onVoltar} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Section title={strings.comunidade}>
          <Card>
            <ToggleRow
              isFirst
              label={strings.respostas}
              value={!!valores.respostas}
              onValueChange={(v) => alterar('respostas', v)}
            />
            <ToggleRow
              label={strings.atividade}
              value={!!valores.atividade}
              onValueChange={(v) => alterar('atividade', v)}
            />
          </Card>
        </Section>

        <Section title={strings.saude}>
          <Card>
            <ToggleRow
              isFirst
              label={strings.diarioSaude}
              subtitle={strings.diarioSaudeSub}
              value={!!valores.diarioSaude}
              onValueChange={(v) => alterar('diarioSaude', v)}
            />
            <ToggleRow
              label={strings.campanhas}
              value={!!valores.campanhas}
              onValueChange={(v) => alterar('campanhas', v)}
            />
          </Card>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 40,
  },
});
