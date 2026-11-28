// Modo demonstração do visitante.
//
// Quem entra sem login vê todas as telas preenchidas com dados FICTÍCIOS.
// Nada aqui chama a API: o api.js usa este arquivo só quando não há token E a
// sessão é de visitante. As rotas privadas do backend continuam exigindo login.
// Qualquer gravação (POST/PUT/DELETE) é recusada com o aviso AVISO_DEMO.

export const AVISO_DEMO = 'Modo demonstração: entre na sua conta para salvar ou alterar dados.';

export const USUARIO_DEMO = {
  id: 999999,
  codUsuario: 999999,
  nomeUsuario: 'Visitante',
  apelidoUsuario: 'Visitante',
  emailUsuario: 'visitante@exemplo.com',
  dataNascimentoUsuario: '1995-05-15',
  cpfUsuario: null,
  cidadeUsuario: 'São Paulo',
  ufUsuario: 'SP',
  bioUsuario: 'Perfil de demonstração. Entre na sua conta para ver os seus dados.',
  fotoPerfilUsuario: null,
};

const dia = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  const p = (v) => String(v).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const quando = (n, hora = '10:00') => `${dia(n)}T${hora}:00`;
const pagina = (itens, params = {}) => {
  const limite = Number(params.porPagina) || itens.length;
  return { itens: itens.slice(0, limite), pagina: 1, ultimaPagina: 1, total: itens.length };
};

/* ---------------- conteúdos (ids 900001+ nunca existem no banco real) ---------------- */

const CONTEUDOS = [
  {
    id: 900001, tipo: 'artigo', categoria: 'Ciclo menstrual', tempoLeituraMinutos: 4,
    titulo: 'Entendendo o seu ciclo menstrual',
    resumo: 'Conteúdo de exemplo sobre as fases do ciclo e como acompanhá-lo no dia a dia.',
    corpo: 'Este é um conteúdo de exemplo, exibido no modo demonstração.\n\nO ciclo menstrual passa por fases diferentes, e cada pessoa tem o seu ritmo. Anotar as datas de início ajuda a perceber padrões e a conversar melhor com a sua profissional de saúde.\n\nEntre na sua conta para ver os conteúdos reais e salvar os seus favoritos.',
  },
  {
    id: 900002, tipo: 'artigo', categoria: 'Prevenção', tempoLeituraMinutos: 3,
    titulo: 'Por que manter os exames em dia',
    resumo: 'Exemplo de conteúdo sobre a rotina de consultas e exames preventivos.',
    corpo: 'Conteúdo de exemplo do modo demonstração.\n\nManter consultas e exames preventivos em dia é uma forma de cuidar da saúde. Converse com uma profissional para saber o que faz sentido no seu caso.',
  },
  {
    id: 900003, tipo: 'infografico', categoria: 'Direitos', tempoLeituraMinutos: 2,
    titulo: 'Seus direitos na saúde pública',
    resumo: 'Exemplo de infográfico sobre atendimento e direitos no SUS.',
    corpo: 'Conteúdo de exemplo do modo demonstração.',
  },
  {
    id: 900004, tipo: 'video', categoria: 'Bem-estar', tempoLeituraMinutos: 5,
    titulo: 'Autocuidado na rotina',
    resumo: 'Exemplo de vídeo com ideias simples de autocuidado.',
    corpo: 'Conteúdo de exemplo do modo demonstração.',
  },
].map((c, i) => ({
  capa: null, profissional: null, fontes: [], arquivo: null, videoUrl: null,
  media: 4.5 - i * 0.2, quantidadeAvaliacoes: 12 + i * 5, recomendado: i < 2,
  publicadoEm: quando(-10 - i * 7), visualizacoes: 120 + i * 40, salvo: false, minhaAvaliacao: null,
  ...c,
}));

const conteudoPorId = (id) => CONTEUDOS.find((c) => c.id === Number(id));

/* ---------------- trilhas ---------------- */

const trilhaResumo = (id, titulo, descricao, categoria, ids, concluidosIds) => ({
  id, titulo, descricao, categoria,
  totalConteudos: ids.length,
  concluidos: concluidosIds.length,
  progresso: Math.round((concluidosIds.length / ids.length) * 100),
  concluida: concluidosIds.length === ids.length,
  conteudos: ids.map((cid) => ({ ...conteudoPorId(cid), concluido: concluidosIds.includes(cid) })),
});
const TRILHAS = [
  trilhaResumo(900101, 'Primeiros passos no autocuidado', 'Trilha de exemplo com conteúdos para começar.', 'Bem-estar', [900001, 900002], [900001]),
  trilhaResumo(900102, 'Conhecendo seus direitos', 'Trilha de exemplo sobre atendimento e direitos.', 'Direitos', [900003, 900004], [900003, 900004]),
];

