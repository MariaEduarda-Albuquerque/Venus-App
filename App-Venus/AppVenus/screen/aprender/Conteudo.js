import React, { useEffect, useRef, useState } from 'react';
import { Linking, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text, TextInput } from '../../context/ScaledText';
import { useAuth } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import api from '../../api/api';
import { dataLegivel, mensagemErro, MOTIVOS_AVALIACAO, registrarVisualizacao, TIPOS, useRecurso } from './conteudos';
import { Avatar, Botao, Capa, Chip, Pagina, PrecisaLogin, s } from './Componentes';
import { useModalConfirmacao } from '../themes/ModalConfirmacao';

function textoLegivel(valor) {
  return String(valor || '').replace(/<\s*br\s*\/?\s*>/gi, '\n').replace(/<\/(p|div|h[1-6]|li)>/gi, '\n\n').replace(/<li[^>]*>/gi, '• ').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
}

export default function Conteudo({ navigation, route }) {
  const id = route.params?.id;
  const { user } = useAuth();
  const { colors } = usePreferences();
  const recurso = useRecurso(`/conteudos/${id}`, {}, !!id);
  const conteudo = recurso.dados;
  const [ocupado, setOcupado] = useState('');
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const { modal: modalDenuncia, mostrarModal } = useModalConfirmacao();
  const [painel, setPainel] = useState(route.params?.avaliar ? 'avaliacao' : '');
  const [nota, setNota] = useState(0);
  const [util, setUtil] = useState(null);
  const [motivos, setMotivos] = useState([]);
  const [comentario, setComentario] = useState('');
  const [denuncia, setDenuncia] = useState('');
  const [visualizacoes, setVisualizacoes] = useState(null);
  const [erroVisualizacao, setErroVisualizacao] = useState('');
  const [medindo, setMedindo] = useState(false);
  const visualizacaoTentada = useRef(false);
  const conteudoAtual = useRef(id);
  conteudoAtual.current = id;

  useEffect(() => {
    visualizacaoTentada.current = false;
    setVisualizacoes(null); setErroVisualizacao(''); setMedindo(false);
    setErro(''); setSucesso(''); setDenuncia('');
    setPainel(route.params?.avaliar ? 'avaliacao' : '');
  }, [id, route.params?.avaliar]);

  async function medir() {
    const solicitado = id;
    setMedindo(true); setErroVisualizacao('');
    try {
      const { data } = await registrarVisualizacao(id);
      if (conteudoAtual.current === solicitado) setVisualizacoes(data.visualizacoes);
    } catch (error) {
      if (conteudoAtual.current === solicitado) setErroVisualizacao('Não foi possível atualizar as visualizações.');
    } finally {
      if (conteudoAtual.current === solicitado) setMedindo(false);
    }
  }
  useEffect(() => {
    if (conteudo?.id && !visualizacaoTentada.current) {
      visualizacaoTentada.current = true;
      medir();
    }
  }, [conteudo?.id]);
  useEffect(() => {
    const avaliacao = conteudo?.minhaAvaliacao;
    setNota(avaliacao?.nota || 0); setUtil(avaliacao?.util ?? null);
    setMotivos(avaliacao?.motivos || []); setComentario(avaliacao?.comentario || '');
  }, [conteudo?.minhaAvaliacao]);

  function abrirPainel(valor) {
    setErro(''); setSucesso('');
    setPainel(painel === valor ? '' : valor);
  }
  async function abrirUrl(url) {
    setErro('');
    try {
      if (!/^https?:\/\//i.test(url || '')) throw new Error('Endereço indisponível.');
      await Linking.openURL(url);
    } catch (error) { setErro('Não foi possível abrir o endereço deste conteúdo.'); }
  }
  async function salvar() {
    if (!user) return navigation.navigate('Login');
    if (ocupado) return;
    setOcupado('salvo'); setErro(''); setSucesso('');
    try {
      if (conteudo.salvo) await api.delete(`/conteudos/${id}/salvo`);
      else await api.put(`/conteudos/${id}/salvo`);
      setSucesso(conteudo.salvo ? 'Conteúdo removido dos salvos.' : 'Conteúdo salvo.');
      await recurso.recarregar();
    } catch (error) { setErro(mensagemErro(error)); }
    finally { setOcupado(''); }
  }
  async function avaliar() {
    if (!user) return navigation.navigate('Login');
    if (!nota) { setErro('Escolha uma nota de 1 a 5.'); return; }
    if (ocupado) return;
    setOcupado('avaliacao'); setErro(''); setSucesso('');
    try {
      const payload = { nota, util, motivos, comentario: comentario.trim() || null };
      if (conteudo.minhaAvaliacao) await api.put(`/conteudos/${id}/avaliacao`, payload);
      else await api.post(`/conteudos/${id}/avaliacao`, payload);
      setSucesso('Sua avaliação foi salva.'); setPainel('');
      await recurso.recarregar();
    } catch (error) { setErro(mensagemErro(error)); }
    finally { setOcupado(''); }
  }
  async function denunciar() {
    if (!user) return navigation.navigate('Login');
    if (denuncia.trim().length < 3) { setErro('Descreva o motivo da denúncia com pelo menos 3 caracteres.'); return; }
    if (ocupado) return;
    setOcupado('denuncia'); setErro(''); setSucesso('');
    try {
      await api.post(`/conteudos/${id}/denuncia`, { motivo: denuncia.trim() });
      setPainel(''); setDenuncia('');
      mostrarModal({ tipo: 'sucesso', titulo: 'Mensagem denunciada', mensagem: 'Recebemos a sua denúncia e a nossa equipe vai analisá-la. Obrigada por ajudar a manter o Vênus seguro.' });
    } catch (error) { setErro(mensagemErro(error)); }
    finally { setOcupado(''); }
  }
  const entrada = [s.entrada, { borderColor: colors.border, backgroundColor: colors.input, color: colors.text }];
  const fontes = Array.isArray(conteudo?.fontes) ? conteudo.fontes : conteudo?.fontes ? [conteudo.fontes] : [];
  return <Pagina navigation={navigation} titulo={TIPOS[conteudo?.tipo] || 'Conteúdo'} recurso={recurso}>
    {conteudo && <>
      <Capa uri={conteudo.capa} grande />
      {conteudo.profissional
        ? <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Ver perfil de ${conteudo.profissional.nome}`} onPress={() => navigation.navigate('PerfilProfissional', { id: conteudo.profissional.id })} style={[s.linha, { marginBottom: 10 }]}>
          <Avatar tamanho={44} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text numberOfLines={1} style={[s.subtitulo, { color: colors.text, marginVertical: 0 }]}>{conteudo.profissional.nome}</Text>
            <Text numberOfLines={1} style={[s.legenda, { color: colors.muted }]}>{[conteudo.profissional.categoria, conteudo.profissional.especialidade].filter(Boolean).join(' · ')}</Text>
            <Text style={[s.legenda, { color: colors.muted }]}>{conteudo.profissional.media == null ? 'Sem avaliações' : `★ ${conteudo.profissional.media.toFixed(1)} · ${conteudo.profissional.quantidadeAvaliacoes} avaliações`}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.muted} />
        </TouchableOpacity>
        : <Text style={[s.legenda, { color: colors.muted, marginBottom: 10 }]}>Publicado pela equipe Vênus</Text>}
      <Text style={[s.legenda, { color: colors.muted }]}>{[conteudo.categoria, conteudo.tempoLeituraMinutos ? `${conteudo.tempoLeituraMinutos} min de leitura` : null, dataLegivel(conteudo.publicadoEm)].filter(Boolean).join(' · ')}</Text>
      <Text accessibilityRole="header" style={[s.titulo, { color: colors.text, marginVertical: 14 }]}>{conteudo.titulo}</Text>
      {!!conteudo.resumo && <Text style={[s.subtitulo, { color: colors.muted }]}>{conteudo.resumo}</Text>}
      <Text style={[s.legenda, { color: colors.muted }]}>{Math.max(visualizacoes ?? 0, conteudo.visualizacoes ?? 0)} visualizações · {conteudo.media == null ? 'Sem avaliações' : `★ ${Number(conteudo.media).toFixed(1)} (${conteudo.quantidadeAvaliacoes} avaliações)`}</Text>
      {conteudo.recomendado && <Text style={[s.legenda, { color: colors.wine, marginTop: 6 }]}>Recomendado · média a partir de 4 com pelo menos 5 avaliações</Text>}
      {!!erroVisualizacao && <View><Text style={[s.legenda, { color: colors.muted }]}>{erroVisualizacao}</Text><Botao texto="Atualizar visualizações" secundario carregando={medindo} onPress={medir} /></View>}
      <View style={s.botoes}>
        <Botao texto={conteudo.salvo ? 'Remover dos salvos' : 'Salvar conteúdo'} secundario carregando={ocupado === 'salvo'} desabilitado={!!ocupado} onPress={salvar} />
        <Botao texto={conteudo.minhaAvaliacao ? 'Editar avaliação' : 'Avaliar'} secundario desabilitado={!!ocupado} onPress={() => abrirPainel('avaliacao')} />
      </View>
      {!!erro && <Text accessibilityLiveRegion="polite" style={[s.texto, { color: colors.wine, marginVertical: 10 }]}>{erro}</Text>}
      {!!sucesso && <Text accessibilityLiveRegion="polite" style={[s.texto, { color: colors.text, marginVertical: 10 }]}>{sucesso}</Text>}
      {painel === 'avaliacao' && (!user ? <PrecisaLogin navigation={navigation} mensagem="Entre para registrar sua avaliação. A leitura é livre." /> : <View style={[s.card, { borderColor: colors.border, backgroundColor: colors.card }]}>
        <Text style={[s.subtitulo, { color: colors.text }]}>Sua avaliação</Text>
        <Text style={[s.texto, { color: colors.muted }]}>Qual nota você dá a este conteúdo?</Text>
        <View style={s.botoes}>{[1, 2, 3, 4, 5].map((valor) => <Chip key={valor} texto={`${valor} ★`} ativo={nota === valor} onPress={() => setNota(valor)} />)}</View>
        <Text style={[s.texto, { color: colors.text }]}>Foi útil para você?</Text>
        <View style={s.botoes}><Chip texto="Sim" ativo={util === true} onPress={() => setUtil(util === true ? null : true)} /><Chip texto="Não" ativo={util === false} onPress={() => setUtil(util === false ? null : false)} /></View>
        <Text style={[s.texto, { color: colors.text }]}>Motivos (opcional)</Text>
        <View style={s.botoes}>{MOTIVOS_AVALIACAO.map(([valor, nome]) => <Chip key={valor} texto={nome} ativo={motivos.includes(valor)} onPress={() => setMotivos(motivos.includes(valor) ? motivos.filter((item) => item !== valor) : [...motivos, valor])} />)}</View>
        <TextInput accessibilityLabel="Comentário da avaliação" value={comentario} onChangeText={setComentario} maxLength={255} multiline placeholder="Conte mais (opcional, até 255 caracteres)" placeholderTextColor={colors.muted} style={entrada} />
        <Botao texto={conteudo.minhaAvaliacao ? 'Salvar alterações' : 'Enviar avaliação'} carregando={ocupado === 'avaliacao'} desabilitado={!!ocupado} onPress={avaliar} />
        <Botao texto="Cancelar" secundario desabilitado={!!ocupado} onPress={() => setPainel('')} />
      </View>)}
      {conteudo.tipo === 'video' && <View style={{ marginVertical: 10 }}>
        <Botao texto="Assistir vídeo" desabilitado={!conteudo.videoUrl} onPress={() => abrirUrl(conteudo.videoUrl)} />
        {!conteudo.videoUrl && <Text style={[s.texto, { color: colors.muted }]}>Vídeo indisponível.</Text>}
      </View>}
      {!!conteudo.corpo && <Text selectable style={[s.texto, { color: colors.text, fontSize: 16, lineHeight: 26, marginVertical: 18 }]}>{textoLegivel(conteudo.corpo)}</Text>}
      {conteudo.tipo === 'infografico' && <View><Botao texto="Abrir infográfico" desabilitado={!conteudo.arquivo} onPress={() => abrirUrl(conteudo.arquivo)} />{!conteudo.arquivo && <Text style={[s.texto, { color: colors.muted }]}>Arquivo indisponível.</Text>}</View>}
      {conteudo.tipo !== 'infografico' && !!conteudo.arquivo && <Botao texto="Abrir material complementar" secundario onPress={() => abrirUrl(conteudo.arquivo)} />}
      {!!fontes.length && <View style={{ marginVertical: 12 }}><Text style={[s.subtitulo, { color: colors.text }]}>Fontes</Text>{fontes.map((fonte, index) => {
        const url = typeof fonte === 'object' ? fonte.url || fonte.link : /^https?:\/\//i.test(fonte) ? fonte : null;
        const titulo = typeof fonte === 'object' ? fonte.titulo || fonte.nome || url : fonte;
        return <View key={index}><Text selectable style={[s.texto, { color: colors.muted }]}>{titulo}</Text>{url && <Botao texto="Consultar fonte" secundario onPress={() => abrirUrl(url)} />}</View>;
      })}</View>}
      <Botao texto="Denunciar conteúdo" secundario desabilitado={!!ocupado} onPress={() => abrirPainel('denuncia')} />
      {painel === 'denuncia' && (!user ? <PrecisaLogin navigation={navigation} mensagem="Entre para registrar uma denúncia." /> : <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[s.subtitulo, { color: colors.text }]}>Motivo da denúncia</Text>
        <TextInput accessibilityLabel="Motivo da denúncia" value={denuncia} onChangeText={setDenuncia} multiline maxLength={255} placeholder="Descreva o problema (3 a 255 caracteres)" placeholderTextColor={colors.muted} style={entrada} />
        <Botao texto="Registrar denúncia" carregando={ocupado === 'denuncia'} desabilitado={!!ocupado} onPress={denunciar} />
        <Botao texto="Cancelar" secundario desabilitado={!!ocupado} onPress={() => setPainel('')} />
      </View>)}
    </>}
    {modalDenuncia}
  </Pagina>;
}
