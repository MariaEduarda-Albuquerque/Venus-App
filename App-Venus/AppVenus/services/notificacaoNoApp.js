/**
 * Ponte simples entre quem dispara um aviso (configurações, lembretes agendados…) e o banner
 * <NotificacaoNoApp /> montado no App.js. Assim o aviso aparece DENTRO do app (e não no pop-up
 * do navegador "localhost diz…"), com o som de notificação.
 */
const ouvintes = new Set();
const pendentes = [];

/** O banner chama isto ao montar; devolve a função que cancela a inscrição. */
export function assinarNotificacoesNoApp(ouvinte) {
  ouvintes.add(ouvinte);
  while (pendentes.length) ouvinte(pendentes.shift()); // avisos disparados antes do banner montar
  return () => ouvintes.delete(ouvinte);
}

/** Mostra uma notificação dentro do app. `som: false` desliga o som. */
export function mostrarNotificacaoNoApp({ titulo, mensagem, som = true }) {
  const item = { id: `${Date.now()}-${Math.random()}`, titulo, mensagem, som };
  if (!ouvintes.size) { pendentes.push(item); return; }
  ouvintes.forEach((ouvinte) => ouvinte(item));
}
