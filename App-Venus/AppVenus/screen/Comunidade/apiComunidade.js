import api from '../../api/api';

export const COMUNIDADE = '/comunidade';
export const publicacaoUrl = (id) => `${COMUNIDADE}/publicacoes/${encodeURIComponent(id)}`;
export const comentarioUrl = (id) => `${COMUNIDADE}/comentarios/${encodeURIComponent(id)}`;
export const publicacaoResposta = (data) => data?.publicacao ?? data;
export const comentarioResposta = (data) => data?.comentario ?? data;

export function mensagemErro(error, padrao = 'Não foi possível concluir. Tente novamente.') {
  if (!error?.response) return 'Não foi possível conectar. Confira sua conexão e tente novamente.';
  if (error.response.status === 401) return 'Sua sessão expirou. Entre novamente para continuar.';
  if (error.response.data?.codigo === 'conta_inativa') return 'Esta conta está inativa e não pode acessar a comunidade.';
  const errors = error.response.data?.errors;
  const primeira = errors && Object.values(errors).flat().find((item) => typeof item === 'string');
  return primeira || error.response.data?.message || padrao;
}

export function dataPublicacao(valor) {
  const data = new Date(valor);
  if (!valor || Number.isNaN(data.getTime())) return '';
  return data.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default api;
