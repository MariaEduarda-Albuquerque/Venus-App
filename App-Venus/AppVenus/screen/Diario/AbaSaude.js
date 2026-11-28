
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text as ScaledText, TextInput as ScaledTextInput } from '../../context/ScaledText';
import { useAuth } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import { sincronizarLembretes } from '../../services/lembretes';

import {
  buscarDadosSaude,
  adicionarExame,
  atualizarExame,
  excluirExame,
  adicionarVacina,
  excluirVacina,
  adicionarMedicamento,
  atualizarMedicamento,
  excluirMedicamento,
  alternarTomadaMedicamento,
  adicionarMetodoContraceptivo,
  excluirMetodoContraceptivo,
} from '../../api/saude';

/* ---------------- configurações ---------------- */

const FONT = {
  titleBold: 'BricolageGrotesque_700Bold',
  regular: 'Nunito_400Regular',
  medium: 'Nunito_500Medium',
  bold: 'Nunito_700Bold',
};

const WHITE = '#FFFFFF';

const TAGS = {
  verde: { bg: '#C5E8CC', fg: '#3F8557' },
  amarelo: { bg: '#F5E1A4', fg: '#7A5B12' },
  rosa: { bg: '#FBD3DC', fg: '#A8192E' },
};

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

const pad = (n) => String(n).padStart(2, '0');

const hojeIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const partesIso = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  return m ? { a: m[1], m: Number(m[2]) - 1, d: m[3] } : null;
};

const mesAno = (iso) => {
  const p = partesIso(iso);
  return p ? `${MESES[p.m]}/${p.a}` : '';
};

const dataBr = (iso) => {
  const p = partesIso(iso);
  return p ? `${p.d}/${pad(p.m + 1)}/${p.a}` : '';
};

function brParaIso(texto) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto || '');
  if (!m) return null;

  const [, d, mes, a] = m;
  const data = new Date(Number(a), Number(mes) - 1, Number(d));

  if (
    data.getFullYear() !== Number(a) ||
    data.getMonth() !== Number(mes) - 1 ||
    data.getDate() !== Number(d)
  ) {
    return null;
  }

  return `${a}-${mes}-${d}`;
}

const mascaraData = (t) => {
  const n = t.replace(/\D/g, '').slice(0, 8);
  if (n.length > 4) return `${n.slice(0, 2)}/${n.slice(2, 4)}/${n.slice(4)}`;
  if (n.length > 2) return `${n.slice(0, 2)}/${n.slice(2)}`;
  return n;
};

const mascaraHora = (t) => {
  const n = t.replace(/\D/g, '').slice(0, 4);
  return n.length > 2 ? `${n.slice(0, 2)}:${n.slice(2)}` : n;
};

const horaValida = (h) => /^([01]\d|2[0-3]):[0-5]\d$/.test(h);

const semAcento = (t) =>
  String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const novoId = () => `${Date.now()}${Math.random().toString(36).slice(2, 6)}`;

const horaCurta = (h) => `às ${h.replace(/^0/, '').replace(':00', 'h')}`;

/* ---------------- dados fixos ---------------- */

const TIPOS_EXAME = ['Teste de IST', 'Gravidez', 'Ultrassom', 'Sangue', 'Outro'];

const SITUACOES_EXAME = ['Aguardando', 'Normal', 'Alterado', 'Não sei'];

const TOM_EXAME = {
  Aguardando: 'amarelo',
  Normal: 'verde',
  Alterado: 'rosa',
};

const VACINAS_SUGERIDAS = [
  { nome: 'HPV', chave: 'hpv', sub: 'Esquema conforme a idade' },
  { nome: 'Hepatite B', chave: 'hepatite b', sub: '3 doses' },
  { nome: 'Influenza', chave: 'influenza', sub: 'Todo ano' },
  { nome: 'dT (difteria e tétano)', chave: 'dt', sub: 'Reforço a cada 10 anos' },
];

const DOSES = ['Reforço', '1ª dose', '2ª dose', 'Dose única'];

const TIPOS_MED = [
  { nome: 'Comprimido', sub: 'Pílula, mini-pílula, vitaminas', icone: 'ellipse-outline' },
  { nome: 'Injetável', sub: 'Trimestral ou mensal', icone: 'water-outline' },
  { nome: 'DIU ou implante', sub: 'Longa duração', icone: 'shield-checkmark-outline' },
  { nome: 'Outro', sub: '', icone: 'add-circle-outline' },
];

const MODELOS_DIU = {
  'DIU de cobre': 10,
  'DIU hormonal': 5,
  Implante: 3,
};

const FREQUENCIAS = ['Todo dia', 'Dias específicos', 'Só quando precisar'];

const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const DIAS_LONGOS = [
  'Domingo',
  'Segunda',
  'Terça',
  'Quarta',
  'Quinta',
  'Sexta',
  'Sábado',
];

const explicacaoExame = (e) => {
  if (e.situacao === 'Normal') {
    return 'Normal quer dizer que o exame não encontrou alteração. Se tiver dúvidas, pergunte a uma profissional.';
  }

  if (e.situacao === 'Alterado') {
    return 'Alterado não quer dizer grave, e isto não é um diagnóstico. Uma profissional pode explicar o que fazer.';
  }

  if (e.situacao === 'Não sei') {
    return 'Quando o resultado sair, registre aqui. Uma profissional pode ajudar a entender.';
  }

  return e.tipo === 'Teste de IST'
    ? 'Esse teste mostra se há infecção, como HIV ou sífilis. Os tratamentos são gratuitos no SUS, e quanto antes, melhor.'
    : 'Quando o resultado sair, registre aqui. Uma profissional pode ajudar a entender.';
};

/* ---------------- tratamento de erros ---------------- */

function mostrarErro(error, mensagemPadrao = 'Não foi possível concluir a operação.') {
  const mensagem =
    error?.response?.data?.message ||
    error?.response?.data?.mensagem ||
    mensagemPadrao;

  Alert.alert('Atenção', mensagem);
}

/* ---------------- componentes visuais ---------------- */

function Tag({ texto, tom, colors }) {
  const t = TAGS[tom] || { bg: colors.iconBg, fg: colors.muted };

  return (
    <View style={[styles.tag, { backgroundColor: t.bg }]}>
      <ScaledText style={[styles.tagText, { color: t.fg }]}>
        {texto}
      </ScaledText>
    </View>
  );
}

function BotaoAdicionar({ onPress, colors, label = 'Adicionar' }) {
  return (
    <TouchableOpacity
      style={[styles.addButton, { backgroundColor: colors.iconBg }]}
      activeOpacity={0.8}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <ScaledText style={[styles.addButtonText, { color: colors.wine }]}>
        {label}
      </ScaledText>
    </TouchableOpacity>
  );
}

function Botao({ texto, onPress, colors, tipo = 'primario', desabilitado }) {
  const estilos = {
    primario: {
      backgroundColor: colors.wine,
      borderColor: colors.wine,
      cor: WHITE,
    },
    secundario: {
      backgroundColor: 'transparent',
      borderColor: colors.wine,
      cor: colors.wine,
    },
    perigo: {
      backgroundColor: 'transparent',
      borderColor: colors.border,
      cor: '#C62840',
    },
  }[tipo];

  return (
    <TouchableOpacity
      style={[
        styles.btn,
        {
          backgroundColor: estilos.backgroundColor,
          borderColor: estilos.borderColor,
        },
        desabilitado && { opacity: 0.5 },
      ]}
      activeOpacity={0.85}
      onPress={onPress}
      disabled={desabilitado}
      accessibilityRole="button"
    >
      <ScaledText style={[styles.btnText, { color: estilos.cor }]}>
        {texto}
      </ScaledText>
    </TouchableOpacity>
  );
}

