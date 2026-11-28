
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text as ScaledText, TextInput as ScaledTextInput } from '../../context/ScaledText';
import { useUsuarioExibicao } from '../../context/AuthContext';
import api from '../../api/api';

/* ---------------- configurações ---------------- */

const FONT = {
  titleSemi: 'BricolageGrotesque_600SemiBold',
  titleBold: 'BricolageGrotesque_700Bold',
  titleExtra: 'BricolageGrotesque_800ExtraBold',
  regular: 'Nunito_400Regular',
  medium: 'Nunito_500Medium',
  bold: 'Nunito_700Bold',
};

const WHITE = '#FFFFFF';

const ICONES_HUMOR = [
  require('../../assets/icon-humor-muito-triste.png'),
  require('../../assets/icon-humor-triste.png'),
  require('../../assets/icon-humor-neutro.png'),
  require('../../assets/icon-humor-feliz.png'),
  require('../../assets/icon-humor-muito-feliz.png'),
];

const HUMORES = [
  { nome: 'Muito mal', cor: '#F4B6C2', fg: '#A8192E' },
  { nome: 'Mal', cor: '#F9D4C2', fg: '#9A4A22' },
  { nome: 'Neutra', cor: '#F5E1A4', fg: '#7A5B12' },
  { nome: 'Bem', cor: '#D6EBC4', fg: '#3F8557' },
  { nome: 'Ótima', cor: '#C5E8CC', fg: '#2F7048' },
];

const HUMOR_PARA_API = [
  'pessimo',
  'ruim',
  'neutro',
  'bom',
  'otimo',
];

const HUMOR_DA_API = {
  pessimo: 0,
  ruim: 1,
  neutro: 2,
  bom: 3,
  otimo: 4,
};

const INFLUENCIAS = [
  'Sono',
  'Escola',
  'Trabalho',
  'Família',
  'Amizades',
  'Namoro',
  'Dinheiro',
  'Corpo',
];

const FILTROS = [
  'Todas',
  'Dias bons',
  'Dias neutros',
  'Dias difíceis',
];

const IDEIAS = [
  'Uma coisa pequena que me fez bem hoje foi…',
  'Hoje o meu corpo me pediu…',
  'Algo que eu gostaria de dizer para mim mesma é…',
  'Quem me deixou mais leve hoje foi…',
  'O que eu quero deixar para trás hoje é…',
  'Uma conquista de hoje, mesmo pequena, foi…',
  'Se eu pudesse pedir uma coisa amanhã, seria…',
];

const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril',
  'maio', 'junho', 'julho', 'agosto',
  'setembro', 'outubro', 'novembro', 'dezembro',
];

const MESES_CURTOS = [
  'jan', 'fev', 'mar', 'abr', 'mai', 'jun',
  'jul', 'ago', 'set', 'out', 'nov', 'dez',
];

const DIAS_INICIAL = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

/* ---------------- datas ---------------- */

const pad = (n) => String(n).padStart(2, '0');

const paraIso = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const deIso = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const somarDias = (d, n) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

function rotuloData(iso) {
  const hoje = new Date();

  if (iso === paraIso(hoje)) return 'Hoje';
  if (iso === paraIso(somarDias(hoje, -1))) return 'Ontem';

  const d = deIso(iso);
  return `${d.getDate()} de ${MESES_CURTOS[d.getMonth()]}`;
}

const dataLonga = (iso) => {
  const d = deIso(iso);
  return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
};

const tituloMes = (iso) => {
  const d = deIso(iso);
  return `${MESES[d.getMonth()]} ${d.getFullYear()}`;
};

const grupoDoHumor = (h) =>
  h >= 3 ? 'Dias bons' : h === 2 ? 'Dias neutros' : 'Dias difíceis';

/* ---------------- conversão API ---------------- */

// Converte uma entrada recebida do Laravel para o formato da interface.
function converterEntradaApi(entrada) {
  // A API envia a data em UTC; converte para o horário local do aparelho,
  // senão um registro feito à noite cai no dia seguinte e some de "Sua semana".
  const bruto = String(entrada.dataRegistro || '').replace(' ', 'T');
  const temFuso = /(Z|[+-]\d{2}:?\d{2})$/.test(bruto);
  const dataLocal = bruto ? new Date(temFuso ? bruto : `${bruto}Z`) : null;
  const valida = dataLocal && !Number.isNaN(dataLocal.getTime());

  return {
    id: String(entrada.codEntrada),
    data: valida ? paraIso(dataLocal) : bruto.slice(0, 10),
    hora: valida ? `${pad(dataLocal.getHours())}:${pad(dataLocal.getMinutes())}` : bruto.slice(11, 16),
    humor: HUMOR_DA_API[entrada.humor],
    influencias: (entrada.influencias || [])
      .map((item) =>
        typeof item === 'string' ? item : item.influencia
      )
      .filter(Boolean),
    texto: entrada.textoDiario || '',
  };
}

