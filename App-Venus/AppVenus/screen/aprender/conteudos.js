import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import api from '../../api/api';
import { useAuth } from '../../context/AuthContext';

const cache = new Map();

export function mensagemErro(error) {
  const fields = error?.response?.data?.errors;
  if (fields) return Object.values(fields).flat().join('\n');
  if (!error?.response) return 'Sem conexão com o servidor. Tente novamente.';
  return error.response.data?.message || error.response.data?.mensagem || 'Não foi possível concluir. Tente novamente.';
}

// O cache é separado por conta e só contém respostas reais desta sessão.
export function useRecurso(caminho, parametros = {}, habilitado = true) {
  const { user } = useAuth();
  const owner = user?.codUsuario ?? user?.id ?? 'visitante';
  const query = JSON.stringify(parametros);
  const chave = `${owner}:${caminho}:${query}`;
  const [estado, setEstado] = useState({ chave, dados: cache.get(chave) || null, carregando: habilitado, erro: '' });
  const sequencia = useRef(0);
  const recarregar = useCallback(async () => {
    const numero = ++sequencia.current;
    if (!habilitado) {
      setEstado({ chave, dados: null, carregando: false, erro: '' });
      return;
    }
    setEstado((anterior) => ({ chave, dados: anterior.chave === chave ? anterior.dados : cache.get(chave) || null, carregando: true, erro: '' }));
    try {
      const { data } = await api.get(caminho, { params: JSON.parse(query) });
      if (numero !== sequencia.current) return;
      cache.set(chave, data);
      setEstado({ chave, dados: data, carregando: false, erro: '' });
      return data;
    } catch (error) {
      if (numero !== sequencia.current) return;
      const indisponivel = [401, 403, 404].includes(error.response?.status);
      if (indisponivel) cache.delete(chave);
      setEstado((anterior) => ({
        ...anterior,
        dados: indisponivel ? null : anterior.dados,
        carregando: false,
        erro: mensagemErro(error),
      }));
    }
  }, [caminho, query, habilitado, chave]);
  useFocusEffect(useCallback(() => {
    recarregar();
    return () => { sequencia.current += 1; };
  }, [recarregar]));
  const atual = estado.chave === chave ? estado : { dados: cache.get(chave) || null, carregando: habilitado, erro: '' };
  return { ...atual, recarregar };
}

// O Axios já inclui o identificador de visitante, sem usá-lo como login.
export function registrarVisualizacao(id) {
  return api.post(`/conteudos/${id}/visualizacao`);
}

export const TIPOS = { artigo: 'Artigo', video: 'Vídeo', infografico: 'Infográfico' };
export const MOTIVOS_AVALIACAO = [
  ['claro', 'Claro'], ['confiavel', 'Confiável'], ['relevante', 'Relevante'],
  ['incompleto', 'Incompleto'], ['dificil_entender', 'Difícil de entender'],
  ['desatualizado', 'Desatualizado'], ['outro', 'Outro'],
];

export function dataLegivel(valor) {
  if (!valor) return '';
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? '' : data.toLocaleDateString('pt-BR');
}
