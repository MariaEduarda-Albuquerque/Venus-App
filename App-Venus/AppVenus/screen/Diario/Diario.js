
import { Text as ScaledText } from '../../context/ScaledText';
import { useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import {
  Alert,
  Image,
  ImageBackground,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  useFonts,
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
} from '@expo-google-fonts/bricolage-grotesque';
import {
  Nunito_400Regular,
  Nunito_500Medium,
  Nunito_700Bold,
} from '@expo-google-fonts/nunito';

import api from '../../api/api';
import { useAuth } from '../../context/AuthContext';
import { CICLOS_DEMO } from '../../api/demo';
import { usePreferences } from '../../context/PreferencesContext';
import AppTabBar from '../themes/AppTabBar';
import AbaSaude from './AbaSaude';
import AbaDiario from './AbaDiario';
import PainelCiclo from './CicloPaineis';

const WHITE = '#FFFFFF';

const FONT = {
  titleSemi: 'BricolageGrotesque_600SemiBold',
  titleBold: 'BricolageGrotesque_700Bold',
  titleExtra: 'BricolageGrotesque_800ExtraBold',
  regular: 'Nunito_400Regular',
  medium: 'Nunito_500Medium',
  bold: 'Nunito_700Bold',
};

const PINK = '#F2AFBC';
const GREEN = '#C5E8CC';
const GREEN_TEXT = '#3F8557';
const YELLOW = '#F5E1A4';
const YELLOW_TEXT = '#7A5B12';

const SECTION_GAP = 24;

const TABS = [
  { key: 'Home', label: 'Home', icon: 'home-outline', flex: 62, route: 'Home' },
  { key: 'Diario', label: 'Diário', icon: 'calendar-outline', flex: 58, route: 'Diario' },
  { key: 'Mapa', label: 'Mapa', icon: 'location-outline', flex: 69, route: 'MapaSUS' },
  { key: 'Servicos', label: 'Serviços', icon: 'sparkles-outline', flex: 79, route: 'ServicosSUS' },
  { key: 'Comunidade', label: 'Comunidade', icon: 'people-outline', flex: 76, route: 'Comunidade' },
  { key: 'Perfil', label: 'Perfil', icon: 'person-outline', flex: 68, route: 'Perfil' },
];

const ABAS = [
  { key: 'ciclo', label: 'Ciclo', icon: require('../../assets/icon-aba-ciclo.png'), w: 10, h: 12 },
  { key: 'saude', label: 'Saúde', icon: require('../../assets/icon-aba-saude.png'), w: 10, h: 12 },
  { key: 'diario', label: 'Diário', icon: require('../../assets/icon-aba-diario.png'), w: 10, h: 12 },
];

const ICONES = {
  cadeado: require('../../assets/icon-cadeado.png'),
  folha: require('../../assets/icon-folha.png'),
  gota: require('../../assets/icon-gota.png'),
};

/* ---------------- datas e configurações ---------------- */

const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const CICLO_PADRAO = 28;
const DIAS_MENSTRUACAO = 5;

const STORAGE_INICIOS = 'venus_diario_inicios_menstruacao';
const STORAGE_CONFIG = 'venus_diario_ciclo_config';

const pad = (n) => String(n).padStart(2, '0');

const paraIso = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const deIso = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const somarDias = (d, n) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

const diasEntre = (a, b) =>
  Math.round(
    (
      new Date(b.getFullYear(), b.getMonth(), b.getDate()) -
      new Date(a.getFullYear(), a.getMonth(), a.getDate())
    ) / 86400000
  );

const formatarData = (d) =>
  `${d.getDate()} de ${MESES[d.getMonth()].toLowerCase()}`;

function cicloMedio(inicios, padrao = CICLO_PADRAO) {
  const duracoes = [];

  for (let i = 1; i < inicios.length; i++) {
    const dias = diasEntre(
      deIso(inicios[i - 1]),
      deIso(inicios[i])
    );

    if (dias >= 15 && dias <= 60) {
      duracoes.push(dias);
    }
  }

  if (!duracoes.length) return padrao;

  return Math.round(
    duracoes.reduce((total, n) => total + n, 0) / duracoes.length
  );
}

function infoDia(data, inicios, ciclo, diasMenstruacao = DIAS_MENSTRUACAO) {
  const alvo = paraIso(data);

  let ref = null;
  let idx = -1;

  inicios.forEach((inicio, i) => {
    if (inicio <= alvo) {
      ref = inicio;
      idx = i;
    }
  });

  if (!ref) return null;

  const proximo = inicios[idx + 1];

  let desloc = diasEntre(deIso(ref), data);
  let tamanho;

  if (proximo) {
    tamanho = diasEntre(deIso(ref), deIso(proximo));
  } else {
    tamanho = ciclo;
    desloc %= ciclo;
  }

  const ov = tamanho - 15;
  const menstruacao = desloc < diasMenstruacao;
  const ovulacao = desloc === ov;
  const fertil = desloc >= ov - 5 && desloc <= ov + 1;

  let fase = desloc < ov - 5 ? 'Fase folicular' : 'Fase lútea';

  if (menstruacao) fase = 'Menstruação';
  else if (ovulacao) fase = 'Ovulação';
  else if (fertil) fase = 'Fase fértil';

  return {
    diaCiclo: desloc + 1,
    menstruacao,
    ovulacao,
    fertil,
    fase,
    ov,
    tamanho,
  };
}

function infoDiaCalendario(data, inicios, ciclo, diasMenstruacao = DIAS_MENSTRUACAO) {
  const info = infoDia(data, inicios, ciclo, diasMenstruacao);

  if (info || !inicios.length) return info;

  const primeiro = deIso(inicios[0]);
  const ciclosAtras = Math.ceil(diasEntre(data, primeiro) / ciclo);

  const deslocada = somarDias(
    data,
    (ciclosAtras - 1) * ciclo
  );

  return infoDia(
    deslocada,
    [paraIso(somarDias(primeiro, -ciclo)), inicios[0]],
    ciclo,
    diasMenstruacao
  );
}

function previsoes(hoje, inicios, ciclo) {
  if (!inicios.length) return null;

  const ultimo = deIso(inicios[inicios.length - 1]);

  const ciclosPassados = Math.max(
    0,
    Math.floor(diasEntre(ultimo, hoje) / ciclo)
  );

  const base = somarDias(ultimo, ciclosPassados * ciclo);
  const proximaMenstruacao = somarDias(base, ciclo);

  let ovulacao = somarDias(base, ciclo - 15);

  if (diasEntre(hoje, somarDias(ovulacao, 1)) < 0) {
    ovulacao = somarDias(ovulacao, ciclo);
  }

  return {
    proximaMenstruacao,
    ovulacao,
    inicioFertil: somarDias(ovulacao, -5),
    fimFertil: somarDias(ovulacao, 1),
  };
}

function montarSemanas(ano, mes) {
  const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
  const totalDias = new Date(ano, mes + 1, 0).getDate();

  const celulas = [
    ...Array(primeiroDiaSemana).fill(null),
    ...Array.from({ length: totalDias }, (_, i) => i + 1),
  ];

  while (celulas.length % 7 !== 0) {
    celulas.push(null);
  }

  const semanas = [];

  for (let i = 0; i < celulas.length; i += 7) {
    semanas.push(celulas.slice(i, i + 7));
  }

  return semanas;
}

/* ---------------- componentes reutilizáveis ---------------- */

function IconSlot({ width, height }) {
  return <View style={{ width, height }} />;
}

function DayCell({
  day,
  info,
  ehHoje,
  selecionado,
  futuro,
  previa,
  onPress,
  colors,
}) {
  if (!day) return <View style={styles.dayCell} />;

  let bg = 'transparent';
  let textColor = colors.text;

  if (info?.menstruacao) {
    bg = PINK;
    textColor = WHITE;
  } else if (info?.ovulacao) {
    bg = YELLOW;
    textColor = YELLOW_TEXT;
  } else if (info?.fertil) {
    bg = GREEN;
    textColor = GREEN_TEXT;
  }

  if (ehHoje) {
    textColor = info?.menstruacao ? WHITE : colors.wine;
  }

  return (
    <TouchableOpacity
      style={styles.dayCell}
      activeOpacity={0.7}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: selecionado }}
      accessibilityLabel={`Dia ${day}${ehHoje ? ', hoje' : ''}`}
    >
      <View
        style={[
          styles.dayCircle,
          {
            backgroundColor: bg,
            opacity: previa && bg !== 'transparent' ? 0.6 : 1,
          },
          ehHoje && { borderWidth: 2, borderColor: colors.wine },
          selecionado && !ehHoje && {
            borderWidth: 2,
            borderColor: colors.muted,
          },
          selecionado && ehHoje && { borderColor: colors.text },
        ]}
      >
        <ScaledText
          style={[
            styles.dayText,
            {
              color: textColor,
              opacity: futuro && !info ? 0.9 : 1,
            },
          ]}
        >
          {day}
        </ScaledText>
      </View>
    </TouchableOpacity>
  );
}