/* ---------------- comunidade ---------------- */

const PUBLICACOES = [
  { id: 900201, texto: 'Alguém mais sente que anotar o humor todo dia ajuda a entender o próprio ciclo? Comecei esta semana e já percebi algumas coisas. (Publicação de exemplo)', autor: { nome: 'Participante exemplo', foto: null }, anonima: false, categoria: 'Ciclo menstrual', quantidadeApoios: 14, quantidadeComentarios: 2, publicadoEm: quando(-1, '08:20') },
  { id: 900202, texto: 'Marquei meu primeiro exame preventivo depois de muito tempo adiando. Estava nervosa, mas deu tudo certo. (Publicação de exemplo)', autor: null, anonima: true, categoria: 'Prevenção', quantidadeApoios: 31, quantidadeComentarios: 1, publicadoEm: quando(-2, '19:45') },
  { id: 900203, texto: 'Dicas de rotina para quem está começando a usar um novo método contraceptivo? (Publicação de exemplo)', autor: { nome: 'Outra participante', foto: null }, anonima: false, categoria: 'Saúde', quantidadeApoios: 9, quantidadeComentarios: 0, publicadoEm: quando(-4, '14:05') },
  { id: 900204, texto: 'Vocês conhecem alguma unidade de saúde acolhedora na região? Procuro indicação. (Publicação de exemplo)', autor: null, anonima: true, categoria: 'Saúde', quantidadeApoios: 5, quantidadeComentarios: 1, publicadoEm: quando(-6, '11:30') },
].map((p) => ({ apoiadoPorMim: false, ...p }));

const COMENTARIOS = [
  { id: 900301, publicacaoId: 900201, texto: 'Comigo também! O diário ajuda muito. (Comentário de exemplo)', autor: { nome: 'Participante exemplo', foto: null }, anonima: false, publicadoEm: quando(-1, '09:10') },
  { id: 900302, publicacaoId: 900201, texto: 'Vou testar essa ideia, obrigada por compartilhar. (Comentário de exemplo)', autor: null, anonima: true, publicadoEm: quando(-1, '10:40') },
  { id: 900303, publicacaoId: 900202, texto: 'Parabéns pelo passo! (Comentário de exemplo)', autor: null, anonima: true, publicadoEm: quando(-2, '20:15') },
  { id: 900304, publicacaoId: 900204, texto: 'Pergunte na sua UBS de referência. (Comentário de exemplo)', autor: { nome: 'Participante exemplo', foto: null }, anonima: false, publicadoEm: quando(-6, '12:00') },
];

/* ---------------- saúde, diário e ciclo ---------------- */

const SAUDE = {
  exames: [
    { id: 900501, nome: 'Papanicolau', tipo: 'Papanicolau', data: dia(-40), situacao: 'Normal', observacao: 'Registro de exemplo.' },
    { id: 900502, nome: 'Teste de IST', tipo: 'Teste de IST', data: dia(15), situacao: 'Aguardando', observacao: '' },
  ],
  vacinas: [
    { id: 900511, nome: 'HPV', dose: '2ª dose', data: dia(-120), local: 'UBS exemplo' },
    { id: 900512, nome: 'Hepatite B', dose: 'Reforço', data: dia(-300), local: 'UBS exemplo' },
  ],
  medicamentos: [
    { id: 900521, nome: 'Medicamento de exemplo', tipo: 'Medicamento', dosagem: '1 comprimido', frequencia: 'Diária', horario: '21:00', lembrete: false, tomadas: [] },
  ],
};

const DIARIO = [
  { codEntrada: 900601, dataRegistro: `${dia(-1)} 21:10:00`, humor: 'bom', influencias: ['Sono', 'Amizades'], textoDiario: 'Anotação de exemplo: dia tranquilo, dormi bem e conversei com amigas.' },
  { codEntrada: 900602, dataRegistro: `${dia(-3)} 18:40:00`, humor: 'neutro', influencias: ['Trabalho'], textoDiario: 'Anotação de exemplo: dia corrido, mas deu para fazer uma pausa.' },
  { codEntrada: 900603, dataRegistro: `${dia(-6)} 08:15:00`, humor: 'otimo', influencias: ['Corpo', 'Família'], textoDiario: 'Anotação de exemplo: acordei com energia.' },
];

export const CICLOS_DEMO = [dia(-58), dia(-30), dia(-2)];

/* ---------------- roteamento ---------------- */