/* ---------------- peças ---------------- */

function HumorIcone({ humor, tamanho = 25 }) {
  return (
    <Image
      source={ICONES_HUMOR[humor]}
      style={{ width: tamanho, height: tamanho }}
      resizeMode="contain"
    />
  );
}

function Botao({
  texto,
  onPress,
  colors,
  tipo = 'primario',
  desabilitado,
}) {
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

function BotaoExcluir({ onConfirmar, colors }) {
  const [confirmando, setConfirmando] = useState(false);

  if (!confirmando) {
    return (
      <Botao
        texto="Excluir anotação"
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
        {
          borderColor: colors.border,
          backgroundColor: colors.iconBg,
        },
      ]}
    >
      <ScaledText
        style={[styles.confirmaTexto, { color: colors.text }]}
      >
        Excluir esta anotação? Essa ação não pode ser desfeita.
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
  const ativo = (o) =>
    multi ? valor.includes(o) : valor === o;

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

function SeletorHumor({ valor, onChange, colors }) {
  return (
    <View>
      <View style={styles.moodRow}>
        {HUMORES.map((h, i) => {
          const ativo = valor === i;

          return (
            <TouchableOpacity
              key={h.nome}
              style={[
                styles.moodButton,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.card,
                },
                ativo && {
                  backgroundColor: h.cor,
                  borderColor: h.fg,
                },
              ]}
              activeOpacity={0.8}
              onPress={() => onChange(i)}
              accessibilityRole="button"
              accessibilityLabel={h.nome}
              accessibilityState={{ selected: ativo }}
            >
              <HumorIcone humor={i} />
            </TouchableOpacity>
          );
        })}
      </View>

      <ScaledText
        style={[
          styles.moodLabel,
          {
            color:
              valor == null ? colors.muted : HUMORES[valor].fg,
          },
        ]}
      >
        {valor == null
          ? 'Toque para escolher'
          : HUMORES[valor].nome}
      </ScaledText>
    </View>
  );
}

const Secao = ({ children, colors }) => (
  <ScaledText style={[styles.secao, { color: colors.muted }]}>
    {children}
  </ScaledText>
);

/* ---------------- formulário ---------------- */

function FormNota({
  inicial,
  onSalvar,
  colors,
  salvando,
}) {
  const [passo, setPasso] = useState(inicial?.id ? 3 : 1);
  const [humor, setHumor] = useState(inicial?.humor ?? null);
  const [infl, setInfl] = useState(inicial?.influencias ?? []);
  const [texto, setTexto] = useState(inicial?.texto ?? '');
  const [erro, setErro] = useState('');

  const total = 3;
  const ideia = IDEIAS[new Date().getDay() % IDEIAS.length];

  const alternar = (o) => {
    setInfl((a) =>
      a.includes(o)
        ? a.filter((x) => x !== o)
        : [...a, o]
    );
  };

  function avancar() {
    setErro('');

    if (passo === 1) {
      if (humor == null) {
        setErro('Escolha como foi o seu dia.');
        return;
      }

      setPasso(2);
      return;
    }

    if (passo === 2) {
      setPasso(3);
      return;
    }

    onSalvar({
      id: inicial?.id ?? null,
      humor,
      influencias: infl,
      texto: texto.trim(),
    });
  }

  return (
    <>
      <View style={{ marginBottom: 14 }}>
        <View style={styles.passosBarra}>
          {Array.from({ length: total }, (_, i) => (
            <View
              key={i}
              style={[
                styles.passo,
                {
                  backgroundColor:
                    i < passo ? colors.wine : colors.border,
                },
              ]}
            />
          ))}
        </View>

        <ScaledText
          style={[styles.passoTexto, { color: colors.muted }]}
        >
          Passo {passo} de {total}
        </ScaledText>
      </View>

      {passo === 1 && (
        <>
          <ScaledText
            style={[styles.pergunta, { color: colors.text }]}
          >
            Como foi seu dia?
          </ScaledText>

          <SeletorHumor
            valor={humor}
            onChange={(v) => {
              setHumor(v);
              setErro('');
            }}
            colors={colors}
          />
        </>
      )}

      {passo === 2 && (
        <>
          <ScaledText
            style={[styles.pergunta, { color: colors.text }]}
          >
            O que influenciou?
          </ScaledText>

          <ScaledText
            style={[styles.dica, { color: colors.muted }]}
          >
            Marque quantos quiser.
          </ScaledText>

          <Chips
            opcoes={INFLUENCIAS}
            valor={infl}
            onChange={alternar}
            multi
            colors={colors}
          />
        </>
      )}

      {passo === 3 && (
        <>
          <ScaledText
            style={[styles.pergunta, { color: colors.text }]}
          >
            Quer escrever mais?
          </ScaledText>

          <View
            style={[
              styles.ideiaBox,
              {
                backgroundColor: colors.iconBg,
                borderColor: colors.border,
              },
            ]}
          >
            <Ionicons
              name="sparkles-outline"
              size={16}
              color={colors.wine}
            />

            <ScaledText
              style={[styles.ideiaTexto, { color: colors.text }]}
            >
              {ideia}
            </ScaledText>
          </View>

          <View
            style={[
              styles.textArea,
              {
                borderColor: colors.border,
                backgroundColor: colors.input || colors.card,
              },
            ]}
          >
            <ScaledText
              style={[styles.fieldLabel, { color: colors.wine }]}
            >
              Opcional · só você lê
            </ScaledText>

            <ScaledTextInput
              style={[
                styles.textAreaInput,
                { color: colors.text },
              ]}
              placeholder="Escreva do seu jeito…"
              placeholderTextColor="#B9A0A8"
              value={texto}
              onChangeText={setTexto}
              multiline
              maxLength={1000}
            />
          </View>

          <ScaledText
            style={[styles.contador, { color: colors.muted }]}
          >
            {texto.length} / 1000
          </ScaledText>
        </>
      )}

      {!!erro && (
        <ScaledText style={styles.erro}>
          {erro}
        </ScaledText>
      )}

      <View style={{ height: 6 }} />

      <Botao
        texto={
          passo === total
            ? salvando
              ? 'Salvando...'
              : 'Salvar no diário'
            : 'Continuar'
        }
        colors={colors}
        onPress={avancar}
        desabilitado={salvando}
      />

      {passo > 1 && !inicial?.id && (
        <Botao
          texto="Voltar"
          tipo="secundario"
          colors={colors}
          onPress={() => {
            setErro('');
            setPasso(passo - 1);
          }}
          desabilitado={salvando}
        />
      )}
    </>
  );
}

/* ---------------- detalhe ---------------- */

function DetalheNota({
  nota,
  onEditar,
  onExcluir,
  colors,
}) {
  if (!nota) return null;

  const h = HUMORES[nota.humor];

  return (
    <>
      <View
        style={[
          styles.detalheTopo,
          { backgroundColor: h.cor },
        ]}
      >
        <View style={styles.detalheIcone}>
          <HumorIcone humor={nota.humor} tamanho={34} />
        </View>

        <View style={{ flex: 1 }}>
          <ScaledText
            style={[styles.detalheHumor, { color: h.fg }]}
          >
            {h.nome}
          </ScaledText>

          <ScaledText
            style={[styles.detalheData, { color: h.fg }]}
          >
            {dataLonga(nota.data)} · {nota.hora}
          </ScaledText>
        </View>
      </View>

      {nota.influencias?.length > 0 && (
        <>
          <Secao colors={colors}>
            O que influenciou
          </Secao>

          <View style={styles.chips}>
            {nota.influencias.map((i) => (
              <View
                key={i}
                style={[
                  styles.tagInfl,
                  { backgroundColor: colors.iconBg },
                ]}
              >
                <ScaledText
                  style={[
                    styles.tagInflTexto,
                    { color: colors.wine },
                  ]}
                >
                  {i}
                </ScaledText>
              </View>
            ))}
          </View>
        </>
      )}

      <Secao colors={colors}>
        Anotação
      </Secao>

      <View
        style={[
          styles.textoCard,
          {
            borderColor: colors.border,
            backgroundColor: colors.card,
          },
        ]}
      >
        <ScaledText
          style={[
            styles.textoNota,
            { color: nota.texto ? colors.text : colors.muted },
          ]}
        >
          {nota.texto || 'Sem texto, só o humor do dia.'}
        </ScaledText>
      </View>

      <Botao
        texto="Editar"
        tipo="secundario"
        colors={colors}
        onPress={onEditar}
      />

      <View style={{ height: 4 }} />

      <BotaoExcluir
        colors={colors}
        onConfirmar={onExcluir}
      />
    </>
  );
}

/* ---------------- aba DIÁRIO ---------------- */

export default function AbaDiario({ colors }) {
  const user = useUsuarioExibicao();

  const [notas, setNotas] = useState([]);
  const [carregou, setCarregou] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erroApi, setErroApi] = useState('');

  const [pilha, setPilha] = useState([]);
  const [filtro, setFiltro] = useState('Todas');

  /* ---------- carregar registros ---------- */

  useEffect(() => {
    let ativo = true;

    async function carregarNotas() {
      setCarregou(false);
      setErroApi('');
      setNotas([]);

      if (!user?.codUsuario) {
        setCarregou(true);
        return;
      }

      try {
        const response = await api.get('/diario');
        const lista = response.data?.data;

        if (!Array.isArray(lista)) {
          throw new Error('A API retornou uma lista inválida.');
        }

        const convertidas = lista.map(converterEntradaApi);

        if (ativo) {
          setNotas(convertidas);
        }
      } catch (error) {
        if (ativo) {
          setErroApi(
            error.response?.data?.message ||
            'Não foi possível carregar suas anotações. Verifique sua conexão.'
          );
        }
      } finally {
        if (ativo) {
          setCarregou(true);
        }
      }
    }

    carregarNotas();

    return () => {
      ativo = false;
    };
  }, [user?.codUsuario]);

  /* ---------- navegação do painel ---------- */

  const atual = pilha[pilha.length - 1];

  const abrir = (tela) =>
    setPilha((p) => [...p, tela]);

  const voltar = () =>
    setPilha((p) => p.slice(0, -1));

  const fechar = () =>
    setPilha([]);

  /* ---------- salvar registro ---------- */

  const salvar = async (nota) => {
    if (!user?.codUsuario || salvando) return;

    setSalvando(true);
    setErroApi('');

    try {
      const payload = {
        humor: HUMOR_PARA_API[nota.humor],
        textoDiario: nota.texto || null,
        influencias: nota.influencias || [],
      };

      let response;

      if (nota.id) {
        response = await api.put(
          `/diario/${nota.id}`,
          payload
        );
      } else {
        response = await api.post(
          '/diario',
          payload
        );
      }

      const notaConvertida =
        converterEntradaApi(response.data.data);

      setNotas((lista) => {
        const existe = lista.some(
          (item) => item.id === notaConvertida.id
        );

        if (existe) {
          return lista.map((item) =>
            item.id === notaConvertida.id
              ? notaConvertida
              : item
          );
        }

        return [notaConvertida, ...lista];
      });

      fechar();
    } catch (error) {
      Alert.alert(
        'Erro ao salvar',
        error.response?.data?.message ||
          'Não foi possível salvar sua anotação. Tente novamente.'
      );
    } finally {
      setSalvando(false);
    }
  };

  /* ---------- excluir registro ---------- */

  const excluir = async (id) => {
    try {
      await api.delete(`/diario/${id}`);

      setNotas((lista) =>
        lista.filter((item) => item.id !== id)
      );

      fechar();
    } catch (error) {
      Alert.alert(
        'Erro ao excluir',
        error.response?.data?.message ||
          'Não foi possível excluir sua anotação.'
      );
    }
  };

  /* ---------- dados calculados ---------- */

  const ordenadas = useMemo(
    () =>
      [...notas].sort((a, b) =>
        `${b.data} ${b.hora}`.localeCompare(
          `${a.data} ${a.hora}`
        )
      ),
    [notas]
  );

  const visiveis = useMemo(
    () =>
      ordenadas.filter(
        (n) =>
          filtro === 'Todas' ||
          grupoDoHumor(n.humor) === filtro
      ),
    [ordenadas, filtro]
  );

  const hoje = useMemo(() => new Date(), []);
  const hojeIso = paraIso(hoje);

  const semana = useMemo(() => {
    const dias = [];

    for (let i = 6; i >= 0; i--) {
      const d = somarDias(hoje, -i);
      const iso = paraIso(d);

      const nota = ordenadas.find(
        (n) => n.data === iso
      );

      dias.push({
        iso,
        inicial: DIAS_INICIAL[d.getDay()],
        humor: nota ? nota.humor : null,
        ehHoje: i === 0,
      });
    }

    return dias;
  }, [ordenadas, hoje]);

  const sequencia = useMemo(() => {
    const dias = new Set(notas.map((n) => n.data));

    let d = dias.has(hojeIso)
      ? hoje
      : somarDias(hoje, -1);

    let total = 0;

    while (dias.has(paraIso(d))) {
      total += 1;
      d = somarDias(d, -1);
    }

    return total;
  }, [notas, hoje, hojeIso]);

  const temaFrequente = useMemo(() => {
    const limite = paraIso(somarDias(hoje, -30));
    const cont = {};

    notas
      .filter((n) => n.data >= limite)
      .forEach((n) =>
        (n.influencias || []).forEach((i) => {
          cont[i] = (cont[i] || 0) + 1;
        })
      );

    const top = Object.entries(cont).sort(
      (a, b) => b[1] - a[1]
    )[0];

    return top && top[1] >= 2 ? top[0] : null;
  }, [notas, hoje]);

  const registrouHoje = notas.some(
    (n) => n.data === hojeIso
  );

  const ideia = IDEIAS[hoje.getDay() % IDEIAS.length];

  const card = [
    styles.card,
    {
      backgroundColor: colors.card,
      borderColor: colors.border,
    },
  ];

  /* ---------- conteúdo do painel ---------- */

  let titulo = '';
  let corpo = null;

  const nota = atual?.id
    ? notas.find((n) => n.id === atual.id)
    : null;

  switch (atual?.v) {
    case 'form':
      titulo = atual.id
        ? 'Editar anotação'
        : 'Nova anotação';

      corpo = (
        <FormNota
          key={atual.id || 'nova'}
          inicial={
            nota ||
            (atual.humor != null
              ? { humor: atual.humor }
              : null)
          }
          colors={colors}
          onSalvar={salvar}
          salvando={salvando}
        />
      );
      break;

    case 'det':
      titulo = 'Anotação';

      corpo = (
        <DetalheNota
          nota={nota}
          colors={colors}
          onEditar={() =>
            nota && abrir({ v: 'form', id: nota.id })
          }
          onExcluir={() =>
            nota && excluir(nota.id)
          }
        />
      );
      break;

    default:
      break;
  }

  let mesAnterior = '';

  /* ---------- renderização ---------- */

  return (
    <>
      <View style={styles.tituloRow}>
        <ScaledText
          style={[styles.mainTitle, { color: colors.text }]}
        >
          Suas anotações
        </ScaledText>

        <View
          style={[
            styles.privado,
            { backgroundColor: colors.iconBg },
          ]}
        >
          <Ionicons
            name="lock-closed"
            size={11}
            color={colors.wine}
          />

          <ScaledText
            style={[
              styles.privadoTexto,
              { color: colors.wine },
            ]}
          >
            Só você lê
          </ScaledText>
        </View>
      </View>

      {/* HUMOR RÁPIDO */}

      <View style={[card, styles.heroCard]}>
        <ScaledText
          style={[styles.cardTitle, { color: colors.text }]}
        >
          {registrouHoje
            ? 'Quer registrar outro momento?'
            : 'Como foi seu dia?'}
        </ScaledText>

        <ScaledText
          style={[styles.cardSub, { color: colors.muted }]}
        >
          Toque numa carinha para começar
        </ScaledText>

        <View style={styles.moodRow}>
          {HUMORES.map((h, i) => (
            <TouchableOpacity
              key={h.nome}
              style={[
                styles.moodButton,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.card,
                },
              ]}
              activeOpacity={0.8}
              onPress={() =>
                abrir({ v: 'form', humor: i })
              }
              accessibilityRole="button"
              accessibilityLabel={h.nome}
            >
              <HumorIcone humor={i} />
            </TouchableOpacity>
          ))}
        </View>

        <View
          style={[
            styles.ideiaBox,
            {
              backgroundColor: colors.iconBg,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons
            name="sparkles-outline"
            size={16}
            color={colors.wine}
          />

          <View style={{ flex: 1 }}>
            <ScaledText
              style={[
                styles.ideiaRotulo,
                { color: colors.wine },
              ]}
            >
              Ideia para hoje
            </ScaledText>

            <ScaledText
              style={[
                styles.ideiaTexto,
                { color: colors.text },
              ]}
            >
              {ideia}
            </ScaledText>
          </View>
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.primaryButton,
          { backgroundColor: colors.wine },
        ]}
        activeOpacity={0.85}
        onPress={() => abrir({ v: 'form' })}
        accessibilityRole="button"
      >
        <Ionicons name="add" size={18} color={WHITE} />

        <ScaledText style={styles.primaryButtonText}>
          Nova anotação
        </ScaledText>
      </TouchableOpacity>

      {/* SEMANA */}

      <View style={[card, styles.semanaCard]}>
        <View style={styles.semanaTopo}>
          <ScaledText
            style={[
              styles.cardTitle,
              { color: colors.text, marginBottom: 0 },
            ]}
          >
            Sua semana
          </ScaledText>

          <View
            style={[
              styles.sequencia,
              { backgroundColor: colors.iconBg },
            ]}
          >
            <Ionicons
              name="flame-outline"
              size={13}
              color={colors.wine}
            />

            <ScaledText
              style={[
                styles.sequenciaTexto,
                { color: colors.wine },
              ]}
            >
              {sequencia === 0
                ? 'Comece hoje'
                : `${sequencia} ${
                    sequencia === 1 ? 'dia' : 'dias'
                  } seguidos`}
            </ScaledText>
          </View>
        </View>

        <View style={styles.semanaRow}>
          {semana.map((d) => (
            <View key={d.iso} style={styles.semanaDia}>
              <View
                style={[
                  styles.semanaBola,
                  d.humor != null
                    ? {
                        backgroundColor:
                          HUMORES[d.humor].cor,
                      }
                    : {
                        borderWidth: 1.5,
                        borderColor: colors.border,
                        borderStyle: 'dashed',
                      },
                  d.ehHoje && {
                    borderWidth: 2,
                    borderColor: colors.wine,
                    borderStyle: 'solid',
                  },
                ]}
              >
                {d.humor != null && (
                  <HumorIcone
                    humor={d.humor}
                    tamanho={18}
                  />
                )}
              </View>

              <ScaledText
                style={[
                  styles.semanaLetra,
                  {
                    color: d.ehHoje
                      ? colors.wine
                      : colors.muted,
                  },
                ]}
              >
                {d.inicial}
              </ScaledText>
            </View>
          ))}
        </View>

        {!!temaFrequente && (
          <ScaledText
            style={[
              styles.insight,
              { color: colors.muted, borderTopColor: colors.border },
            ]}
          >
            Nos últimos 30 dias,{' '}
            <ScaledText
              style={{
                color: colors.wine,
                fontFamily: FONT.bold,
              }}
            >
              {temaFrequente.toLowerCase()}
            </ScaledText>{' '}
            aparece bastante nas suas notas.
          </ScaledText>
        )}
      </View>

      {/* LISTA */}

      <ScaledText
        style={[styles.sectionTitle, { color: colors.text }]}
      >
        Anotações
      </ScaledText>

      {!carregou && (
        <ScaledText
          style={[
            styles.vazioTexto,
            { color: colors.muted },
          ]}
        >
          Carregando suas anotações...
        </ScaledText>
      )}

      {!!erroApi && (
        <ScaledText style={styles.erro}>
          {erroApi}
        </ScaledText>
      )}

      {carregou && notas.length > 0 && (
        <Chips
          opcoes={FILTROS}
          valor={filtro}
          onChange={setFiltro}
          colors={colors}
        />
      )}

      {!carregou ? null : notas.length === 0 ? (
        <View style={[card, styles.vazioCard]}>
          <View
            style={[
              styles.vazioIcone,
              { backgroundColor: colors.iconBg },
            ]}
          >
            <Ionicons
              name="book-outline"
              size={24}
              color={colors.wine}
            />
          </View>

          <ScaledText
            style={[
              styles.cardTitle,
              {
                color: colors.text,
                textAlign: 'center',
                marginBottom: 4,
              },
            ]}
          >
            Seu diário está esperando
          </ScaledText>

          <ScaledText
            style={[
              styles.cardSub,
              {
                color: colors.muted,
                textAlign: 'center',
              },
            ]}
          >
            Escreva como foi o dia, o que sentiu ou só um
            pensamento solto. Ninguém além de você vê.
          </ScaledText>
        </View>
      ) : visiveis.length === 0 ? (
        <ScaledText
          style={[
            styles.vazioTexto,
            { color: colors.muted },
          ]}
        >
          Nenhuma anotação nessa categoria ainda.
        </ScaledText>
      ) : (
        visiveis.map((n) => {
          const h = HUMORES[n.humor];
          const mes = tituloMes(n.data);
          const mostrarMes = mes !== mesAnterior;

          mesAnterior = mes;

          return (
            <View key={n.id}>
              {mostrarMes && (
                <ScaledText
                  style={[
                    styles.mesTitulo,
                    { color: colors.muted },
                  ]}
                >
                  {mes}
                </ScaledText>
              )}

              <TouchableOpacity
                style={[card, styles.notaCard]}
                activeOpacity={0.8}
                onPress={() =>
                  abrir({ v: 'det', id: n.id })
                }
                accessibilityRole="button"
              >
                <View
                  style={[
                    styles.notaFaixa,
                    { backgroundColor: h.cor },
                  ]}
                />

                <View
                  style={[
                    styles.notaIcone,
                    { backgroundColor: h.cor },
                  ]}
                >
                  <HumorIcone humor={n.humor} tamanho={24} />
                </View>

                <View style={{ flex: 1 }}>
                  <View style={styles.notaTopo}>
                    <ScaledText
                      style={[
                        styles.notaData,
                        { color: colors.text },
                      ]}
                    >
                      {rotuloData(n.data)}
                    </ScaledText>

                    <ScaledText
                      style={[
                        styles.notaHumor,
                        { color: h.fg },
                      ]}
                    >
                      {' · '}{h.nome}
                    </ScaledText>
                  </View>

                  <ScaledText
                    style={[
                      styles.notaTexto,
                      { color: colors.muted },
                    ]}
                    numberOfLines={2}
                  >
                    {n.texto ||
                      'Sem texto, só o humor do dia.'}
                  </ScaledText>

                  {n.influencias?.length > 0 && (
                    <View
                      style={[
                        styles.chips,
                        { marginTop: 8, gap: 6 },
                      ]}
                    >
                      {n.influencias
                        .slice(0, 3)
                        .map((i) => (
                          <View
                            key={i}
                            style={[
                              styles.tagInfl,
                              {
                                backgroundColor: colors.iconBg,
                              },
                            ]}
                          >
                            <ScaledText
                              style={[
                                styles.tagInflTexto,
                                { color: colors.wine },
                              ]}
                            >
                              {i}
                            </ScaledText>
                          </View>
                        ))}

                      {n.influencias.length > 3 && (
                        <ScaledText
                          style={[
                            styles.tagInflTexto,
                            {
                              color: colors.muted,
                              paddingVertical: 3,
                            },
                          ]}
                        >
                          +{n.influencias.length - 3}
                        </ScaledText>
                      )}
                    </View>
                  )}
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={colors.muted}
                  style={{ marginLeft: 6 }}
                />
              </TouchableOpacity>
            </View>
          );
        })
      )}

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
              onPress={
                pilha.length > 1 ? voltar : fechar
              }
              hitSlop={{
                top: 10,
                bottom: 10,
                left: 10,
                right: 10,
              }}
              accessibilityRole="button"
              accessibilityLabel={
                pilha.length > 1 ? 'Voltar' : 'Fechar'
              }
            >
              <Ionicons
                name={
                  pilha.length > 1
                    ? 'chevron-back'
                    : 'close'
                }
                size={24}
                color={colors.text}
              />
            </TouchableOpacity>

            <ScaledText
              style={[
                styles.painelTitulo,
                { color: colors.text },
              ]}
              numberOfLines={1}
            >
              {titulo}
            </ScaledText>

            <View style={{ width: 24 }} />
          </View>

          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={
              Platform.OS === 'ios' ? 'padding' : undefined
            }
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

/* ---------------- estilos ---------------- */

const cardShadow = {
  shadowColor: '#A81D37',
  shadowOpacity: 0.1,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
};

const styles = StyleSheet.create({
  tituloRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  mainTitle: {
    fontSize: 22,
    fontFamily: FONT.titleBold,
  },
  privado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 10,
    paddingVertical: 3,
    paddingHorizontal: 9,
  },
  privadoTexto: {
    fontSize: 11,
    fontFamily: FONT.bold,
  },

  card: {
    borderWidth: 1,
    borderRadius: 20,
    ...cardShadow,
  },
  heroCard: {
    padding: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: FONT.titleBold,
    marginBottom: 2,
  },
  cardSub: {
    fontSize: 12,
    fontFamily: FONT.regular,
    lineHeight: 17,
  },

  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  moodButton: {
    width: 54,
    height: 54,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodLabel: {
    fontSize: 13,
    fontFamily: FONT.bold,
    textAlign: 'center',
    marginTop: 10,
  },

  ideiaBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginTop: 14,
  },
  ideiaRotulo: {
    fontSize: 10,
    fontFamily: FONT.bold,
    marginBottom: 1,
  },
  ideiaTexto: {
    flex: 1,
    fontSize: 12.5,
    fontFamily: FONT.medium,
    lineHeight: 18,
  },

  primaryButton: {
    height: 42,
    borderRadius: 14,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  primaryButtonText: {
    fontSize: 14,
    fontFamily: FONT.titleBold,
    color: WHITE,
  },

  semanaCard: {
    padding: 16,
    marginTop: 14,
  },
  semanaTopo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sequencia: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 10,
    paddingVertical: 3,
    paddingHorizontal: 9,
  },
  sequenciaTexto: {
    fontSize: 11,
    fontFamily: FONT.bold,
  },
  semanaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  semanaDia: {
    alignItems: 'center',
    gap: 6,
  },
  semanaBola: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  semanaLetra: {
    fontSize: 11,
    fontFamily: FONT.titleSemi,
  },
  insight: {
    fontSize: 12,
    fontFamily: FONT.regular,
    lineHeight: 17,
    borderTopWidth: 1,
    marginTop: 14,
    paddingTop: 12,
  },

  sectionTitle: {
    fontSize: 21,
    lineHeight: 26,
    fontFamily: FONT.titleExtra,
    marginTop: 28,
    marginBottom: 4,
  },
  mesTitulo: {
    fontSize: 12,
    fontFamily: FONT.bold,
    textTransform: 'capitalize',
    marginTop: 18,
    marginBottom: 8,
  },

  notaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    paddingLeft: 18,
    marginBottom: 10,
    overflow: 'hidden',
  },
  notaFaixa: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 5,
  },
  notaIcone: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  notaTopo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  notaData: {
    fontSize: 14,
    fontFamily: FONT.titleBold,
  },
  notaHumor: {
    fontSize: 12,
    fontFamily: FONT.bold,
  },
  notaTexto: {
    fontSize: 12,
    fontFamily: FONT.regular,
    lineHeight: 17,
    marginTop: 3,
  },

  vazioCard: {
    padding: 24,
    alignItems: 'center',
    marginTop: 12,
  },
  vazioIcone: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  vazioTexto: {
    fontSize: 12,
    fontFamily: FONT.regular,
    marginTop: 14,
  },

  tagInfl: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  tagInflTexto: {
    fontSize: 11,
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

  pergunta: {
    fontSize: 22,
    lineHeight: 28,
    fontFamily: FONT.titleBold,
    marginBottom: 6,
  },
  dica: {
    fontSize: 12,
    fontFamily: FONT.regular,
    marginBottom: 14,
  },
  secao: {
    fontSize: 12,
    fontFamily: FONT.bold,
    marginTop: 18,
    marginBottom: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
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

  textArea: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 8,
    marginTop: 12,
    minHeight: 150,
  },
  fieldLabel: {
    fontSize: 10,
    fontFamily: FONT.bold,
  },
  textAreaInput: {
    fontSize: 15,
    fontFamily: FONT.regular,
    lineHeight: 22,
    minHeight: 110,
    textAlignVertical: 'top',
    paddingHorizontal: 0,
    outlineStyle: 'none',
  },
  contador: {
    fontSize: 11,
    fontFamily: FONT.regular,
    textAlign: 'right',
    marginTop: 6,
  },
  erro: {
    color: '#C62840',
    fontSize: 12,
    fontFamily: FONT.bold,
    marginTop: 10,
    marginBottom: 6,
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

  detalheTopo: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    padding: 16,
    gap: 14,
  },
  detalheIcone: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detalheHumor: {
    fontSize: 20,
    fontFamily: FONT.titleExtra,
  },
  detalheData: {
    fontSize: 12,
    fontFamily: FONT.medium,
    marginTop: 2,
  },
  textoCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
  },
  textoNota: {
    fontSize: 15,
    fontFamily: FONT.regular,
    lineHeight: 23,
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
