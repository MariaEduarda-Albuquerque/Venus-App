import React, { useEffect, useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text, TextInput } from '../../context/ScaledText';
import { usePreferences } from '../../context/PreferencesContext';
import { useRecurso, TIPOS } from './conteudos';
import { Pagina, Chip, CartaoConteudo, Paginacao, Estado, s } from './Componentes';

const ORDENS = { recentes: 'Recentes', melhor_avaliados: 'Melhor avaliados', mais_vistos: 'Mais vistos' };

export default function Catalogo({ navigation }) {
  const { colors } = usePreferences();
  const [busca, setBusca] = useState('');
  const [termo, setTermo] = useState('');
  const [categoriaId, setCategoria] = useState('');
  const [tipo, setTipo] = useState('');
  const [ordem, setOrdem] = useState('recentes');
  const [pagina, setPagina] = useState(1);
  const [painel, setPainel] = useState(false);
  const [mostrarSugestoes, setMostrarSugestoes] = useState(true);
  // Espera a digitação parar para não consultar o servidor a cada tecla.
  useEffect(() => {
    const timer = setTimeout(() => { setTermo(busca.trim()); setPagina(1); }, 350);
    return () => clearTimeout(timer);
  }, [busca]);
  const categorias = useRecurso('/categorias', { porPagina: 50 }, painel);
  const sugestoes = useRecurso('/busca/sugestoes', { q: termo, porPagina: 5 }, termo.length >= 2 && mostrarSugestoes);
  const recurso = useRecurso('/conteudos', { busca: termo, categoriaId: categoriaId || undefined, tipo: tipo || undefined, ordem, page: pagina, porPagina: 12 });
  function filtrar(setter, valor) { setter(valor); setPagina(1); }
  const listaCategorias = categorias.dados?.itens || [];
  const nomeCategoria = listaCategorias.find((c) => String(c.id) === String(categoriaId))?.nome;
  // Resumo do que está filtrado: cada item tem um "x" para remover.
  const ativos = [
    categoriaId && { chave: 'cat', texto: nomeCategoria || 'Categoria', limpar: () => filtrar(setCategoria, '') },
    tipo && { chave: 'tipo', texto: TIPOS[tipo], limpar: () => filtrar(setTipo, '') },
    ordem !== 'recentes' && { chave: 'ord', texto: ORDENS[ordem], limpar: () => filtrar(setOrdem, 'recentes') },
  ].filter(Boolean);
  function limparTudo() { setCategoria(''); setTipo(''); setOrdem('recentes'); setPagina(1); }

  return <Pagina navigation={navigation} titulo="Aprender" recurso={recurso}>
    <View style={[s.linha, { gap: 8 }]}>
      <TextInput accessibilityLabel="Buscar conteúdos" maxLength={120} placeholder="Buscar conteúdos" placeholderTextColor={colors.muted} value={busca} onChangeText={(valor) => { setBusca(valor); setMostrarSugestoes(true); }} returnKeyType="search" onSubmitEditing={() => { setTermo(busca.trim()); setPagina(1); setMostrarSugestoes(false); }} style={[s.entrada, { flex: 1, backgroundColor: colors.input, borderColor: colors.border, color: colors.text }]} />
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={painel ? 'Fechar filtros' : `Abrir filtros${ativos.length ? `, ${ativos.length} ativo(s)` : ''}`} accessibilityState={{ expanded: painel }} onPress={() => setPainel(!painel)} style={[s.chip, { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 12, borderColor: painel || ativos.length ? colors.wine : colors.border, backgroundColor: painel || ativos.length ? colors.selectedBg : colors.card }]}>
        <Ionicons name="options-outline" size={18} color={colors.wine} />
        <Text style={[s.texto, { color: colors.wine }]}>Filtros{ativos.length ? ` (${ativos.length})` : ''}</Text>
      </TouchableOpacity>
    </View>
    {mostrarSugestoes && termo.length >= 2 && <View>
      <Estado recurso={sugestoes} />
      {(sugestoes.dados?.itens || []).map((item) => <Chip key={item.id} texto={item.titulo} onPress={() => { setMostrarSugestoes(false); navigation.navigate('Conteudo', { id: item.id }); }} />)}
    </View>}

    {painel && <View style={[s.card, { borderColor: colors.border, backgroundColor: colors.card, marginTop: 6 }]}>
      <Text style={[s.subtitulo, { color: colors.text, marginTop: 0 }]}>Categoria</Text>
      <Estado recurso={categorias} />
      <View style={s.botoes}>
        <Chip texto="Todas" ativo={!categoriaId} onPress={() => filtrar(setCategoria, '')} />
        {listaCategorias.map((item) => <Chip key={item.id} texto={item.nome} ativo={String(categoriaId) === String(item.id)} onPress={() => filtrar(setCategoria, item.id)} />)}
      </View>
      <Text style={[s.subtitulo, { color: colors.text }]}>Formato</Text>
      <View style={s.botoes}>
        <Chip texto="Todos" ativo={!tipo} onPress={() => filtrar(setTipo, '')} />
        {Object.entries(TIPOS).map(([valor, nome]) => <Chip key={valor} texto={nome} ativo={tipo === valor} onPress={() => filtrar(setTipo, valor)} />)}
      </View>
      <Text style={[s.subtitulo, { color: colors.text }]}>Ordenar por</Text>
      <View style={s.botoes}>{Object.entries(ORDENS).map(([valor, nome]) => <Chip key={valor} texto={nome} ativo={ordem === valor} onPress={() => filtrar(setOrdem, valor)} />)}</View>
      {!!ativos.length && <TouchableOpacity accessibilityRole="button" onPress={limparTudo} style={{ alignSelf: 'flex-start', paddingVertical: 8 }}><Text style={[s.texto, { color: colors.wine }]}>Limpar filtros</Text></TouchableOpacity>}
    </View>}

    {!painel && !!ativos.length && <View style={s.botoes}>
      {ativos.map((f) => <TouchableOpacity key={f.chave} accessibilityRole="button" accessibilityLabel={`Remover filtro ${f.texto}`} onPress={f.limpar} style={[s.chip, { flexDirection: 'row', alignItems: 'center', gap: 6, borderColor: colors.wine, backgroundColor: colors.selectedBg }]}>
        <Text style={[s.texto, { color: colors.wine }]}>{f.texto}</Text><Ionicons name="close" size={14} color={colors.wine} />
      </TouchableOpacity>)}
    </View>}

    {!!recurso.dados && <Text style={[s.legenda, { color: colors.muted, marginVertical: 12 }]}>{recurso.dados.total} conteúdo(s)</Text>}
    <Estado recurso={{ ...recurso, erro: '', carregando: false }} vazio={recurso.dados && !recurso.dados.itens?.length ? 'Nenhum conteúdo encontrado. Experimente outra busca ou filtro.' : ''} />
    {(recurso.dados?.itens || []).map((item) => <CartaoConteudo key={item.id} item={item} navigation={navigation} compacto />)}
    <Paginacao pagina={recurso.dados?.pagina || pagina} ultimaPagina={recurso.dados?.ultimaPagina || 1} carregando={recurso.carregando} onChange={setPagina} />
  </Pagina>;
}