function LegendItem({ color, ring, label, colors }) {
  return (
    <View style={styles.legendItem}>
      <View
        style={[
          styles.legendDot,
          ring
            ? { borderWidth: 2, borderColor: colors.wine }
            : { backgroundColor: color },
        ]}
      />
      <ScaledText style={[styles.legendText, { color: colors.muted }]}>
        {label}
      </ScaledText>
    </View>
  );
}

function SectionHeader({ title, colors, style, onVerTudo }) {
  return (
    <View style={[styles.sectionHeaderRow, style]}>
      <ScaledText style={[styles.sectionTitle, { color: colors.text }]}>
        {title}
      </ScaledText>

      {!!onVerTudo && (
        <TouchableOpacity onPress={onVerTudo}>
          <ScaledText style={[styles.linkText, { color: colors.wine }]}>
            Ver tudo
          </ScaledText>
        </TouchableOpacity>
      )}
    </View>
  );
}

function HealthRow({ item, colors, isFirst, tall, right }) {
  return (
    <View
      style={[
        styles.row,
        tall ? styles.rowTall : styles.rowNormal,
        !isFirst && {
          borderTopWidth: 1,
          borderTopColor: colors.border,
        },
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: item.boxColor }]}>
        <IconSlot width={18} height={18} />
      </View>

      <View style={styles.rowTexts}>
        <ScaledText style={[styles.rowTitle, { color: colors.text }]}>
          {item.title}
        </ScaledText>

        <ScaledText style={[styles.rowSubtitle, { color: colors.muted }]}>
          {item.subtitle}
        </ScaledText>
      </View>

      {right}
    </View>
  );
}

/* ---------------- aba CICLO ---------------- */

