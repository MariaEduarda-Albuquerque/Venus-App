import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import api from '../api/api';

/**
 * Lembretes do Diário de Saúde agendados no próprio aparelho (não dependem de internet
 * na hora de tocar):
 *   - medicamentos: todo dia (ou nos dias da semana citados na frequência) no horário definido;
 *   - consultas: 1 dia antes (09:00) e 1 hora antes (se a consulta tiver horário).
 *
 * Respeita as preferências de notificação:
 *   - diarioSaude  -> lembretes de medicamentos
 *   - consulta     -> lembretes de consulta
 *
 * Só funciona em Android/iOS (na web não há agendamento local).
 */

const ORIGEM = 'venus-saude';
const CANAL = 'lembretes-saude';
const suportado = Platform.OS === 'ios' || Platform.OS === 'android';

if (suportado) {
  Notifications.setNotificationHandler({
    // Com o app aberto, quem mostra o aviso (e toca o som) é o banner <NotificacaoNoApp />,
    // então o sistema não duplica. Com o app fechado, o sistema mostra a notificação normalmente.
    handleNotification: async () => ({
      shouldShowAlert: false,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

const semAcento = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// 1 = domingo ... 7 = sábado (padrão do expo-notifications)
const DIAS_SEMANA = [
  ['domingo', 1], ['segunda', 2], ['terca', 3], ['quarta', 4], ['quinta', 5], ['sexta', 6], ['sabado', 7],
];

function diasDaSemana(frequencia) {
  const texto = semAcento(frequencia);
  return DIAS_SEMANA.filter(([nome]) => texto.includes(nome)).map(([, dia]) => dia);
}

function dataLocal(iso, hora = 0, minuto = 0) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), hora, minuto, 0, 0);
}

async function garantirPermissao() {
  const atual = await Notifications.getPermissionsAsync();
  if (atual.granted) return true;
  if (atual.canAskAgain === false) return false;
  const nova = await Notifications.requestPermissionsAsync();
  return !!nova.granted;
}

async function garantirCanal() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CANAL, {
    name: 'Lembretes de saúde',
    importance: Notifications.AndroidImportance.HIGH,
  });
}

const comCanal = (trigger) => (Platform.OS === 'android' ? { ...trigger, channelId: CANAL } : trigger);

/** Pede (se ainda não foi concedida) a permissão de notificações. Devolve true se há permissão. */
export async function solicitarPermissaoNotificacoes() {
  if (!suportado) return false;
  try { return await garantirPermissao(); } catch (e) { return false; }
}

/** Cancela só os lembretes criados por este serviço. */
export async function cancelarLembretes() {
  if (!suportado) return;
  try {
    const agendadas = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(
      agendadas
        .filter((n) => n.content?.data?.origem === ORIGEM)
        .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier))
    );
  } catch (e) { /* sem agendamentos para limpar */ }
}

/**
 * Recria todos os lembretes a partir dos dados do diário e das preferências.
 * É chamado sempre que os dados ou as preferências mudam, então nunca fica lembrete velho.
 */
export async function sincronizarLembretes({ medicamentos = [], consultas = [] }, preferenciasNotificacao = {}) {
  if (!suportado) return;
  try {
    await cancelarLembretes();

    const agora = new Date();
    const itens = []; // { content, trigger }

    if (preferenciasNotificacao.diarioSaude) {
      for (const m of medicamentos) {
        if (!m.lembreteMedicamento || !m.horarioMedicamento) continue;
        const [h, min] = String(m.horarioMedicamento).split(':').map(Number);
        if (!Number.isInteger(h) || !Number.isInteger(min)) continue;

        const content = {
          title: 'Hora do remédio',
          body: [m.nomeMedicamento, m.dosagemMedicamento].filter(Boolean).join(' · '),
          sound: true,
          data: { origem: ORIGEM, tipo: 'medicamento', id: m.codMedicamento },
        };
        const dias = diasDaSemana(m.frequenciaMedicamento);
        if (dias.length) {
          dias.forEach((weekday) => itens.push({ content, trigger: { weekday, hour: h, minute: min, repeats: true } }));
        } else {
          itens.push({ content, trigger: { hour: h, minute: min, repeats: true } });
        }
      }
    }

    if (preferenciasNotificacao.consulta) {
      for (const c of consultas) {
        const [h, min] = c.horaConsulta ? String(c.horaConsulta).split(':').map(Number) : [null, null];
        const temHora = Number.isInteger(h) && Number.isInteger(min);
        const consultaEm = dataLocal(c.dataConsulta, temHora ? h : 0, temHora ? min : 0);
        if (!consultaEm) continue;

        const resumo = [c.especialidadeConsulta, c.profissionalConsulta].filter(Boolean).join(' · ');
        const local = c.localConsulta ? ` — ${c.localConsulta}` : '';
        const dados = { origem: ORIGEM, tipo: 'consulta', id: c.codConsulta };

        const umDiaAntes = dataLocal(c.dataConsulta, 9, 0);
        umDiaAntes.setDate(umDiaAntes.getDate() - 1);
        itens.push({
          content: { title: 'Consulta amanhã', body: `${resumo}${local}`, sound: true, data: dados },
          trigger: { date: umDiaAntes },
        });

        const umaHoraAntes = temHora ? new Date(consultaEm.getTime() - 60 * 60 * 1000) : dataLocal(c.dataConsulta, 8, 0);
        itens.push({
          content: {
            title: temHora ? 'Consulta em 1 hora' : 'Você tem consulta hoje',
            body: `${resumo}${local}`,
            sound: true,
            data: dados,
          },
          trigger: { date: umaHoraAntes },
        });
      }
    }

    // só agenda datas futuras (os gatilhos "repeats" não têm data)
    const validos = itens.filter(({ trigger }) => !trigger.date || trigger.date.getTime() > agora.getTime());
    if (!validos.length) return;

    if (!(await garantirPermissao())) return;
    await garantirCanal();

    for (const { content, trigger } of validos) {
      await Notifications.scheduleNotificationAsync({ content, trigger: comCanal(trigger) });
    }
  } catch (e) {
    // Lembrete é um extra: nunca pode derrubar a tela.
    console.warn('Não foi possível agendar os lembretes:', e?.message || e);
  }
}

/** Busca o diário no servidor e recria os lembretes (usado ao abrir o app e ao mudar preferências). */
export async function atualizarLembretesDoServidor(preferenciasNotificacao) {
  if (!suportado) return;
  try {
    const { data } = await api.get('/saude');
    // A API responde { data: { medicamentos: [{ id, nome, dosagem, frequencia, horario, lembrete }] } }.
    const saude = data?.data ?? data ?? {};
    await sincronizarLembretes(
      {
        medicamentos: (saude.medicamentos || []).map((m) => ({
          codMedicamento: m.id,
          nomeMedicamento: m.nome,
          dosagemMedicamento: m.dosagem,
          frequenciaMedicamento: m.frequencia,
          horarioMedicamento: m.horario,
          lembreteMedicamento: m.lembrete,
        })),
        consultas: [],
      },
      preferenciasNotificacao
    );
  } catch (e) { /* sem internet: mantém os lembretes já agendados */ }
}
