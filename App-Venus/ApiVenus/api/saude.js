
import api from './api';

export async function buscarDadosSaude() {
  const response = await api.get('/saude');
  return response.data.data;
}

export async function adicionarExame(dados) {
  const response = await api.post('/saude/exames', dados);
  return response.data;
}

export async function atualizarExame(id, dados) {
  const response = await api.put(`/saude/exames/${id}`, dados);
  return response.data;
}

export async function excluirExame(id) {
  const response = await api.delete(`/saude/exames/${id}`);
  return response.data;
}

export async function adicionarVacina(dados) {
  const response = await api.post('/saude/vacinas', dados);
  return response.data;
}

export async function excluirVacina(id) {
  const response = await api.delete(`/saude/vacinas/${id}`);
  return response.data;
}


export async function adicionarMedicamento(dados) {
  const response = await api.post('/saude/medicamentos', dados);
  return response.data;
}

export async function atualizarMedicamento(id, dados) {
  const response = await api.put(`/saude/medicamentos/${id}`, dados);
  return response.data;
}

export async function excluirMedicamento(id) {
  const response = await api.delete(`/saude/medicamentos/${id}`);
  return response.data;
}

export async function alternarTomadaMedicamento(id, data) {
  const response = await api.post(
    `/saude/medicamentos/${id}/tomadas`,
    { data }
  );
  return response.data;
}

export async function adicionarMetodoContraceptivo(dados) {
  const response = await api.post(
    '/saude/metodos-contraceptivos',
    dados
  );
  return response.data;
}

export async function excluirMetodoContraceptivo(id) {
  const response = await api.delete(
    `/saude/metodos-contraceptivos/${id}`
  );
  return response.data;
}