function AbaCiclo({ colors, dark, userId, isGuest, onAbrirMapa }) {
  const hoje = useMemo(() => new Date(), []);

  const [mesVisivel, setMesVisivel] = useState({
    ano: hoje.getFullYear(),
    mes: hoje.getMonth(),
  });

  const [selecionado, setSelecionado] = useState(paraIso(hoje));
  const [inicios, setInicios] = useState([]);
  const [ciclos, setCiclos] = useState([]);
  const [carregado, setCarregado] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const storageKey = `${STORAGE_INICIOS}_${userId ?? 'convidado'}`;
  const configKey = `${STORAGE_CONFIG}_${userId ?? 'convidado'}`;

  const [config, setConfig] = useState({
    ciclo: null,
    menstruacao: DIAS_MENSTRUACAO,
  });

  const [painel, setPainel] = useState(null);

  const hojeIso = paraIso(hoje);

  /* Carregar configuração local */

  useEffect(() => {
    let ativo = true;

    async function carregarConfig() {
      try {
        const raw = await AsyncStorage.getItem(configKey);
        const lido = raw ? JSON.parse(raw) : null;

        if (ativo && lido) {
          setConfig({
            ciclo:
              Number(lido.ciclo) >= 15 && Number(lido.ciclo) <= 60
                ? Number(lido.ciclo)
                : null,

            menstruacao:
              Number(lido.menstruacao) >= 1 &&
              Number(lido.menstruacao) <= 10
                ? Number(lido.menstruacao)
                : DIAS_MENSTRUACAO,
          });
        }
      } catch (erro) {
        console.log('Erro ao carregar configuração:', erro);
      }
    }

    carregarConfig();

    return () => {
      ativo = false;
    };
  }, [configKey]);

  /* Carregar ciclos da API ou do armazenamento local */

  useEffect(() => {
    let ativo = true;

    async function carregarCiclos() {
      setCarregado(false);

      try {
        if (!isGuest && userId) {
          const resposta = await api.get('/ciclo');

          const dados = Array.isArray(resposta.data?.data)
            ? resposta.data.data
            : [];

          const lista = dados
            .filter((item) => item?.dataInicio)
            .map((item) => ({
              ...item,
              dataInicio: String(item.dataInicio).slice(0, 10),
            }))
            .sort((a, b) =>
              a.dataInicio.localeCompare(b.dataInicio)
            );

          if (!ativo) return;

          setCiclos(lista);

          const datas = lista.map((item) => item.dataInicio);

          setInicios(datas);

          await AsyncStorage.setItem(
            storageKey,
            JSON.stringify(datas)
          );

          return;
        }

        const raw = await AsyncStorage.getItem(storageKey);
        // Visitante sem nada salvo vê ciclos de exemplo (só em memória, até ele registrar o seu).
        const lista = raw ? JSON.parse(raw) : (isGuest ? CICLOS_DEMO : []);

        if (ativo && Array.isArray(lista)) {
          setInicios(
            lista
              .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
              .sort()
          );
        }
      } catch (erro) {
        console.log(
          'Erro ao carregar ciclos:',
          erro.response?.data || erro.message
        );

        // Recupera o cache local se a API estiver indisponível.
        try {
          const raw = await AsyncStorage.getItem(storageKey);
          const lista = raw ? JSON.parse(raw) : [];

          if (ativo && Array.isArray(lista)) {
            setInicios(
              lista
                .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
                .sort()
            );
          }
        } catch (erroStorage) {
          console.log('Erro ao recuperar ciclos locais:', erroStorage);
        }
      } finally {
        if (ativo) setCarregado(true);
      }
    }

    carregarCiclos();

    return () => {
      ativo = false;
    };
  }, [storageKey, userId, isGuest]);

  /* Salvar datas localmente */

  function salvarInicios(lista) {
    const ordenada = [...new Set(lista)].sort();

    setInicios(ordenada);

    AsyncStorage.setItem(
      storageKey,
      JSON.stringify(ordenada)
    ).catch((erro) => {
      console.log('Erro ao salvar datas localmente:', erro);
    });
  }

  /* Salvar ciclo no Laravel */

  async function salvarCicloApi(iso, duracaoMenstruacao) {
    const resposta = await api.post('/ciclo', {
      dataInicio: iso,
      duracaoDias: duracaoMenstruacao || DIAS_MENSTRUACAO,
    });

    const cicloSalvo = resposta.data?.data;

    if (!cicloSalvo?.codCiclo) {
      throw new Error('A API não retornou o ciclo salvo.');
    }

    const cicloNormalizado = {
      ...cicloSalvo,
      dataInicio: String(cicloSalvo.dataInicio).slice(0, 10),
    };

    setCiclos((anteriores) => {
      const atualizados = anteriores.filter(
        (item) => item.codCiclo !== cicloNormalizado.codCiclo
      );

      return [...atualizados, cicloNormalizado].sort(
        (a, b) => a.dataInicio.localeCompare(b.dataInicio)
      );
    });

    return cicloNormalizado;
  }

  /* Cálculos */

  const ciclo = useMemo(
    () => cicloMedio(inicios, config.ciclo || CICLO_PADRAO),
    [inicios, config.ciclo]
  );

  const diasMens = config.menstruacao;

  const infoHoje = useMemo(
    () => infoDia(hoje, inicios, ciclo, diasMens),
    [hoje, inicios, ciclo, diasMens]
  );

  const prox = useMemo(
    () => previsoes(hoje, inicios, ciclo),
    [hoje, inicios, ciclo]
  );

  const semanas = useMemo(
    () => montarSemanas(mesVisivel.ano, mesVisivel.mes),
    [mesVisivel]
  );

  const previaCalendario = carregado && inicios.length === 0;

  const iniciosCalendario = useMemo(
    () =>
      previaCalendario
        ? [paraIso(somarDias(hoje, -9))]
        : inicios,
    [previaCalendario, inicios, hoje]
  );

  const selecionadoEhInicio = inicios.includes(selecionado);

  const duracoes = useMemo(() => {
    const lista = [];

    for (let i = 1; i < inicios.length; i++) {
      lista.push(
        diasEntre(deIso(inicios[i - 1]), deIso(inicios[i]))
      );
    }

    return lista.slice(-6);
  }, [inicios]);

  const regular =
    duracoes.length >= 2 &&
    Math.max(...duracoes) - Math.min(...duracoes) <= 7;

  const atraso = inicios.length
    ? diasEntre(deIso(inicios[inicios.length - 1]), hoje) - ciclo
    : 0;

  function mudarMes(delta) {
    setMesVisivel(({ ano, mes }) => {
      const d = new Date(ano, mes + delta, 1);

      return {
        ano: d.getFullYear(),
        mes: d.getMonth(),
      };
    });
  }

  /* Configurar ciclo */

  async function salvarConfig(nova, iso) {
    if (salvando) return;

    setSalvando(true);

    try {
      const configNormalizada = {
        ciclo:
          Number(nova.ciclo) >= 15 && Number(nova.ciclo) <= 60
            ? Number(nova.ciclo)
            : null,

        menstruacao:
          Number(nova.menstruacao) >= 1 &&
          Number(nova.menstruacao) <= 10
            ? Number(nova.menstruacao)
            : DIAS_MENSTRUACAO,
      };

      if (iso && iso > hojeIso) {
        Alert.alert(
          'Data inválida',
          'Escolha hoje ou uma data anterior.'
        );
        throw new Error('Data futura não permitida.');
      }

      if (iso && !isGuest && userId) {
        await salvarCicloApi(iso, configNormalizada.menstruacao);
      } else if (!iso && !isGuest && userId && ciclos.length > 0) {
        const ultimo = ciclos[ciclos.length - 1];

        await api.put(`/ciclo/${ultimo.codCiclo}`, {
          duracaoDias: configNormalizada.menstruacao,
        });

        setCiclos((anteriores) =>
          anteriores.map((item) =>
            item.codCiclo === ultimo.codCiclo
              ? {
                  ...item,
                  duracaoDias: configNormalizada.menstruacao,
                }
              : item
          )
        );
      }

      setConfig(configNormalizada);

      await AsyncStorage.setItem(
        configKey,
        JSON.stringify(configNormalizada)
      );

      if (iso) {
        const lista = inicios.includes(iso)
          ? inicios
          : [...inicios, iso].sort();

        salvarInicios(lista);
        setSelecionado(iso);
      } else {
        setSelecionado(hojeIso);
      }
    } catch (erro) {
      console.log(
        'Erro ao salvar configuração:',
        erro.response?.data || erro.message
      );

      if (erro.message !== 'Data futura não permitida.') {
        Alert.alert(
          'Não foi possível salvar',
          erro.response?.data?.message ||
            'Verifique sua conexão e tente novamente.'
        );
      }

      throw erro;
    } finally {
      setSalvando(false);
    }
  }

  /* Registrar menstruação pelo painel */

  async function registrarMenstruacao(iso) {
    if (salvando) return;

    if (iso > hojeIso) {
      Alert.alert(
        'Data inválida',
        'Não é possível registrar uma menstruação em uma data futura.'
      );
      return;
    }

    setSalvando(true);

    try {
      if (!isGuest && userId) {
        await salvarCicloApi(iso, config.menstruacao);
      }

      const lista = inicios.includes(iso)
        ? inicios
        : [...inicios, iso].sort();

      salvarInicios(lista);
      setSelecionado(iso);
    } catch (erro) {
      console.log(
        'Erro ao registrar menstruação:',
        erro.response?.data || erro.message
      );

      Alert.alert(
        'Erro ao registrar',
        erro.response?.data?.message ||
          'Não foi possível salvar sua menstruação. Tente novamente.'
      );

      throw erro;
    } finally {
      setSalvando(false);
    }
  }

  /* Marcar ou desmarcar início pelo calendário */

  async function marcarInicio() {
    if (salvando) return;

    const alvo = selecionado || hojeIso;

    if (alvo > hojeIso) {
      Alert.alert(
        'Data no futuro',
        'Escolha o dia de hoje ou uma data anterior para marcar o início da menstruação.'
      );
      return;
    }

    setSalvando(true);

    try {
      if (inicios.includes(alvo)) {
        if (!isGuest && userId) {
          const cicloExistente = ciclos.find(
            (item) => item.dataInicio === alvo
          );

          if (cicloExistente?.codCiclo) {
            await api.delete(`/ciclo/${cicloExistente.codCiclo}`);
          }
        }

        const novaLista = inicios.filter(
          (data) => data !== alvo
        );

        salvarInicios(novaLista);

        setCiclos((anteriores) =>
          anteriores.filter((item) => item.dataInicio !== alvo)
        );

        return;
      }

      if (!isGuest && userId) {
        await salvarCicloApi(alvo, config.menstruacao);
      }

      const novaLista = [...inicios, alvo].sort();

      salvarInicios(novaLista);
    } catch (erro) {
      console.log(
        'Erro ao alterar registro:',
        erro.response?.data || erro.message
      );

      Alert.alert(
        'Erro',
        erro.response?.data?.message ||
          'Não foi possível alterar o registro. Tente novamente.'
      );
    } finally {
      setSalvando(false);
    }
  }

  /* Dados dos cards */

  const cardStyle = [
    styles.card,
    {
      backgroundColor: colors.card,
      borderColor: colors.border,
    },
  ];

  const diasAteMenstruacao = prox
    ? diasEntre(hoje, prox.proximaMenstruacao)
    : null;

  const naFaseFertil =
    !!infoHoje?.fertil || !!infoHoje?.ovulacao;

  const janelaFertil = prox
    ? [
        {
          label: 'Início da janela fértil',
          value: formatarData(prox.inicioFertil),
        },
        {
          label: 'Pico de ovulação estimado',
          value: formatarData(prox.ovulacao),
        },
        {
          label: 'Fim da janela fértil',
          value: formatarData(prox.fimFertil),
        },
      ]
    : [];

  const previsoesLista = [
    {
      key: 'menstruacao',
      label: 'Próxima menstruação',
      value: prox ? formatarData(prox.proximaMenstruacao) : '—',
      dot: PINK,
    },
    {
      key: 'ovulacao',
      label: 'Próxima ovulação',
      value: prox ? formatarData(prox.ovulacao) : '—',
      dot: YELLOW,
    },
    {
      key: 'fertil',
      label: 'Próxima fase fértil',
      value: prox ? formatarData(prox.inicioFertil) : '—',
      dot: GREEN,
    },
    {
      key: 'duracao',
      label: 'Duração média do ciclo',
      value: `${ciclo} dias`,
      ring: true,
    },
  ];

  return (
    <>
      {/* CARD DO CICLO */}

      <View
        style={[
          styles.cycleCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        <View style={styles.cycleRingWrapper}>
          <View
            style={[
              styles.cycleRing,
              {
                borderColor: colors.wine,
                borderLeftColor: dark ? '#513745' : '#F3D3DA',
              },
            ]}
          />

          <ScaledText style={[styles.cycleDay, { color: colors.text }]}>
            {infoHoje ? infoHoje.diaCiclo : '–'}
          </ScaledText>
        </View>

        <View style={styles.cycleTexts}>
          {infoHoje ? (
            <>
              <ScaledText style={[styles.cycleTitle, { color: colors.text }]}>
                Dia {infoHoje.diaCiclo} do seu ciclo
              </ScaledText>

              <ScaledText style={[styles.cycleSubtitle, { color: colors.muted }]}>
                {infoHoje.fase} · próxima menstruação em {diasAteMenstruacao}{' '}
                {diasAteMenstruacao === 1 ? 'dia' : 'dias'}
              </ScaledText>
            </>
          ) : (
            <>
              <ScaledText style={[styles.cycleTitle, { color: colors.text }]}>
                Seu ciclo
              </ScaledText>

              <ScaledText style={[styles.cycleSubtitle, { color: colors.muted }]}>
                {carregado
                  ? 'Marque o início da última menstruação para ver suas previsões'
                  : 'Carregando...'}
              </ScaledText>
            </>
          )}
        </View>
      </View>

      {/* CALENDÁRIO */}

      <View style={[styles.calendarTitleRow, { marginTop: SECTION_GAP }]}>
        <ScaledText style={[styles.sectionTitle, { color: colors.text }]}>
          {`${MESES[mesVisivel.mes]} ${mesVisivel.ano}`}
        </ScaledText>

        <View style={styles.monthArrows}>
          <TouchableOpacity
            onPress={() => mudarMes(-1)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Mês anterior"
          >
            <Ionicons name="chevron-back" size={14} color={colors.wine} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => mudarMes(1)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Próximo mês"
          >
            <Ionicons name="chevron-forward" size={14} color={colors.wine} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={[cardStyle, styles.calendarCard]}>
        <View style={styles.weekRow}>
          {DIAS_SEMANA.map((dia) => (
            <View key={dia} style={styles.dayCell}>
              <ScaledText style={[styles.weekLabel, { color: colors.muted }]}>
                {dia}
              </ScaledText>
            </View>
          ))}
        </View>

        {semanas.map((semana, index) => (
          <View key={index} style={styles.weekRowDays}>
            {semana.map((day, i) => {
              const data = day
                ? new Date(mesVisivel.ano, mesVisivel.mes, day)
                : null;

              const dataIso = data ? paraIso(data) : null;

              return (
                <DayCell
                  key={i}
                  day={day}
                  info={
                    data
                      ? infoDiaCalendario(
                          data,
                          iniciosCalendario,
                          ciclo,
                          diasMens
                        )
                      : null
                  }
                  previa={previaCalendario}
                  ehHoje={dataIso === hojeIso}
                  selecionado={dataIso === selecionado}
                  futuro={dataIso > hojeIso}
                  onPress={() => dataIso && setSelecionado(dataIso)}
                  colors={colors}
                />
              );
            })}
          </View>
        ))}

        <View style={styles.legendRow}>
          <LegendItem color={PINK} label="Menstruação" colors={colors} />
          <LegendItem color={GREEN} label="Fértil" colors={colors} />
          <LegendItem color={YELLOW} label="Ovulação" colors={colors} />
          <LegendItem ring label="Hoje" colors={colors} />
        </View>

        {previaCalendario && (
          <ScaledText style={[styles.previaNota, { color: colors.muted }]}>
            Exemplo de ciclo — marque o início da sua menstruação para ver o seu.
          </ScaledText>
        )}
      </View>

      <TouchableOpacity
        style={[
          styles.primaryButton,
          {
            backgroundColor: colors.wine,
            opacity: salvando ? 0.6 : 1,
          },
        ]}
        activeOpacity={0.85}
        onPress={marcarInicio}
        disabled={salvando || !carregado}
        accessibilityRole="button"
      >
        <ScaledText style={styles.primaryButtonText}>
          {salvando
            ? 'Salvando...'
            : selecionadoEhInicio
              ? 'Desmarcar início da menstruação'
              : 'Marcar início da menstruação'}
        </ScaledText>
      </TouchableOpacity>

      {/* FASE FÉRTIL */}

      <View style={[cardStyle, styles.fertileCard]}>
        <View style={styles.fertileHeader}>
          <View style={styles.fertileBox}>
            <Image
              source={ICONES.folha}
              style={{ width: 20, height: 21 }}
              resizeMode="contain"
            />
          </View>

          <View style={styles.fertileTexts}>
            <ScaledText style={[styles.fertileTitle, { color: colors.text }]}>
              {!prox
                ? 'Janela fértil'
                : naFaseFertil
                  ? 'Você está na fase fértil'
                  : 'Próxima janela fértil'}
            </ScaledText>

            <ScaledText style={styles.fertileSubtitle}>
              {!prox
                ? 'Marque sua menstruação para calcular'
                : naFaseFertil
                  ? 'Alta probabilidade · estimativa'
                  : `Começa em ${formatarData(prox.inicioFertil)}`}
            </ScaledText>
          </View>
        </View>

        <View
          style={[
            styles.fertileDivider,
            { backgroundColor: colors.border },
          ]}
        />

        {janelaFertil.map((item) => (
          <View key={item.label} style={styles.fertileRow}>
            <ScaledText style={[styles.fertileLabel, { color: colors.muted }]}>
              {item.label}
            </ScaledText>

            <ScaledText style={[styles.fertileValue, { color: colors.text }]}>
              {item.value}
            </ScaledText>
          </View>
        ))}

        <View style={[styles.fertileNote, { backgroundColor: colors.iconBg }]}>
          <ScaledText style={[styles.fertileNoteText, { color: colors.text }]}>
            A janela fértil é só uma estimativa e não funciona como método contraceptivo. Use camisinha: ela também previne ISTs.
          </ScaledText>
        </View>
      </View>

      {/* MENSTRUAÇÃO ATRASADA */}

      {atraso >= 1 && atraso <= 45 && (
        <TouchableOpacity
          style={[
            cardStyle,
            styles.lateCard,
            { backgroundColor: colors.iconBg },
          ]}
          activeOpacity={0.85}
          onPress={() => setPainel('atraso')}
          accessibilityRole="button"
        >
          <ScaledText style={[styles.lateTitle, { color: colors.text }]}>
            Sua menstruação está {atraso}{' '}
            {atraso === 1 ? 'dia' : 'dias'} atrasada
          </ScaledText>

          <ScaledText style={[styles.lateText, { color: colors.text }]}>
            Atrasos têm vários motivos: estresse, mudança de rotina, gravidez. Vamos com calma.
          </ScaledText>

          <ScaledText
            style={[
              styles.lateText,
              { color: colors.muted, marginTop: 8 },
            ]}
          >
            Toque para ver o guia do teste de gravidez e o que fazer.
          </ScaledText>
        </TouchableOpacity>
      )}

      {/* PREVISÕES */}

      <SectionHeader
        title="Previsões"
        colors={colors}
        style={{ marginTop: SECTION_GAP }}
      />

      <View style={[cardStyle, styles.forecastCard]}>
        {previsoesLista.map((item, index) => (
          <View
            key={item.key}
            style={[
              styles.forecastRow,
              index > 0 && {
                borderTopWidth: 1,
                borderTopColor: colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.forecastDot,
                item.ring
                  ? { borderWidth: 2, borderColor: colors.wine }
                  : { backgroundColor: item.dot },
              ]}
            />

            <ScaledText style={[styles.forecastLabel, { color: colors.muted }]}>
              {item.label}
            </ScaledText>

            <ScaledText style={[styles.forecastValue, { color: colors.text }]}>
              {item.value}
            </ScaledText>
          </View>
        ))}
      </View>

      {/* HISTÓRICO DE REGULARIDADE */}

      <SectionHeader
        title="Histórico de regularidade"
        colors={colors}
        style={{ marginTop: SECTION_GAP }}
      />

      <View style={[cardStyle, styles.regCard]}>
        {duracoes.length === 0 ? (
          <ScaledText style={[styles.regVazio, { color: colors.muted }]}>
            Marque o início de pelo menos duas menstruações para ver a duração dos seus ciclos aqui.
          </ScaledText>
        ) : (
          <>
            <View style={styles.regBars}>
              {duracoes.map((n, i) => (
                <View key={i} style={styles.regCol}>
                  <ScaledText style={[styles.regValor, { color: colors.text }]}>
                    {n}
                  </ScaledText>

                  <View
                    style={[
                      styles.regBar,
                      {
                        height: Math.min(92, n * 2.6),
                        backgroundColor:
                          i === duracoes.length - 1
                            ? colors.wine
                            : PINK,
                      },
                    ]}
                  />
                </View>
              ))}
            </View>

            <ScaledText style={[styles.regLegenda, { color: colors.muted }]}>
              Dias de cada ciclo, do mais antigo ao mais recente
            </ScaledText>
          </>
        )}
      </View>

      {/* PADRÃO ENCONTRADO */}

      <View style={[cardStyle, styles.patternCard]}>
        <ScaledText style={[styles.patternTitle, { color: colors.text }]}>
          Padrão encontrado
        </ScaledText>

        <ScaledText style={[styles.patternText, { color: colors.muted }]}>
          {duracoes.length < 2
            ? 'Com algumas menstruações marcadas, mostramos aqui como o seu ciclo se comporta.'
            : `Ciclo médio de ${ciclo} dias, ${
                regular
                  ? 'bem regular'
                  : 'com variação grande entre os meses'
              }. Se os ciclos ficarem muito irregulares ou a dor atrapalhar o dia a dia, converse com uma ginecologista.`}
        </ScaledText>
      </View>

      {/* CONFIGURAR CICLO */}

      <TouchableOpacity
        style={[
          styles.outlineButton,
          {
            borderColor: colors.wine,
            opacity: salvando ? 0.6 : 1,
          },
        ]}
        activeOpacity={0.85}
        onPress={() => setPainel('config')}
        disabled={salvando}
        accessibilityRole="button"
      >
        <ScaledText style={[styles.outlineButtonText, { color: colors.wine }]}>
          Configurar ciclo
        </ScaledText>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.linkButton}
        activeOpacity={0.7}
        onPress={() => setPainel('atraso')}
        accessibilityRole="button"
      >
        <ScaledText style={[styles.linkButtonText, { color: colors.wine }]}>
          Menstruação atrasada?
        </ScaledText>
      </TouchableOpacity>

      <PainelCiclo
        tela={painel}
        onFechar={() => setPainel(null)}
        colors={colors}
        config={config}
        atraso={atraso}
        proxima={prox ? prox.proximaMenstruacao : hoje}
        temDados={inicios.length > 0}
        onSalvarConfig={salvarConfig}
        onJaMenstruei={registrarMenstruacao}
        onAbrirMapa={onAbrirMapa}
      />
    </>
  );
}

/* ---------------- tela principal ---------------- */

export default function Diario() {
  const { colors, dark } = usePreferences();
  const navigation = useNavigation();
  const { user, isGuest } = useAuth();
  const { width } = useWindowDimensions();

  const [fontsLoaded] = useFonts({
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    Nunito_400Regular,
    Nunito_500Medium,
    Nunito_700Bold,
  });

  const [aba, setAba] = useState('ciclo');

  const cardOverlap = (width * 70) / 412;
  const baseHeaderHeight = (width * 307) / 412;

  const [headerContentHeight, setHeaderContentHeight] = useState(0);

  const headerHeight = Math.max(
    baseHeaderHeight,
    headerContentHeight + cardOverlap + 20
  );

  function handleTabPress(tab) {
    if (tab.route === 'Home') {
      navigation.navigate('Home');
    } else if (tab.route === 'MapaSUS') {
      navigation.navigate('MapaSUS');
    } else if (tab.route === 'Perfil') {
      navigation.navigate('Perfil', {
        id: user?.codUsuario ?? user?.id,
      });
    } else if (tab.route === 'ServicosSUS') {
      navigation.navigate('ServicosSUS');
    } else if (tab.route === 'Comunidade') {
      navigation.navigate('Comunidade');
    }
  }

  if (!fontsLoaded) return null;

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}

        <ImageBackground
          source={
            dark
              ? require('../../assets/homeheader-escuro.png')
              : require('../../assets/homeheader.png')
          }
          style={[styles.header, { height: headerHeight }]}
          resizeMode="stretch"
        >
          <View
            style={styles.headerContent}
            onLayout={(event) => {
              const measuredHeight = event.nativeEvent.layout.height;

              setHeaderContentHeight((current) =>
                Math.abs(current - measuredHeight) > 0.5
                  ? measuredHeight
                  : current
              );
            }}
          >
            <View style={styles.titleRow}>
              <ScaledText
                style={styles.headerTitle}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.6}
              >
                Meu diário de saúde
              </ScaledText>

              <View style={styles.badge}>
                <Image
                  source={ICONES.cadeado}
                  style={{ width: 10, height: 11 }}
                  resizeMode="contain"
                />

                <ScaledText style={styles.badgeText}>
                  Privado
                </ScaledText>
              </View>
            </View>

            <ScaledText style={styles.headerSubtitle}>
              Seu ciclo, sua saúde e suas anotações — tudo num só lugar.
            </ScaledText>

            <View style={styles.tabsContainer}>
              {ABAS.map((item) => {
                const ativa = aba === item.key;

                return (
                  <TouchableOpacity
                    key={item.key}
                    style={[
                      styles.tabChip,
                      ativa && styles.tabChipActive,
                    ]}
                    activeOpacity={0.8}
                    onPress={() => setAba(item.key)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: ativa }}
                    accessibilityLabel={item.label}
                  >
                    <Image
                      source={item.icon}
                      style={{
                        width: item.w,
                        height: item.h,
                        tintColor: ativa ? colors.wine : WHITE,
                      }}
                      resizeMode="contain"
                    />

                    <ScaledText
                      style={[
                        styles.tabChipText,
                        ativa && { color: colors.wine },
                      ]}
                    >
                      {item.label}
                    </ScaledText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </ImageBackground>

        <View
          style={[
            styles.content,
            {
              marginTop:
                aba !== 'ciclo'
                  ? 30 - cardOverlap
                  : -cardOverlap,
            },
          ]}
        >
          {aba === 'ciclo' && (
            <AbaCiclo
              colors={colors}
              dark={dark}
              userId={user?.codUsuario ?? user?.id}
              isGuest={isGuest}
              onAbrirMapa={() => navigation.navigate('MapaSUS')}
            />
          )}

          {aba === 'saude' && <AbaSaude colors={colors} />}

          {aba === 'diario' && <AbaDiario colors={colors} />}
        </View>
      </ScrollView>

      <AppTabBar
        image={require('../../assets/diariofooter.png')}
        tabs={TABS}
        activeKey="Diario"
        onTabPress={handleTabPress}
      />
    </SafeAreaView>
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
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },

  /* Header */
  header: {
    width: '100%',
  },
  headerContent: {
    paddingHorizontal: 15,
    paddingTop: 50,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    flex: 1,
    fontSize: 30,
    lineHeight: 38,
    fontFamily: FONT.titleExtra,
    color: WHITE,
    marginRight: 12,
  },
  badge: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 10,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: FONT.titleBold,
    color: WHITE,
    marginLeft: 3,
  },
  headerSubtitle: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: FONT.regular,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 0,
    marginLeft: 1,
  },
  tabsContainer: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    alignItems: 'center',
    marginTop: 15,
    paddingVertical: 5,
    paddingHorizontal: 13,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  tabChip: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 25,
    borderRadius: 13,
    paddingHorizontal: 9,
    marginRight: 2,
  },
  tabChipActive: {
    backgroundColor: WHITE,
  },
  tabChipText: {
    fontSize: 12,
    fontFamily: FONT.titleBold,
    color: WHITE,
    marginLeft: 4,
  },

  content: {
    paddingHorizontal: 15,
  },
  card: {
    borderRadius: 22,
    borderWidth: 1,
    ...cardShadow,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 11,
  },
  sectionTitle: {
    fontSize: 21,
    lineHeight: 26,
    fontFamily: FONT.titleExtra,
  },
  linkText: {
    fontSize: 12,
    fontFamily: FONT.titleBold,
  },

  cycleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 82,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    ...cardShadow,
  },
  cycleRingWrapper: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  cycleRing: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 24,
    borderWidth: 4,
    transform: [{ rotate: '-20deg' }],
  },
  cycleDay: {
    fontSize: 18,
    fontFamily: FONT.titleExtra,
  },
  cycleTexts: {
    flex: 1,
  },
  cycleTitle: {
    fontSize: 14,
    fontFamily: FONT.titleBold,
    marginBottom: 4,
  },
  cycleSubtitle: {
    fontFamily: FONT.regular,
    fontSize: 12,
    lineHeight: 17,
  },

  calendarTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  monthArrows: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 28,
    paddingRight: 8,
  },
  calendarCard: {
    paddingHorizontal: 8,
    paddingTop: 13,
    paddingBottom: 11,
  },
  weekRow: {
    flexDirection: 'row',
    height: 16,
    marginBottom: 5,
  },
  weekLabel: {
    fontSize: 11,
    fontFamily: FONT.titleSemi,
  },
  weekRowDays: {
    flexDirection: 'row',
    height: 54,
  },
  dayCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: {
    fontSize: 14,
    fontFamily: FONT.titleBold,
  },
  previaNota: {
    fontSize: 11,
    fontFamily: FONT.regular,
    textAlign: 'center',
    marginTop: 8,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 16,
    marginTop: 12,
    paddingHorizontal: 9,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 4,
  },
  legendText: {
    fontSize: 10,
    fontFamily: FONT.regular,
  },

  primaryButton: {
    height: 35,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  primaryButtonText: {
    fontSize: 14,
    fontFamily: FONT.titleBold,
    color: WHITE,
  },

  fertileCard: {
    marginTop: 13,
    paddingHorizontal: 14,
    paddingTop: 15,
    paddingBottom: 11,
  },
  fertileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fertileBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: GREEN,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  fertileTexts: {
    flex: 1,
  },
  fertileTitle: {
    fontSize: 15,
    lineHeight: 20,
    fontFamily: FONT.titleBold,
  },
  fertileSubtitle: {
    fontSize: 11,
    lineHeight: 15,
    fontFamily: FONT.regular,
    color: GREEN_TEXT,
    marginTop: 2,
  },
  fertileDivider: {
    height: 1,
    marginTop: 12,
    marginBottom: 7,
  },
  fertileRow: {
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fertileLabel: {
    fontSize: 12.5,
    fontFamily: FONT.regular,
  },
  fertileValue: {
    fontSize: 12.5,
    fontFamily: FONT.titleBold,
  },

  forecastCard: {
    paddingHorizontal: 14,
    paddingVertical: 2,
  },
  forecastRow: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
  },
  forecastDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  forecastLabel: {
    flex: 1,
    fontSize: 13,
    fontFamily: FONT.regular,
  },
  forecastValue: {
    fontSize: 13,
    fontFamily: FONT.titleBold,
  },

  historyCard: {
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  historyRow: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  historyMonth: {
    fontSize: 11,
    fontFamily: FONT.regular,
    marginLeft: 8,
  },

  /* Ciclo: nota, atraso, regularidade, padrão */
  fertileNote: {
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
  },
  fertileNoteText: {
    fontSize: 11.5,
    lineHeight: 17,
    fontFamily: FONT.regular,
  },
  lateCard: {
    marginTop: 13,
    padding: 16,
  },
  lateTitle: {
    fontSize: 15,
    lineHeight: 20,
    fontFamily: FONT.titleBold,
  },
  lateText: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: FONT.regular,
    marginTop: 4,
  },
  regCard: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 12,
  },
  regVazio: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: FONT.regular,
    paddingVertical: 6,
  },
  regBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 118,
    gap: 8,
  },
  regCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  regBar: {
    width: '100%',
    borderRadius: 8,
  },
  regValor: {
    fontSize: 12,
    fontFamily: FONT.titleBold,
    marginBottom: 4,
  },
  regLegenda: {
    fontSize: 10.5,
    fontFamily: FONT.regular,
    textAlign: 'center',
    marginTop: 10,
  },
  patternCard: {
    marginTop: 13,
    padding: 16,
  },
  patternTitle: {
    fontSize: 14,
    fontFamily: FONT.titleBold,
  },
  patternText: {
    fontSize: 12,
    lineHeight: 17,
    fontFamily: FONT.regular,
    marginTop: 4,
  },

  outlineButton: {
    height: 42,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SECTION_GAP,
  },
  outlineButtonText: {
    fontSize: 14,
    fontFamily: FONT.titleBold,
  },
  linkButton: {
    alignItems: 'center',
    paddingVertical: 14,
  },
  linkButtonText: {
    fontSize: 13,
    fontFamily: FONT.titleBold,
    textDecorationLine: 'underline',
  },

  /* Aba Saúde */
  mainTitle: {
    fontSize: 24,
    lineHeight: 30,
    fontFamily: FONT.titleExtra,
  },
  healthSectionTitle: {
    fontSize: 20,
    marginTop: 25,
    marginBottom: 9,
  },
  healthCard: {
    paddingHorizontal: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowNormal: {
    paddingVertical: 16,
  },
  rowTall: {
    paddingVertical: 20,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rowTexts: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 14,
    lineHeight: 19,
    fontFamily: FONT.titleBold,
  },
  rowSubtitle: {
    fontSize: 11,
    lineHeight: 15,
    fontFamily: FONT.regular,
    marginTop: 2,
  },
  switch: {
    transform: [{ scale: 0.9 }],
  },
});