function BotaoExcluir({ texto, onConfirmar, colors }) {
  const [confirmando, setConfirmando] = useState(false);

  if (!confirmando) {
    return (
      <Botao
        texto={texto}
        tipo="perigo"
        colors={colors}
        onPress={() => setConfirmando(true)}
      />
    );
  }

  return (
    <View
      style={[
        styles.confirmaBox,
        { borderColor: colors.border, backgroundColor: colors.iconBg },
      ]}
    >
      <ScaledText style={[styles.confirmaTexto, { color: colors.text }]}>
        Excluir este registro? Essa ação não pode ser desfeita.
      </ScaledText>

      <View style={styles.confirmaAcoes}>
        <View style={{ flex: 1 }}>
          <Botao
            texto="Cancelar"
            tipo="secundario"
            colors={colors}
            onPress={() => setConfirmando(false)}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Botao
            texto="Excluir"
            colors={colors}
            onPress={onConfirmar}
          />
        </View>
      </View>
    </View>
  );
}

function Chips({ opcoes, valor, onChange, multi, colors }) {
  const ativo = (o) => (multi ? valor.includes(o) : valor === o);

  return (
    <View style={styles.chips}>
      {opcoes.map((o) => (
        <TouchableOpacity
          key={o}
          style={[
            styles.chip,
            {
              borderColor: ativo(o) ? colors.wine : colors.border,
              backgroundColor: ativo(o) ? colors.wine : colors.card,
            },
          ]}
          activeOpacity={0.8}
          onPress={() => onChange(o)}
          accessibilityRole="button"
          accessibilityState={{ selected: ativo(o) }}
        >
          <ScaledText
            style={[
              styles.chipText,
              { color: ativo(o) ? WHITE : colors.text },
            ]}
          >
            {o}
          </ScaledText>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function Campo({
  label,
  value,
  onChangeText,
  placeholder,
  tipo,
  obrigatorio,
  colors,
}) {
  const alterar = (t) =>
    onChangeText(
      tipo === 'data'
        ? mascaraData(t)
        : tipo === 'hora'
          ? mascaraHora(t)
          : t
    );

  return (
    <View
      style={[
        styles.field,
        {
          borderColor: colors.border,
          backgroundColor: colors.input || colors.card,
        },
      ]}
    >
      <ScaledText style={[styles.fieldLabel, { color: colors.wine }]}>
        {label}
        {obrigatorio ? ' *' : ''}
      </ScaledText>

      <ScaledTextInput
        style={[styles.fieldInput, { color: colors.text }]}
        placeholder={placeholder}
        placeholderTextColor="#B9A0A8"
        value={value}
        onChangeText={alterar}
        keyboardType={
          tipo === 'data' || tipo === 'hora' ? 'numeric' : 'default'
        }
        maxLength={tipo === 'data' ? 10 : tipo === 'hora' ? 5 : 150}
      />
    </View>
  );
}

const Secao = ({ children, colors }) => (
  <ScaledText style={[styles.secao, { color: colors.muted }]}>
    {children}
  </ScaledText>
);

function CardInfo({ titulo, texto, colors, destaque }) {
  return (
    <View
      style={[
        styles.infoCard,
        {
          borderColor: colors.border,
          backgroundColor: destaque ? colors.iconBg : colors.card,
        },
      ]}
    >
      <ScaledText style={[styles.infoTitulo, { color: colors.text }]}>
        {titulo}
      </ScaledText>

      {!!texto && (
        <ScaledText style={[styles.infoTexto, { color: colors.muted }]}>
          {texto}
        </ScaledText>
      )}
    </View>
  );
}

function Detalhes({ linhas, colors }) {
  return (
    <View
      style={[
        styles.lista,
        { borderColor: colors.border, backgroundColor: colors.card },
      ]}
    >
      {linhas.filter(([, v]) => !!v).map(([k, v], i) => (
        <View
          key={k}
          style={[
            styles.detalheLinha,
            i > 0 && {
              borderTopWidth: 1,
              borderTopColor: colors.border,
            },
          ]}
        >
          <ScaledText style={[styles.detalheLabel, { color: colors.muted }]}>
            {k}
          </ScaledText>

          <ScaledText style={[styles.detalheValor, { color: colors.text }]}>
            {v}
          </ScaledText>
        </View>
      ))}
    </View>
  );
}

function Linha({ titulo, sub, tag, tom, onPress, primeira, colors }) {
  return (
    <TouchableOpacity
      style={[
        styles.linha,
        !primeira && {
          borderTopWidth: 1,
          borderTopColor: colors.border,
        },
      ]}
      activeOpacity={0.7}
      onPress={onPress}
      accessibilityRole="button"
    >
      <View style={{ flex: 1 }}>
        <ScaledText style={[styles.rowTitle, { color: colors.text }]}>
          {titulo}
        </ScaledText>

        {!!sub && (
          <ScaledText style={[styles.rowSubtitle, { color: colors.muted }]}>
            {sub}
          </ScaledText>
        )}
      </View>

      {!!tag && <Tag texto={tag} tom={tom} colors={colors} />}

      <Ionicons
        name="chevron-forward"
        size={16}
        color={colors.muted}
        style={{ marginLeft: 8 }}
      />
    </TouchableOpacity>
  );
}

function Passos({ n, total, colors }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <View style={styles.passosBarra}>
        {Array.from({ length: total }, (_, i) => (
          <View
            key={i}
            style={[
              styles.passo,
              {
                backgroundColor: i < n ? colors.wine : colors.border,
              },
            ]}
          />
        ))}
      </View>

      <ScaledText style={[styles.passoTexto, { color: colors.muted }]}>
        Passo {n} de {total}
      </ScaledText>
    </View>
  );
}

/* ---------------- EXAMES ---------------- */

function ListaExames({ exames, onNovo, onAbrir, colors }) {
  const ordenados = [...exames].sort((a, b) =>
    (b.data || '').localeCompare(a.data || '')
  );

  return (
    <>
      {ordenados.length === 0 ? (
        <ScaledText style={[styles.vazio, { color: colors.muted }]}>
          Você ainda não registrou nenhum exame.
        </ScaledText>
      ) : (
        <View
          style={[
            styles.lista,
            { borderColor: colors.border, backgroundColor: colors.card },
          ]}
        >
          {ordenados.map((e, i) => (
            <Linha
              key={e.id}
              primeira={i === 0}
              colors={colors}
              titulo={e.nome}
              sub={[dataBr(e.data), e.observacao].filter(Boolean).join(' · ')}
              tag={e.situacao}
              tom={TOM_EXAME[e.situacao]}
              onPress={() => onAbrir(e.id)}
            />
          ))}
        </View>
      )}

      <ScaledText style={[styles.nota, { color: colors.muted }]}>
        “Alterado” não quer dizer grave e não é diagnóstico. Uma profissional
        pode explicar o que fazer.
      </ScaledText>

      <Botao texto="+ Novo exame" colors={colors} onPress={onNovo} />
    </>
  );
}

function FormExame({ onSalvar, colors }) {
  const [tipo, setTipo] = useState('Teste de IST');
  const [nome, setNome] = useState('');
  const [data, setData] = useState(dataBr(hojeIso()));
  const [situacao, setSituacao] = useState('Aguardando');
  const [obs, setObs] = useState('');
  const [erro, setErro] = useState('');

  function salvar() {
    const iso = brParaIso(data);

    if (tipo === 'Outro' && !nome.trim()) {
      return setErro('Preencha: Nome do exame.');
    }

    if (!iso) {
      return setErro('Data: use o formato DD/MM/AAAA.');
    }

    onSalvar({
      tipo,
      nome: tipo === 'Outro' ? nome.trim() : tipo,
      data: iso,
      situacao,
      observacao: obs.trim(),
    });
  }

  return (
    <>
      <Secao colors={colors}>Tipo</Secao>

      <Chips
        opcoes={TIPOS_EXAME}
        valor={tipo}
        onChange={(v) => {
          setTipo(v);
          setErro('');
        }}
        colors={colors}
      />

      {tipo === 'Outro' && (
        <View style={{ marginTop: 12 }}>
          <Campo
            label="Nome do exame"
            placeholder="Ex.: Papanicolau"
            value={nome}
            onChangeText={(t) => {
              setNome(t);
              setErro('');
            }}
            obrigatorio
            colors={colors}
          />
        </View>
      )}

      <View style={{ marginTop: 12 }}>
        <Campo
          label="Data do exame"
          placeholder="DD/MM/AAAA"
          tipo="data"
          value={data}
          onChangeText={(t) => {
            setData(t);
            setErro('');
          }}
          obrigatorio
          colors={colors}
        />
      </View>

      <Secao colors={colors}>Situação</Secao>

      <Chips
        opcoes={SITUACOES_EXAME}
        valor={situacao}
        onChange={setSituacao}
        colors={colors}
      />

      <View style={{ marginTop: 12 }}>
        <Campo
          label="Observação"
          placeholder="Opcional"
          value={obs}
          onChangeText={setObs}
          colors={colors}
        />
      </View>

      {!!erro && <ScaledText style={styles.erro}>{erro}</ScaledText>}

      <Botao texto="Salvar exame" colors={colors} onPress={salvar} />
    </>
  );
}

function DetalheExame({ exame, onResultado, onExcluir, colors }) {
  const [resultado, setResultado] = useState(null);

  if (!exame) return null;

  return (
    <>
      <CardInfo
        colors={colors}
        titulo={`${dataBr(exame.data)} · ${exame.situacao}`}
        texto={exame.observacao || 'Registrado por você'}
      />

      {exame.situacao === 'Aguardando' && (
        <View
          style={[
            styles.infoCard,
            {
              borderColor: colors.border,
              backgroundColor: colors.iconBg,
            },
          ]}
        >
          <ScaledText style={[styles.infoTitulo, { color: colors.text }]}>
            Já saiu o resultado?
          </ScaledText>

          <View style={{ marginTop: 10 }}>
            <Chips
              opcoes={['Normal', 'Alterado', 'Não entendi']}
              valor={resultado}
              colors={colors}
              onChange={(r) => {
                setResultado(r);
                onResultado(r === 'Não entendi' ? 'Não sei' : r);
              }}
            />
          </View>
        </View>
      )}

      <CardInfo
        colors={colors}
        titulo="O que isso significa?"
        texto={explicacaoExame(exame)}
      />

      {exame.situacao === 'Alterado' && (
        <CardInfo
          colors={colors}
          destaque
          titulo="Você não está sozinha"
          texto="Procure a UBS mais próxima ou converse com uma profissional. Quanto antes entender o resultado, melhor."
        />
      )}

      {exame.situacao !== 'Aguardando' && (
        <>
          <Secao colors={colors}>Atualizar situação</Secao>

          <Chips
            opcoes={SITUACOES_EXAME}
            valor={exame.situacao}
            onChange={onResultado}
            colors={colors}
          />
        </>
      )}

      <View style={{ height: 14 }} />

      <BotaoExcluir
        texto="Excluir exame"
        colors={colors}
        onConfirmar={onExcluir}
      />
    </>
  );
}

/* ---------------- VACINAS ---------------- */

function vacinasPendentes(vacinas) {
  const nomes = vacinas.map((v) => semAcento(v.nome));

  return VACINAS_SUGERIDAS.filter(
    (s) =>
      !nomes.some(
        (n) => n.startsWith(s.chave) || n.includes(s.chave)
      )
  );
}

function ListaVacinas({
  vacinas,
  onNova,
  onAbrir,
  onRegistrarSugerida,
  colors,
}) {
  const pendentes = vacinasPendentes(vacinas);

  const registradas = [...vacinas].sort((a, b) =>
    (b.data || '').localeCompare(a.data || '')
  );

  return (
    <>
      <ScaledText style={[styles.nota, { color: colors.muted, marginTop: 0 }]}>
        Lista sugerida pela sua idade. Confirme sempre na UBS, o calendário
        pode mudar.
      </ScaledText>

      <View
        style={[
          styles.lista,
          { borderColor: colors.border, backgroundColor: colors.card },
        ]}
      >
        {registradas.map((v, i) => (
          <Linha
            key={v.id}
            primeira={i === 0}
            colors={colors}
            titulo={v.nome}
            sub={[
              v.dose,
              v.data ? `Tomei · ${dataBr(v.data)}` : '',
            ]
              .filter(Boolean)
              .join(' · ')}
            tag="Em dia"
            tom="verde"
            onPress={() => onAbrir(v.id)}
          />
        ))}

        {pendentes.map((s, i) => (
          <Linha
            key={s.chave}
            primeira={registradas.length === 0 && i === 0}
            colors={colors}
            titulo={s.nome}
            sub={s.sub}
            tag="Pendente"
            tom="amarelo"
            onPress={() => onRegistrarSugerida(s.nome)}
          />
        ))}
      </View>

      <View style={{ height: 14 }} />

      <Botao
        texto="Já tomei uma vacina"
        colors={colors}
        onPress={() => onNova()}
      />
    </>
  );
}

function FormVacina({ nomeInicial = '', onSalvar, colors }) {
  const [nome, setNome] = useState(nomeInicial);
  const [dose, setDose] = useState(
    nomeInicial.startsWith('dT') ? 'Reforço' : 'Dose única'
  );
  const [data, setData] = useState(dataBr(hojeIso()));
  const [local, setLocal] = useState('');
  const [erro, setErro] = useState('');

  function salvar() {
    if (!nome.trim()) {
      return setErro('Preencha: Vacina.');
    }

    if (data && !brParaIso(data)) {
      return setErro('Data: use o formato DD/MM/AAAA.');
    }

    onSalvar({
      nome: nome.trim(),
      dose,
      data: data ? brParaIso(data) : null,
      local: local.trim(),
    });
  }

  return (
    <>
      <Campo
        label="Vacina"
        placeholder="Ex.: HPV"
        value={nome}
        onChangeText={(t) => {
          setNome(t);
          setErro('');
        }}
        obrigatorio
        colors={colors}
      />

      <Secao colors={colors}>Dose</Secao>

      <Chips
        opcoes={DOSES}
        valor={dose}
        onChange={setDose}
        colors={colors}
      />

      <View style={{ marginTop: 12 }}>
        <Campo
          label="Data"
          placeholder="DD/MM/AAAA"
          tipo="data"
          value={data}
          onChangeText={(t) => {
            setData(t);
            setErro('');
          }}
          colors={colors}
        />
      </View>

      <Campo
        label="Local"
        placeholder="Ex.: UBS Jardim Esperança"
        value={local}
        onChangeText={setLocal}
        colors={colors}
      />

      {!!erro && <ScaledText style={styles.erro}>{erro}</ScaledText>}

      <Botao texto="Salvar" colors={colors} onPress={salvar} />
    </>
  );
}

function DetalheVacina({ vacina, onExcluir, colors }) {
  if (!vacina) return null;

  return (
    <>
      <Detalhes
        colors={colors}
        linhas={[
          ['Dose', vacina.dose],
          ['Data', vacina.data ? dataBr(vacina.data) : ''],
          ['Local', vacina.local],
        ]}
      />

      <View style={{ marginTop: 12, flexDirection: 'row' }}>
        <Tag texto="Em dia" tom="verde" colors={colors} />
      </View>

      <View style={{ height: 14 }} />

      <BotaoExcluir
        texto="Excluir vacina"
        colors={colors}
        onConfirmar={onExcluir}
      />
    </>
  );
}

/* ---------------- MEDICAMENTOS ---------------- */

const subtituloMed = (m) =>
  m.tipo === 'DIU'
    ? `Colocado em ${mesAno(m.colocacao)} · vence em ${m.validade?.split('/')[1] || ''}`
    : [
        m.dosagem,
        m.frequencia,
        m.horario ? horaCurta(m.horario) : null,
      ]
        .filter(Boolean)
        .join(' · ') || 'Sem horário';

function ListaMedicamentos({ meds, onNovo, onAbrir, colors }) {
  return (
    <>
      {meds.length === 0 ? (
        <ScaledText style={[styles.vazio, { color: colors.muted }]}>
          Você ainda não adicionou nenhum medicamento.
        </ScaledText>
      ) : (
        <View
          style={[
            styles.lista,
            { borderColor: colors.border, backgroundColor: colors.card },
          ]}
        >
          {meds.map((m, i) => (
            <Linha
              key={m.id}
              primeira={i === 0}
              colors={colors}
              titulo={m.nome}
              sub={subtituloMed(m)}
              tag={
                m.tomadas?.includes(hojeIso())
                  ? 'Tomei hoje'
                  : m.lembrete
                    ? 'Ativo'
                    : ''
              }
              tom="verde"
              onPress={() => onAbrir(m.id)}
            />
          ))}
        </View>
      )}

      <View style={{ height: 14 }} />

      <Botao
        texto="+ Novo medicamento"
        colors={colors}
        onPress={onNovo}
      />
    </>
  );
}

function FormMedicamento({ onSalvar, colors }) {
  const [passo, setPasso] = useState(1);
  const [tipo, setTipo] = useState(null);
  const [nome, setNome] = useState('');
  const [dosagem, setDosagem] = useState('');
  const [modelo, setModelo] = useState('DIU de cobre');
  const [colocacao, setColocacao] = useState('');
  const [freq, setFreq] = useState('Todo dia');
  const [dias, setDias] = useState([]);
  const [horario, setHorario] = useState('');
  const [lembrete, setLembrete] = useState(true);
  const [erro, setErro] = useState('');

  const ehDiu = tipo === 'DIU ou implante';
  const total = ehDiu ? 2 : 4;

  function avancar() {
    setErro('');

    if (passo === 1) {
      if (!tipo) return setErro('Escolha o tipo.');
      return setPasso(2);
    }

    if (passo === 2) {
      if (ehDiu) {
        const iso = brParaIso(colocacao);

        if (!iso) {
          return setErro('Data da colocação: use o formato DD/MM/AAAA.');
        }

        const p = partesIso(iso);
        const validade = `${pad(p.m + 1)}/${Number(p.a) + MODELOS_DIU[modelo]}`;

        return onSalvar({
          tipo: 'DIU',
          nome: modelo,
          colocacao: iso,
          validade,
          anos: MODELOS_DIU[modelo],
          lembrete: false,
          tomadas: [],
        });
      }

      if (!nome.trim()) {
        return setErro('Preencha: Nome.');
      }

      return setPasso(3);
    }

    if (passo === 3) {
      if (freq === 'Dias específicos' && dias.length === 0) {
        return setErro('Escolha pelo menos um dia da semana.');
      }

      return setPasso(4);
    }

    if (horario && !horaValida(horario)) {
      return setErro('Horário: use o formato HH:MM.');
    }

    const semLembrete = freq === 'Só quando precisar';

    if (lembrete && !semLembrete && !horario) {
      return setErro('Informe o horário para receber o lembrete.');
    }

    const frequencia =
      freq === 'Dias específicos'
        ? DIAS_CURTOS
            .filter((d) => dias.includes(d))
            .map((d) => DIAS_LONGOS[DIAS_CURTOS.indexOf(d)])
            .join(', ')
        : freq;

    onSalvar({
      tipo,
      nome: nome.trim(),
      dosagem: dosagem.trim(),
      frequencia,
      horario: semLembrete ? '' : horario,
      lembrete: lembrete && !semLembrete && !!horario,
      tomadas: [],
    });
  }

  const alternarDia = (d) =>
    setDias((atual) =>
      atual.includes(d)
        ? atual.filter((x) => x !== d)
        : [...atual, d]
    );

  return (
    <>
      <Passos n={passo} total={total} colors={colors} />

      {passo === 1 && (
        <>
          <ScaledText style={[styles.pergunta, { color: colors.text }]}>
            Que tipo é?
          </ScaledText>

          <View
            style={[
              styles.lista,
              { borderColor: colors.border, backgroundColor: colors.card },
            ]}
          >
            {TIPOS_MED.map((t, i) => (
              <TouchableOpacity
                key={t.nome}
                style={[
                  styles.linha,
                  i > 0 && {
                    borderTopWidth: 1,
                    borderTopColor: colors.border,
                  },
                ]}
                activeOpacity={0.7}
                onPress={() => {
                  setTipo(t.nome);
                  setErro('');
                }}
                accessibilityRole="radio"
                accessibilityState={{ selected: tipo === t.nome }}
              >
                <View
                  style={[
                    styles.iconeTipo,
                    { backgroundColor: colors.iconBg },
                  ]}
                >
                  <Ionicons
                    name={t.icone}
                    size={18}
                    color={colors.wine}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <ScaledText style={[styles.rowTitle, { color: colors.text }]}>
                    {t.nome}
                  </ScaledText>

                  {!!t.sub && (
                    <ScaledText
                      style={[styles.rowSubtitle, { color: colors.muted }]}
                    >
                      {t.sub}
                    </ScaledText>
                  )}
                </View>

                {tipo === t.nome && (
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={colors.wine}
                  />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      {passo === 2 && !ehDiu && (
        <>
          <ScaledText style={[styles.pergunta, { color: colors.text }]}>
            Qual o nome?
          </ScaledText>

          <Campo
            label="Nome"
            placeholder="Ex.: Anticoncepcional, Vitamina D"
            value={nome}
            onChangeText={(t) => {
              setNome(t);
              setErro('');
            }}
            obrigatorio
            colors={colors}
          />

          <Campo
            label="Dosagem"
            placeholder="Ex.: 1 comprimido, 500 mg"
            value={dosagem}
            onChangeText={setDosagem}
            colors={colors}
          />
        </>
      )}

      {passo === 2 && ehDiu && (
        <>
          <ScaledText style={[styles.pergunta, { color: colors.text }]}>
            Registrar DIU ou implante
          </ScaledText>

          <Secao colors={colors}>Qual é?</Secao>

          <Chips
            opcoes={Object.keys(MODELOS_DIU)}
            valor={modelo}
            onChange={setModelo}
            colors={colors}
          />

          <View style={{ marginTop: 12 }}>
            <Campo
              label="Data da colocação"
              placeholder="DD/MM/AAAA"
              tipo="data"
              value={colocacao}
              onChangeText={(t) => {
                setColocacao(t);
                setErro('');
              }}
              obrigatorio
              colors={colors}
            />
          </View>

          <CardInfo
            colors={colors}
            titulo={`Duração do modelo: até ${MODELOS_DIU[modelo]} anos`}
            texto="Confirme a validade com a profissional que colocou."
          />
        </>
      )}

      {passo === 3 && (
        <>
          <ScaledText style={[styles.pergunta, { color: colors.text }]}>
            Com que frequência?
          </ScaledText>

          <View
            style={[
              styles.lista,
              { borderColor: colors.border, backgroundColor: colors.card },
            ]}
          >
            {FREQUENCIAS.map((f, i) => (
              <TouchableOpacity
                key={f}
                style={[
                  styles.linha,
                  i > 0 && {
                    borderTopWidth: 1,
                    borderTopColor: colors.border,
                  },
                ]}
                activeOpacity={0.7}
                onPress={() => {
                  setFreq(f);
                  setErro('');
                }}
              >
                <ScaledText
                  style={[
                    styles.rowTitle,
                    { color: colors.text, flex: 1 },
                  ]}
                >
                  {f}
                </ScaledText>

                {freq === f && (
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={colors.wine}
                  />
                )}
              </TouchableOpacity>
            ))}
          </View>

          {freq === 'Dias específicos' && (
            <>
              <Secao colors={colors}>Dias da semana</Secao>

              <Chips
                opcoes={DIAS_CURTOS}
                valor={dias}
                onChange={alternarDia}
                multi
                colors={colors}
              />
            </>
          )}
        </>
      )}

      {passo === 4 && (
        <>
          <ScaledText style={[styles.pergunta, { color: colors.text }]}>
            Horário e lembrete
          </ScaledText>

          {freq === 'Só quando precisar' ? (
            <CardInfo
              colors={colors}
              titulo="Sem horário fixo"
              texto="Esse medicamento fica na sua lista, sem lembrete. Você pode marcar “Tomei hoje” quando usar."
            />
          ) : (
            <>
              <Campo
                label="Horário"
                placeholder="HH:MM, ex.: 20:00"
                tipo="hora"
                value={horario}
                onChangeText={(t) => {
                  setHorario(t);
                  setErro('');
                }}
                colors={colors}
              />

              <View
                style={[
                  styles.switchLinha,
                  {
                    borderColor: colors.border,
                    backgroundColor: colors.card,
                  },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <ScaledText
                    style={[styles.rowTitle, { color: colors.text }]}
                  >
                    Lembrete discreto
                  </ScaledText>

                  <ScaledText
                    style={[styles.rowSubtitle, { color: colors.muted }]}
                  >
                    Aparece como “Hora do remédio”
                  </ScaledText>
                </View>

                <Switch
                  value={lembrete}
                  onValueChange={setLembrete}
                  trackColor={{
                    false: colors.border,
                    true: colors.wine,
                  }}
                  thumbColor={WHITE}
                  activeThumbColor={WHITE}
                  ios_backgroundColor={colors.border}
                />
              </View>
            </>
          )}
        </>
      )}

      {!!erro && <ScaledText style={styles.erro}>{erro}</ScaledText>}

      <View style={{ height: 6 }} />

      <Botao
        texto={
          passo === total
            ? ehDiu
              ? 'Salvar'
              : 'Salvar medicamento'
            : 'Continuar'
        }
        colors={colors}
        onPress={avancar}
      />

      {passo > 1 && (
        <Botao
          texto="Voltar"
          tipo="secundario"
          colors={colors}
          onPress={() => {
            setErro('');
            setPasso(passo - 1);
          }}
        />
      )}
    </>
  );
}

function ultimos7Dias(tomadas = []) {
  const dias = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);

    dias.push(
      `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    );
  }

  return dias.map((d) => tomadas.includes(d));
}

function DetalheMedicamento({
  med,
  onTomei,
  onLembrete,
  onExcluir,
  colors,
}) {
  if (!med) return null;

  if (med.tipo === 'DIU') {
    return (
      <>
        <CardInfo
          colors={colors}
          titulo="Validade estimada"
          texto={`${med.validade || ''} (confirme com a profissional que colocou)`}
        />

        <Detalhes
          colors={colors}
          linhas={[
            ['Colocação', mesAno(med.colocacao)],
            ['Duração do modelo', med.anos ? `${med.anos} anos` : ''],
          ]}
        />

        <View style={{ height: 14 }} />

        <BotaoExcluir
          texto="Excluir registro"
          colors={colors}
          onConfirmar={onExcluir}
        />
      </>
    );
  }

  const tomeiHoje = !!med.tomadas?.includes(hojeIso());
  const semanas = ultimos7Dias(med.tomadas);
  const podeLembrar = !!med.horario;

  return (
    <>
      <Detalhes
        colors={colors}
        linhas={[
          ['Tipo', med.tipo],
          ['Dosagem', med.dosagem],
          ['Frequência', med.frequencia],
          ['Horário', med.horario],
        ]}
      />

      <View
        style={[
          styles.infoCard,
          {
            borderColor: colors.border,
            backgroundColor: colors.card,
          },
        ]}
      >
        <ScaledText style={[styles.infoTitulo, { color: colors.text }]}>
          Últimos 7 dias
        </ScaledText>

        <View style={styles.barras}>
          {semanas.map((feito, i) => (
            <View
              key={i}
              style={[
                styles.barra,
                {
                  backgroundColor: feito ? colors.wine : colors.border,
                },
              ]}
            />
          ))}
        </View>
      </View>

      {podeLembrar && (
        <View
          style={[
            styles.switchLinha,
            {
              borderColor: colors.border,
              backgroundColor: colors.card,
            },
          ]}
        >
          <View style={{ flex: 1 }}>
            <ScaledText style={[styles.rowTitle, { color: colors.text }]}>
              Lembrete
            </ScaledText>

            <ScaledText style={[styles.rowSubtitle, { color: colors.muted }]}>
              {med.lembrete ? 'Ligado' : 'Pausado'}
            </ScaledText>
          </View>

          <Switch
            value={!!med.lembrete}
            onValueChange={onLembrete}
            trackColor={{
              false: colors.border,
              true: colors.wine,
            }}
            thumbColor={WHITE}
            activeThumbColor={WHITE}
            ios_backgroundColor={colors.border}
          />
        </View>
      )}

      <View style={{ height: 6 }} />

      <Botao
        texto={tomeiHoje ? 'Desfazer “Tomei hoje”' : 'Tomei hoje'}
        tipo={tomeiHoje ? 'secundario' : 'primario'}
        colors={colors}
        onPress={onTomei}
      />

      <BotaoExcluir
        texto="Excluir medicamento"
        colors={colors}
        onConfirmar={onExcluir}
      />
    </>
  );
}

/* ---------------- ABA SAÚDE ---------------- */

export default function AbaSaude({ colors }) {
  const { user, isGuest } = useAuth();
  const { preferences } = usePreferences();

  const prefsNotificacao = preferences?.preferenciasNotificacaoUsuario;
  const usuarioId = user?.codUsuario ?? user?.id;
  const autenticado = !!usuarioId && !isGuest;

  const [dados, setDados] = useState({
    exames: [],
    vacinas: [],
    medicamentos: [],
  });

  const [carregou, setCarregou] = useState(false);
  const [erroCarregamento, setErroCarregamento] = useState('');

  const [pilha, setPilha] = useState([]);

  /* ---------------- carregar dados da API ---------------- */

  const carregarDados = useCallback(async () => {
    const resposta = await buscarDadosSaude();

    setDados({
      exames: Array.isArray(resposta?.exames) ? resposta.exames : [],
      vacinas: Array.isArray(resposta?.vacinas) ? resposta.vacinas : [],
      medicamentos: Array.isArray(resposta?.medicamentos)
        ? resposta.medicamentos.map((m) => ({
            ...m,
            tomadas: Array.isArray(m.tomadas) ? m.tomadas : [],
          }))
        : [],
    });
  }, []);

  useEffect(() => {
    let ativo = true;

    async function iniciar() {
      setCarregou(false);
      setErroCarregamento('');

      if (!autenticado && !isGuest) {
        setDados({
          exames: [],
          vacinas: [],
          medicamentos: [],
        });

        setCarregou(true);
        return;
      }

      try {
        const resposta = await buscarDadosSaude();

        if (!ativo) return;

        setDados({
          exames: Array.isArray(resposta?.exames) ? resposta.exames : [],
          vacinas: Array.isArray(resposta?.vacinas) ? resposta.vacinas : [],
          medicamentos: Array.isArray(resposta?.medicamentos)
            ? resposta.medicamentos.map((m) => ({
                ...m,
                tomadas: Array.isArray(m.tomadas) ? m.tomadas : [],
              }))
            : [],
        });
      } catch (error) {
        if (!ativo) return;

        setErroCarregamento(
          error?.response?.data?.message ||
            'Não foi possível carregar seus dados de saúde.'
        );
      } finally {
        if (ativo) setCarregou(true);
      }
    }

    iniciar();

    return () => {
      ativo = false;
    };
  }, [autenticado, usuarioId]);

  /* ---------------- sincronização dos lembretes ---------------- */

  useEffect(() => {
    if (!carregou || !autenticado) return;

    sincronizarLembretes(
      {
        medicamentos: dados.medicamentos.map((m) => ({
          codMedicamento: m.id,
          nomeMedicamento: m.nome,
          dosagemMedicamento: m.dosagem,
          frequenciaMedicamento: m.frequencia,
          horarioMedicamento: m.horario,
          lembreteMedicamento: m.lembrete,
        })),
        consultas: [],
      },
      prefsNotificacao
    );
  }, [
    carregou,
    autenticado,
    dados.medicamentos,
    prefsNotificacao,
  ]);

  /* ---------------- navegação do painel ---------------- */

  const atual = pilha[pilha.length - 1];

  const abrir = (tela) => setPilha((p) => [...p, tela]);

  const voltar = () => setPilha((p) => p.slice(0, -1));

  const fechar = () => setPilha([]);

  const trocarPor = (tela) => setPilha([tela]);

  const hoje = hojeIso();

  const pendentes = useMemo(
    () => vacinasPendentes(dados.vacinas),
    [dados.vacinas]
  );

  const aguardando = dados.exames.filter(
    (e) => e.situacao === 'Aguardando'
  ).length;

  const ultimaVacina = [...dados.vacinas].sort((a, b) =>
    (b.data || '').localeCompare(a.data || '')
  )[0];

  /* ---------------- operações na API ---------------- */

  async function adicionar(lista, item) {
    if (!autenticado) {
      Alert.alert(
        'Entre na sua conta',
        'Faça login para salvar seus registros de saúde.'
      );
      return false;
    }

    try {
      if (lista === 'exames') {
        await adicionarExame({
          tipo: item.tipo,
          nome: item.nome,
          data: item.data,
          situacao: item.situacao,
          observacao: item.observacao,
        });
      }

      if (lista === 'vacinas') {
        await adicionarVacina({
          nome: item.nome,
          dose: item.dose,
          data: item.data,
          local: item.local,
        });
      }

      if (lista === 'medicamentos') {
        if (item.tipo === 'DIU') {
          await adicionarMetodoContraceptivo({
            nome: item.nome,
            colocacao: item.colocacao,
            validade: item.validade,
            anos: item.anos,
          });
        } else {
          await adicionarMedicamento({
            tipo: item.tipo,
            nome: item.nome,
            dosagem: item.dosagem,
            frequencia: item.frequencia,
            horario: item.horario,
            lembrete: item.lembrete,
          });
        }
      }

      await carregarDados();
      return true;
    } catch (error) {
      mostrarErro(error, 'Não foi possível salvar o registro.');
      return false;
    }
  }

  async function remover(lista, id) {
    if (!autenticado) return;

    const registro = dados[lista].find((x) => x.id === id);

    if (!registro) {
      Alert.alert('Atenção', 'Não foi possível localizar esse registro.');
      return;
    }

    try {
      if (lista === 'exames') {
        await excluirExame(id);
      }

      if (lista === 'vacinas') {
        await excluirVacina(id);
      }

      if (lista === 'medicamentos') {
        if (registro.tipo === 'DIU') {
          await excluirMetodoContraceptivo(id);
        } else {
          await excluirMedicamento(id);
        }
      }

      await carregarDados();
      voltar();
    } catch (error) {
      mostrarErro(error, 'Não foi possível excluir o registro.');
    }
  }

  async function atualizar(lista, id, mudanca) {
    if (!autenticado) return;

    const registro = dados[lista].find((x) => x.id === id);

    if (!registro) return;

    const alteracoes = mudanca(registro);

    try {
      if (lista === 'exames') {
        await atualizarExame(id, {
          situacao: alteracoes.situacao,
        });
      }

      if (lista === 'medicamentos') {
        await atualizarMedicamento(id, {
          lembrete: alteracoes.lembrete,
        });
      }

      await carregarDados();
    } catch (error) {
      mostrarErro(error, 'Não foi possível atualizar o registro.');
    }
  }

  const alternarLembrete = (id, valor) =>
    atualizar('medicamentos', id, () => ({
      lembrete: valor,
    }));

  async function alternarTomei(id) {
    if (!autenticado) return;

    try {
      await alternarTomadaMedicamento(id, hoje);
      await carregarDados();
    } catch (error) {
      mostrarErro(error, 'Não foi possível atualizar a tomada do medicamento.');
    }
  }

  /* ---------------- dados selecionados ---------------- */

  const exame = atual?.id
    ? dados.exames.find((e) => e.id === atual.id)
    : null;

  const vacina = atual?.id
    ? dados.vacinas.find((v) => v.id === atual.id)
    : null;

  const med = atual?.id
    ? dados.medicamentos.find((m) => m.id === atual.id)
    : null;

  const card = [
    styles.card,
    {
      backgroundColor: colors.card,
      borderColor: colors.border,
    },
  ];

  /* ---------------- conteúdo do painel ---------------- */

  let titulo = '';
  let corpo = null;

  switch (atual?.v) {
    case 'exames':
      titulo = 'Meus exames';

      corpo = (
        <ListaExames
          exames={dados.exames}
          colors={colors}
          onNovo={() => abrir({ v: 'exameForm' })}
          onAbrir={(id) => abrir({ v: 'exameDet', id })}
        />
      );
      break;

    case 'exameForm':
      titulo = 'Novo exame';

      corpo = (
        <FormExame
          colors={colors}
          onSalvar={async (e) => {
            const sucesso = await adicionar('exames', e);
            if (sucesso) trocarPor({ v: 'exames' });
          }}
        />
      );
      break;

    case 'exameDet':
      titulo = exame?.nome || 'Exame';

      corpo = (
        <DetalheExame
          key={exame?.id}
          exame={exame}
          colors={colors}
          onResultado={(s) =>
            atualizar('exames', exame.id, () => ({
              situacao: s,
            }))
          }
          onExcluir={() => remover('exames', exame.id)}
        />
      );
      break;

    case 'vacinas':
      titulo = 'Vacinas';

      corpo = (
        <ListaVacinas
          vacinas={dados.vacinas}
          colors={colors}
          onNova={() => abrir({ v: 'vacinaForm' })}
          onRegistrarSugerida={(nome) =>
            abrir({ v: 'vacinaForm', nome })
          }
          onAbrir={(id) => abrir({ v: 'vacinaDet', id })}
        />
      );
      break;

    case 'vacinaForm':
      titulo = 'Registrar vacina';

      corpo = (
        <FormVacina
          nomeInicial={atual.nome || ''}
          colors={colors}
          onSalvar={async (v) => {
            const sucesso = await adicionar('vacinas', v);
            if (sucesso) trocarPor({ v: 'vacinas' });
          }}
        />
      );
      break;

    case 'vacinaDet':
      titulo = vacina?.nome || 'Vacina';

      corpo = (
        <DetalheVacina
          vacina={vacina}
          colors={colors}
          onExcluir={() => remover('vacinas', vacina.id)}
        />
      );
      break;

    case 'meds':
      titulo = 'Medicamentos';

      corpo = (
        <ListaMedicamentos
          meds={dados.medicamentos}
          colors={colors}
          onNovo={() => abrir({ v: 'medForm' })}
          onAbrir={(id) => abrir({ v: 'medDet', id })}
        />
      );
      break;

    case 'medForm':
      titulo = 'Novo medicamento';

      corpo = (
        <FormMedicamento
          colors={colors}
          onSalvar={async (m) => {
            const sucesso = await adicionar('medicamentos', m);
            if (sucesso) trocarPor({ v: 'meds' });
          }}
        />
      );
      break;

    case 'medDet':
      titulo = med?.nome || 'Medicamento';

      corpo = (
        <DetalheMedicamento
          med={med}
          colors={colors}
          onTomei={() => alternarTomei(med.id)}
          onLembrete={(v) => alternarLembrete(med.id, v)}
          onExcluir={() => remover('medicamentos', med.id)}
        />
      );
      break;

    default:
      break;
  }

  /* ---------------- renderização ---------------- */

  return (
    <>
      <ScaledText style={[styles.mainTitle, { color: colors.text }]}>
        Sua saúde
      </ScaledText>

      {!autenticado && (
        <ScaledText style={[styles.aviso, { color: colors.muted }]}>
          {isGuest
            ? 'Modo demonstração: estes são dados de exemplo. Entre na sua conta para consultar e salvar seus registros de saúde.'
            : 'Entre na sua conta para consultar e salvar seus registros de saúde.'}
        </ScaledText>
      )}

      {!!erroCarregamento && (
        <View
          style={[
            styles.erroBox,
            {
              backgroundColor: colors.iconBg,
              borderColor: colors.border,
            },
          ]}
        >
          <ScaledText style={styles.erro}>
            {erroCarregamento}
          </ScaledText>

          <Botao
            texto="Tentar novamente"
            tipo="secundario"
            colors={colors}
            onPress={async () => {
              try {
                setErroCarregamento('');
                setCarregou(false);
                await carregarDados();
              } catch (error) {
                setErroCarregamento(
                  error?.response?.data?.message ||
                    'Não foi possível carregar seus dados.'
                );
              } finally {
                setCarregou(true);
              }
            }}
          />
        </View>
      )}

      {!carregou && autenticado && (
        <ScaledText style={[styles.vazio, { color: colors.muted }]}>
          Carregando seus dados de saúde...
        </ScaledText>
      )}

      {/* EXAMES + VACINAS */}

      <View style={styles.duoRow}>
        <View style={[card, styles.duoCard]}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setPilha([{ v: 'exames' }])}
            accessibilityRole="button"
          >
            <ScaledText style={[styles.duoTitle, { color: colors.text }]}>
              Meus exames
            </ScaledText>

            <ScaledText
              style={[styles.duoSub, { color: colors.muted }]}
              numberOfLines={2}
            >
              {dados.exames.length === 0
                ? 'Nenhum ainda'
                : `${dados.exames.length} ${
                    dados.exames.length === 1 ? 'exame' : 'exames'
                  }${aguardando ? ` · ${aguardando} aguardando` : ''}`}
            </ScaledText>
          </TouchableOpacity>

          <BotaoAdicionar
            colors={colors}
            onPress={() => setPilha([{ v: 'exameForm' }])}
          />
        </View>

        <View style={[card, styles.duoCard]}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setPilha([{ v: 'vacinas' }])}
            accessibilityRole="button"
          >
            <ScaledText style={[styles.duoTitle, { color: colors.text }]}>
              Vacinas
            </ScaledText>

            <ScaledText
              style={[styles.duoSub, { color: colors.muted }]}
              numberOfLines={2}
            >
              {ultimaVacina
                ? `${ultimaVacina.nome}${
                    ultimaVacina.data
                      ? ` · ${mesAno(ultimaVacina.data)}`
                      : ''
                  }`
                : 'Nenhuma ainda'}
              {pendentes.length
                ? ` · ${pendentes.length} ${
                    pendentes.length === 1 ? 'pendente' : 'pendentes'
                  }`
                : ''}
            </ScaledText>
          </TouchableOpacity>

          <BotaoAdicionar
            colors={colors}
            onPress={() => setPilha([{ v: 'vacinaForm' }])}
          />
        </View>
      </View>

      {/* MEUS MEDICAMENTOS */}

      <View style={[card, styles.bigCard]}>
        <ScaledText style={[styles.cardTitle, { color: colors.text }]}>
          Meus medicamentos
        </ScaledText>

        {dados.medicamentos.length === 0 && (
          <ScaledText style={[styles.vazio, { color: colors.muted }]}>
            Adicione seus remédios para receber lembretes no horário.
          </ScaledText>
        )}

        {dados.medicamentos.map((m, i) => (
          <View
            key={m.id}
            style={[
              styles.medRow,
              i > 0 && {
                borderTopWidth: 1,
                borderTopColor: colors.border,
              },
            ]}
          >
            <TouchableOpacity
              style={{ flex: 1 }}
              activeOpacity={0.7}
              onPress={() =>
                setPilha([
                  { v: 'meds' },
                  { v: 'medDet', id: m.id },
                ])
              }
              accessibilityRole="button"
            >
              <ScaledText style={[styles.rowTitle, { color: colors.text }]}>
                {m.nome}
              </ScaledText>

              <ScaledText
                style={[styles.rowSubtitle, { color: colors.muted }]}
              >
                {subtituloMed(m)}
              </ScaledText>
            </TouchableOpacity>

            {m.tipo !== 'DIU' && !!m.horario && (
              <Switch
                value={!!m.lembrete}
                onValueChange={(v) => alternarLembrete(m.id, v)}
                trackColor={{
                  false: colors.border,
                  true: colors.wine,
                }}
                thumbColor={WHITE}
                activeThumbColor={WHITE}
                ios_backgroundColor={colors.border}
                style={styles.switch}
              />
            )}
          </View>
        ))}

        <View style={styles.cardFooter}>
          <BotaoAdicionar
            colors={colors}
            onPress={() => setPilha([{ v: 'medForm' }])}
          />
        </View>
      </View>

      {/* PAINEL */}

      <Modal
        visible={pilha.length > 0}
        animationType="slide"
        onRequestClose={() =>
          pilha.length > 1 ? voltar() : fechar()
        }
      >
        <SafeAreaView
          style={[
            styles.painel,
            { backgroundColor: colors.background },
          ]}
        >
          <View
            style={[
              styles.painelTopo,
              { borderBottomColor: colors.border },
            ]}
          >
            <TouchableOpacity
              onPress={pilha.length > 1 ? voltar : fechar}
              hitSlop={{
                top: 10,
                bottom: 10,
                left: 10,
                right: 10,
              }}
              accessibilityRole="button"
              accessibilityLabel={pilha.length > 1 ? 'Voltar' : 'Fechar'}
            >
              <Ionicons
                name={pilha.length > 1 ? 'chevron-back' : 'close'}
                size={24}
                color={colors.text}
              />
            </TouchableOpacity>

            <ScaledText
              style={[styles.painelTitulo, { color: colors.text }]}
              numberOfLines={1}
            >
              {titulo}
            </ScaledText>

            <View style={{ width: 24 }} />
          </View>

          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <ScrollView
              contentContainerStyle={styles.painelCorpo}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {corpo}
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </>
  );
}

const cardShadow = {
  shadowColor: '#A81D37',
  shadowOpacity: 0.1,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
};

const styles = StyleSheet.create({
  mainTitle: {
    fontSize: 22,
    fontFamily: FONT.titleBold,
    marginBottom: 14,
  },

  card: {
    borderWidth: 1,
    borderRadius: 18,
    ...cardShadow,
  },

  duoRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },

  duoCard: {
    flex: 1,
    padding: 14,
    justifyContent: 'space-between',
    minHeight: 112,
  },

  duoTitle: {
    fontSize: 14,
    fontFamily: FONT.bold,
  },

  duoSub: {
    fontSize: 11,
    fontFamily: FONT.regular,
    marginTop: 3,
    marginBottom: 10,
  },

  bigCard: {
    padding: 16,
    marginBottom: 14,
  },

  cardTitle: {
    fontSize: 16,
    fontFamily: FONT.titleBold,
    marginBottom: 10,
  },

  cardFooter: {
    marginTop: 12,
    alignItems: 'flex-start',
  },

  medRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },

  rowTitle: {
    fontSize: 13,
    fontFamily: FONT.bold,
  },

  rowSubtitle: {
    fontSize: 11,
    fontFamily: FONT.regular,
    marginTop: 2,
  },

  switch: {
    transform: [{ scale: 0.9 }],
  },

  vazio: {
    fontSize: 12,
    fontFamily: FONT.regular,
    lineHeight: 17,
    paddingVertical: 6,
  },

  aviso: {
    fontSize: 12,
    fontFamily: FONT.regular,
    marginBottom: 10,
  },

  erroBox: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },

  addButton: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    paddingVertical: 5,
    paddingHorizontal: 14,
  },

  addButtonText: {
    fontSize: 12,
    fontFamily: FONT.bold,
  },

  /* painel */

  painel: {
    flex: 1,
  },

  painelTopo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },

  painelTitulo: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontFamily: FONT.titleBold,
    marginHorizontal: 12,
  },

  painelCorpo: {
    padding: 20,
    paddingBottom: 40,
  },

  lista: {
    borderWidth: 1,
    borderRadius: 18,
    overflow: 'hidden',
  },

  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 14,
  },

  iconeTipo: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  detalheLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 14,
  },

  detalheLabel: {
    fontSize: 12,
    fontFamily: FONT.regular,
  },

  detalheValor: {
    fontSize: 13,
    fontFamily: FONT.bold,
    flexShrink: 1,
    textAlign: 'right',
    marginLeft: 12,
  },

  tag: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },

  tagText: {
    fontSize: 11,
    fontFamily: FONT.bold,
  },

  secao: {
    fontSize: 12,
    fontFamily: FONT.bold,
    marginTop: 16,
    marginBottom: 8,
  },

  pergunta: {
    fontSize: 22,
    lineHeight: 28,
    fontFamily: FONT.titleBold,
    marginBottom: 14,
  },

  nota: {
    fontSize: 12,
    fontFamily: FONT.regular,
    lineHeight: 17,
    marginTop: 12,
    marginBottom: 14,
  },

  infoCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
  },

  infoTitulo: {
    fontSize: 14,
    fontFamily: FONT.bold,
  },

  infoTexto: {
    fontSize: 12,
    fontFamily: FONT.regular,
    lineHeight: 17,
    marginTop: 4,
  },

  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  chip: {
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },

  chipText: {
    fontSize: 12,
    fontFamily: FONT.bold,
  },

  field: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 6,
    marginBottom: 10,
  },

  fieldLabel: {
    fontSize: 10,
    fontFamily: FONT.bold,
  },

  fieldInput: {
    fontSize: 15,
    fontFamily: FONT.regular,
    paddingVertical: 2,
    paddingHorizontal: 0,
    outlineStyle: 'none',
  },

  erro: {
    color: '#C62840',
    fontSize: 12,
    fontFamily: FONT.bold,
    marginTop: 6,
    marginBottom: 6,
  },

  switchLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 12,
  },

  barras: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 12,
  },

  barra: {
    flex: 1,
    height: 9,
    borderRadius: 5,
  },

  passosBarra: {
    flexDirection: 'row',
    gap: 6,
  },

  passo: {
    flex: 1,
    height: 5,
    borderRadius: 3,
  },

  passoTexto: {
    fontSize: 11,
    fontFamily: FONT.regular,
    marginTop: 6,
  },

  btn: {
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },

  btnText: {
    fontSize: 15,
    fontFamily: FONT.bold,
  },

  confirmaBox: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    marginTop: 10,
  },

  confirmaTexto: {
    fontSize: 13,
    fontFamily: FONT.bold,
    lineHeight: 18,
  },

  confirmaAcoes: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
});
