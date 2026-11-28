import { useEffect, useRef, useState } from 'react';
import { ScrollView } from 'react-native';
import { avisar, Botao, confirmar, Folha, Linha, Lista, Paragrafo } from '../componentes/VenusUI';
import api, { comentarioUrl, publicacaoUrl } from './apiComunidade';
import { MOTIVOS_DENUNCIA } from './dadosComunidade';
import { CampoComunidade, ErroComunidade } from './ComunidadeUI';
import ModalConfirmacao from '../themes/ModalConfirmacao';

export default function OpcoesComunidade({ alvo, onFechar, onExcluida, onBloqueada }) {
  const [denunciando, setDenunciando] = useState(false);
  const [motivo, setMotivo] = useState(null);
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);
  const [denunciada, setDenunciada] = useState(false);
  const ocupada = useRef(false);
  useEffect(() => { setDenunciando(false); setMotivo(null); setComentario(''); setErro(null); setDenunciada(false); }, [alvo]);
  const item = alvo?.item;
  const ehComentario = alvo?.tipo === 'comentario';
  const minha = ehComentario ? item?.meuComentario : item?.minhaPublicacao;
  const url = item ? (ehComentario ? comentarioUrl(item.id) : publicacaoUrl(item.id)) : null;

  async function executar(acao, fechar = true) {
    if (ocupada.current || !url) return;
    ocupada.current = true;
    setEnviando(true);
    setErro(null);
    try {
      await acao();
      if (fechar) onFechar();
    } catch (error) { setErro(error); }
    finally { ocupada.current = false; setEnviando(false); }
  }

  function excluir() {
    confirmar(`Excluir ${ehComentario ? 'comentário' : 'publicação'}`, 'Quer excluir este texto? Esta ação não pode ser desfeita.', 'Excluir', () => executar(async () => {
      await api.delete(url);
      onExcluida?.(alvo);
    }));
  }

  function bloquear() {
    confirmar('Bloquear autora', 'As publicações de vocês deixarão de aparecer uma para a outra. Você pode desfazer em Autoras bloqueadas.', 'Bloquear', () => executar(async () => {
      await api.put(`${url}/bloqueio-autora`);
      onBloqueada?.(item);
      avisar('Autora bloqueada.');
    }));
  }

  function denunciar() {
    if (!motivo) return;
    executar(async () => {
      await api.post(`${url}/denuncias`, { motivo, ...(comentario.trim() ? { comentario: comentario.trim() } : {}) });
      // A folha esconde e o pop-up aparece; a tela só fecha quando a pessoa toca em OK
      setDenunciada(true);
    }, false);
  }

  return <>
    <ModalConfirmacao
      visible={denunciada}
      tipo="sucesso"
      titulo="Mensagem denunciada"
      mensagem="Recebemos a sua denúncia e a nossa equipe vai analisá-la. Obrigada por cuidar da comunidade."
      textoConfirmar="OK"
      onConfirmar={() => { setDenunciada(false); onFechar(); }}
    />
    <Folha visivel={!!alvo && !denunciada} titulo={denunciando ? 'Denunciar' : 'Opções'} onFechar={() => { if (!enviando) onFechar(); }}>
    <ScrollView keyboardShouldPersistTaps="handled" style={{ maxHeight: 440 }}>
      {denunciando ? <>
        <Paragrafo>Escolha o motivo da denúncia.</Paragrafo>
        <Lista>{MOTIVOS_DENUNCIA.map((opcao) => <Linha key={opcao.id} titulo={`${motivo === opcao.id ? '✓ ' : ''}${opcao.nome}`} semSeta onPress={enviando ? undefined : () => setMotivo(opcao.id)} />)}</Lista>
        <CampoComunidade rotulo="Detalhes (opcional)" value={comentario} onChangeText={setComentario} maxLength={255} linhas={3} editable={!enviando} contador={`${comentario.length} / 255`} style={{ marginTop: 12 }} />
        <Botao texto={enviando ? 'Registrando…' : 'Registrar denúncia'} desabilitado={enviando || !motivo} onPress={denunciar} />
      </> : <Lista>
        {minha ? <Linha titulo={`Excluir ${ehComentario ? 'comentário' : 'publicação'}`} icone="trash-outline" semSeta onPress={enviando ? undefined : excluir} /> : <Linha titulo={`Denunciar ${ehComentario ? 'comentário' : 'publicação'}`} icone="alert-circle-outline" semSeta onPress={() => setDenunciando(true)} />}
        {!minha && !ehComentario ? <Linha titulo="Bloquear autora" icone="ban-outline" semSeta onPress={enviando ? undefined : bloquear} /> : null}
      </Lista>}
      {enviando ? <Paragrafo>Salvando…</Paragrafo> : null}
      <ErroComunidade erro={erro} />
    </ScrollView>
  </Folha>
  </>;
}
