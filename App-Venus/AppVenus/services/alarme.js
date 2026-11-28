import { Audio } from 'expo-av';
import { mostrarNotificacaoNoApp } from './notificacaoNoApp';

/**
 * Toca o som de notificação (assets/notificacao.wav, ~1,5 s, um "ding" suave) e devolve uma função que o interrompe.
 * Nunca lança erro: se o som falhar, o aviso aparece do mesmo jeito.
 */
export async function tocarAlarme() {
  try {
    await Audio.setAudioModeAsync({ playsInSilentModeIOS: true, shouldDuckAndroid: true });
    const { sound } = await Audio.Sound.createAsync(
      require('../assets/notificacao.wav'),
      { shouldPlay: true, volume: 0.9 }
    );
    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.didJustFinish) sound.unloadAsync().catch(() => {});
    });
    return () => { sound.stopAsync().then(() => sound.unloadAsync()).catch(() => {}); };
  } catch (e) {
    console.warn('Não foi possível tocar o alarme:', e?.message || e);
    return () => {};
  }
}

/**
 * Notificação "Lembrete de remédio" dentro do próprio app (banner + som de notificação),
 * em vez do pop-up do navegador/sistema. O banner toca o som e o interrompe ao fechar.
 */
export function mostrarLembreteDeRemedio({ titulo, mensagem }) {
  mostrarNotificacaoNoApp({ titulo, mensagem, som: true });
}
