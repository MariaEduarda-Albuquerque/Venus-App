import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import api from './apiComunidade';

// Invalida respostas de filtros, contas e telas anteriores.
export default function useListaComunidade({ caminho, parametros = {}, ativa, identidade }) {
  const [itens, setItens] = useState([]);
  const [pagina, setPagina] = useState(0);
  const [ultimaPagina, setUltimaPagina] = useState(1);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);
  const versao = useRef(0);
  const ocupada = useRef(false);
  const params = JSON.stringify(parametros);

  const buscar = useCallback(async (proxima = 1) => {
    if (!ativa || (proxima > 1 && ocupada.current)) return;
    const atual = proxima === 1 ? ++versao.current : versao.current;
    ocupada.current = true;
    setCarregando(true);
    setErro(null);
    if (proxima === 1) { setItens([]); setPagina(0); setUltimaPagina(1); }
    try {
      const { data } = await api.get(caminho, { params: { ...JSON.parse(params), page: proxima, porPagina: 15 } });
      if (atual !== versao.current) return;
      const recebidos = data?.itens || [];
      setItens((anteriores) => proxima === 1 ? recebidos : [...anteriores, ...recebidos.filter((item) => !anteriores.some((anterior) => anterior.id === item.id))]);
      setPagina(Number(data.pagina) || proxima);
      setUltimaPagina(Number(data.ultimaPagina) || 1);
    } catch (error) {
      if (atual === versao.current) setErro(error);
    } finally {
      if (atual === versao.current) { ocupada.current = false; setCarregando(false); }
    }
  }, [caminho, params, ativa, identidade]);

  useFocusEffect(useCallback(() => {
    if (ativa) buscar(1);
    else { setItens([]); setErro(null); setCarregando(false); setPagina(0); }
    return () => { versao.current += 1; ocupada.current = false; };
  }, [buscar, ativa]));

  const atualizar = useCallback((item) => setItens((atuais) => atuais.map((atual) => atual.id === item.id ? { ...atual, ...item } : atual)), []);
  const remover = useCallback((id) => setItens((atuais) => atuais.filter((atual) => atual.id !== id)), []);
  const inserir = useCallback((item) => setItens((atuais) => [item, ...atuais.filter((atual) => atual.id !== item.id)]), []);
  return { itens, pagina, ultimaPagina, carregando, erro, atualizar, remover, inserir, recarregar: () => buscar(1), carregarMais: () => buscar(pagina + 1) };
}