const CONTEUDO_DEMO = /^conteudos\/(9\d{5})(\/visualizacao)?$/;
const PRIVADA = /^(me$|usuario\/|salvos|minhas-avaliacoes|trilhas|conquistas|comunidade\/|saude|diario|ciclo)/;
const PRIVADA_CONTEUDO = /^conteudos\/\d+\/(avaliacao|denuncia|salvo)$/;

const clone = (v) => JSON.parse(JSON.stringify(v));

// Devolve { data } (sucesso), { erro } (recusa) ou null (não é rota de demonstração).
export function responderDemo(metodo, url, params = {}) {
  const caminho = String(url || '').split('?')[0].replace(/^\/+|\/+$/g, '');
  const get = String(metodo || 'get').toLowerCase() === 'get';
  const p = params || {};

  const conteudo = caminho.match(CONTEUDO_DEMO);
  if (conteudo) {
    const item = conteudoPorId(conteudo[1]);
    if (!item) return { erro: 'Conteúdo não encontrado.' };
    if (conteudo[2]) return get ? { erro: AVISO_DEMO } : { data: { visualizacoes: item.visualizacoes + 1 } };
    return get ? { data: clone(item) } : { erro: AVISO_DEMO };
  }

  if (!PRIVADA.test(caminho) && !PRIVADA_CONTEUDO.test(caminho)) return null;
  if (!get) return { erro: AVISO_DEMO };

  let m;
  if (caminho === 'me') return { data: { usuario: clone(USUARIO_DEMO) } };
  if (/^usuario\/[^/]+$/.test(caminho)) return { data: { ...clone(USUARIO_DEMO), usuario: clone(USUARIO_DEMO) } };

  if (caminho === 'salvos') return { data: pagina(clone(CONTEUDOS.slice(0, 2).map((c) => ({ ...c, salvo: true }))), p) };
  if (caminho === 'minhas-avaliacoes') {
    return { data: pagina(clone([{ ...CONTEUDOS[0], minhaAvaliacao: { nota: 5, comentario: 'Avaliação de exemplo.' }, avaliadoEm: quando(-3) }]), p) };
  }
  if (caminho === 'trilhas') return { data: pagina(clone(TRILHAS.map(({ conteudos, ...resumo }) => resumo)), p) };
  if ((m = caminho.match(/^trilhas\/(\d+)$/))) {
    const t = TRILHAS.find((x) => x.id === Number(m[1]));
    return t ? { data: clone(t) } : { erro: 'Trilha não encontrada.' };
  }
  if (caminho === 'conquistas') {
    return { data: pagina([{ id: 900111, titulo: 'Conhecendo seus direitos', descricao: 'Conquista de exemplo por concluir uma trilha.', conquistadoEm: quando(-5), trilhaId: 900102 }], p) };
  }

  if (caminho === 'comunidade/publicacoes') {
    const busca = String(p.busca || '').toLowerCase();
    let lista = PUBLICACOES.filter((x) => !busca || x.texto.toLowerCase().includes(busca));
    if (p.ordenacao === 'apoios') lista = [...lista].sort((a, b) => b.quantidadeApoios - a.quantidadeApoios);
    return { data: pagina(clone(lista), { porPagina: 50 }) };
  }
  if (caminho === 'comunidade/minhas-publicacoes') {
    return { data: pagina(clone([{ id: 900211, texto: 'Esta é uma publicação de exemplo no seu perfil.', autor: { nome: USUARIO_DEMO.nomeUsuario, foto: null }, anonima: false, categoria: 'Saúde', quantidadeApoios: 3, apoiadoPorMim: false, quantidadeComentarios: 0, publicadoEm: quando(-2) }]), p) };
  }
  if (caminho === 'comunidade/bloqueios') return { data: pagina([{ id: 900221, nome: 'Participante exemplo' }], p) };
  if ((m = caminho.match(/^comunidade\/publicacoes\/(\d+)\/comentarios$/))) {
    return { data: pagina(clone(COMENTARIOS.filter((c) => c.publicacaoId === Number(m[1]))), { porPagina: 50 }) };
  }
  if ((m = caminho.match(/^comunidade\/publicacoes\/(\d+)$/))) {
    const post = PUBLICACOES.find((x) => x.id === Number(m[1]));
    return post ? { data: clone(post) } : { erro: 'Publicação não encontrada.' };
  }

  if (caminho === 'saude') return { data: { data: clone(SAUDE) } };
  if (caminho === 'diario') return { data: { data: clone(DIARIO) } };
  if (caminho === 'ciclo') return { data: { data: CICLOS_DEMO.map((dataInicio, i) => ({ id: 900700 + i, dataInicio })) } };

  return { erro: AVISO_DEMO };
}
