
import api from './api';

export async function listarCiclos() {
  const response = await api.get('/ciclo');
  return response.data.data;
}

export async function registrarCiclo(dados) {
  const response = await api.post('/ciclo', {
    dataInicio: dados.dataInicio,
    duracaoDias: dados.duracaoDias ?? null,
  });

  return response.data.data;
}

export async function atualizarCiclo(codCiclo, duracaoDias) {
  const response = await api.put(`/ciclo/${codCiclo}`, {
    duracaoDias,
  });

  return response.data.data;
}

export async function excluirCiclo(codCiclo) {
  const response = await api.delete(`/ciclo/${codCiclo}`);
  return response.data;
}

export async function registrarSintomas(codCiclo, dataRegistro, sintomas) {
  const response = await api.post(`/ciclo/${codCiclo}/sintomas`, {
    dataRegistro,
    sintomas,
  });

  return response.data;
}

export async function removerSintoma(codCiclo, dataRegistro, sintoma) {
  const response = await api.delete(`/ciclo/${codCiclo}/sintomas`, {
    data: {
      dataRegistro,
      sintoma,
    },
  });

  return response.data;
}
