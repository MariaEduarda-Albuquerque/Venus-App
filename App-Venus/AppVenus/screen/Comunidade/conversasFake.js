// Conversas de exemplo (fictícias) entre a usuária e outras mulheres da comunidade.
// Ficam só na memória do app: servem para mostrar o fluxo enquanto o backend de mensagens não existe.
// Troque por chamadas à API (ver MensagensController) quando for ligar de verdade.

export const hhmm = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
export const novoId = () => `${Date.now()}${Math.floor(Math.random() * 1e6)}`;

export const RESPOSTAS_FAKE = [
  'Entendi, obrigada por me contar 💛',
  'Também já passei por isso. Você não está sozinha!',
  'Vale passar na UBS mais perto, o atendimento é de graça.',
  'Estou aqui se quiser falar mais 🌷',
  'Que bom que você teve coragem de falar sobre isso.',
];

const CONVERSAS_INICIAIS = () => ([
  {
    id: 'mar', nome: 'Mar Fernandez', tema: 'duvidas', topico: 'Dúvidas', online: true, naoLidas: 2, hora: '2 min',
    mensagens: [
      { id: 'm1', de: 'outra', texto: 'Oi! Vi seu post sobre cólica na Comunidade 💛', hora: '14:02' },
      { id: 'm2', de: 'eu', texto: 'Oi Mar! O remédio parou de fazer efeito, tô sem saber o que fazer', hora: '14:03' },
      { id: 'm3', de: 'outra', texto: 'Tenta compressa morna na barriga e chá de gengibre. Me ajudou muito!', hora: '14:05' },
      { id: 'm4', de: 'outra', texto: 'E se a dor for muito forte, vale passar na UBS. É de graça 💗', hora: '14:05' },
    ],
  },
  {
    id: 'joana', nome: 'Joana', tema: 'gravidez', topico: 'Gravidez', online: true, naoLidas: 0, hora: 'ontem',
    mensagens: [
      { id: 'j1', de: 'eu', texto: 'Joana, como foi o pré-natal pelo SUS?', hora: '18:20' },
      { id: 'j2', de: 'outra', texto: 'Foi tranquilo! Levei RG e cartão do SUS e já saí com os exames pedidos.', hora: '18:31' },
      { id: 'j3', de: 'eu', texto: 'Obrigada! Vou marcar amanhã 🥰', hora: '18:32' },
    ],
  },
]);

let conversas = CONVERSAS_INICIAIS();

export const listarConversas = () => conversas;

export const idDaAutora = (nome) => `autora:${String(nome || 'Anônima').trim().toLowerCase()}`;

/** Devolve a conversa pelo id; se não existir, cria uma nova com a mulher indicada. */
export function obterConversa({ id, nome = 'Anônima', topico } = {}) {
  const existente = conversas.find((c) => c.id === id) || conversas.find((c) => c.id === idDaAutora(nome));
  if (existente) return existente;
  const nova = {
    id: idDaAutora(nome), nome, topico: topico || '', online: true, naoLidas: 0, hora: 'agora',
    mensagens: [{ id: novoId(), de: 'outra', texto: `Oi! Que bom te ver por aqui 💛 Pode falar, tô aqui.`, hora: hhmm() }],
  };
  conversas = [nova, ...conversas];
  return nova;
}

export function adicionarMensagem(id, mensagem) {
  conversas = conversas.map((c) => (c.id === id
    ? { ...c, hora: 'agora', mensagens: [...c.mensagens, mensagem] }
    : c));
}

export function marcarComoLida(id) {
  conversas = conversas.map((c) => (c.id === id ? { ...c, naoLidas: 0 } : c));
}

export function apagarConversa(id) {
  conversas = conversas.filter((c) => c.id !== id);
}

const CORES_AVATAR = ['#F4A6B7', '#E9C9A0', '#C9B8F0', '#A8DDBF', '#F6CC8A', '#9DD0EC'];
export function corDoAvatar(nome = '') {
  let soma = 0;
  for (let i = 0; i < nome.length; i += 1) soma += nome.charCodeAt(i);
  return CORES_AVATAR[soma % CORES_AVATAR.length];
}
