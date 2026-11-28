import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Text as ScaledText,
  TextInput as ScaledTextInput,
} from '../../context/ScaledText';

/* ---------------- configurações ---------------- */

const FONT = {
  titleBold: 'BricolageGrotesque_700Bold',
  titleExtra: 'BricolageGrotesque_800ExtraBold',
  regular: 'Nunito_400Regular',
  medium: 'Nunito_500Medium',
  bold: 'Nunito_700Bold',
};

const WHITE = '#FFFFFF';

const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril',
  'maio', 'junho', 'julho', 'agosto',
  'setembro', 'outubro', 'novembro', 'dezembro',
];

const ATALHOS = [
  ['Hoje', 0],
  ['Ontem', 1],
  ['Há 3 dias', 3],
  ['Há 1 semana', 7],
];

const DIAS_MENSTRUACAO_OPCOES = ['3', '4', '5', '6', '7', '8+'];

const CICLOS_OPCOES = Array.from(
  { length: 15 },
  (_, i) => String(21 + i)
);

/* ---------------- datas ---------------- */

const pad = (n) => String(n).padStart(2, '0');

const paraIso = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const somarDias = (d, n) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

const dataBr = (d) =>
  `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;

const mascaraData = (texto) => {
  const n = texto.replace(/\D/g, '').slice(0, 8);

  if (n.length > 4) {
    return `${n.slice(0, 2)}/${n.slice(2, 4)}/${n.slice(4)}`;
  }

  if (n.length > 2) {
    return `${n.slice(0, 2)}/${n.slice(2)}`;
  }

  return n;
};

function brParaIso(texto) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto || '');

  if (!m) return null;

  const [, dia, mes, ano] = m;

  const data = new Date(
    Number(ano),
    Number(mes) - 1,
    Number(dia)
  );

  if (
    data.getFullYear() !== Number(ano) ||
    data.getMonth() !== Number(mes) - 1 ||
    data.getDate() !== Number(dia)
  ) {
    return null;
  }

  return `${ano}-${mes}-${dia}`;
}

const isoParaData = (iso) => {
  const [ano, mes, dia] = iso.split('-').map(Number);

  return new Date(ano, mes - 1, dia);
};

const formatarData = (data) =>
  `${data.getDate()} de ${MESES[data.getMonth()]}`;

function atalhoAtivo(texto) {
  const achou = ATALHOS.find(
    ([, dias]) =>
      dataBr(somarDias(new Date(), -dias)) === texto
  );

  return achou ? achou[0] : null;
}

/* ---------------- componentes visuais ---------------- */

function Botao({
  texto,
  onPress,
  colors,
  tipo = 'primario',
  carregando = false,
  disabled = false,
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
    suave: {
      backgroundColor: 'transparent',
      borderColor: 'transparent',
      cor: colors.wine,
    },
  }[tipo];

  return (
    <TouchableOpacity
      style={[
        styles.btn,
        {
          backgroundColor: estilos.backgroundColor,
          borderColor: estilos.borderColor,
          opacity: disabled || carregando ? 0.6 : 1,
        },
      ]}
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled || carregando}
      accessibilityRole="button"
    >
      {carregando ? (
        <ActivityIndicator color={estilos.cor} />
      ) : (
        <ScaledText
          style={[
            styles.btnText,
            { color: estilos.cor },
            tipo === 'suave' && {
              textDecorationLine: 'underline',
            },
          ]}
        >
          {texto}
        </ScaledText>
      )}
    </TouchableOpacity>
  );
}

function Chips({ opcoes, valor, onChange, colors }) {
  return (
    <View style={styles.chips}>
      {opcoes.map((opcao) => {
        const ativo = valor === opcao;

        return (
          <TouchableOpacity
            key={opcao}
            style={[
              styles.chip,
              {
                borderColor: ativo ? colors.wine : colors.border,
                backgroundColor: ativo ? colors.wine : colors.card,
              },
            ]}
            activeOpacity={0.8}
            onPress={() => onChange(opcao)}
            accessibilityRole="button"
            accessibilityState={{ selected: ativo }}
          >
            <ScaledText
              style={[
                styles.chipText,
                { color: ativo ? WHITE : colors.text },
              ]}
            >
              {opcao}
            </ScaledText>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function CampoData({
  label,
  value,
  onChangeText,
  colors,
  obrigatorio,
}) {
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
        {label}{obrigatorio ? ' *' : ''}
      </ScaledText>

      <ScaledTextInput
        style={[styles.fieldInput, { color: colors.text }]}
        placeholder="DD/MM/AAAA"
        placeholderTextColor="#B9A0A8"
        value={value}
        onChangeText={(t) => onChangeText(mascaraData(t))}
        keyboardType="numeric"
        maxLength={10}
      />
    </View>
  );
}

const Secao = ({ children, colors }) => (
  <ScaledText style={[styles.secao, { color: colors.muted }]}>
    {children}
  </ScaledText>
);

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

/* ---------------- popup ---------------- */

function PopupAviso({ popup, colors }) {
  return (
    <View
      style={styles.popupFundo}
      accessibilityViewIsModal
      accessibilityLiveRegion="polite"
    >
      <View style={[styles.popupCard, { backgroundColor: colors.card }]}>
        <View style={[styles.popupHalo, { backgroundColor: colors.iconBg }]}>
          <View
            style={[
              styles.popupMiolo,
              {
                backgroundColor: colors.iconBg,
                borderColor: colors.card,
              },
            ]}
          >
            <Ionicons
              name={popup.icone || 'checkmark'}
              size={30}
              color={colors.wine}
            />
          </View>
        </View>

        <ScaledText style={[styles.popupTitulo, { color: colors.text }]}>
          {popup.titulo}
        </ScaledText>

        {!!popup.texto && (
          <ScaledText style={[styles.popupTexto, { color: colors.muted }]}>
            {popup.texto}
          </ScaledText>
        )}

        {!!popup.itens?.length && (
          <View style={styles.popupItens}>
            {popup.itens.map((item) => (
              <View key={item} style={styles.popupItem}>
                <View
                  style={[
                    styles.popupBolinha,
                    { backgroundColor: colors.wine },
                  ]}
                />

                <ScaledText
                  style={[styles.popupItemTexto, { color: colors.text }]}
                >
                  {item}
                </ScaledText>
              </View>
            ))}
          </View>
        )}

        {!!popup.texto2 && (
          <ScaledText
            style={[
              styles.popupTexto,
              { color: colors.muted, marginTop: 12 },
            ]}
          >
            {popup.texto2}
          </ScaledText>
        )}

        <View style={{ alignSelf: 'stretch', marginTop: 20 }}>
          {popup.botoes.map((botao) => (
            <TouchableOpacity
              key={botao.texto}
              style={[
                styles.popupBtn,
                botao.tipo === 'secundario'
                  ? {
                      borderColor: colors.wine,
                      backgroundColor: 'transparent',
                    }
                  : {
                      borderColor: colors.wine,
                      backgroundColor: colors.wine,
                    },
              ]}
              activeOpacity={0.85}
              onPress={botao.onPress}
              accessibilityRole="button"
            >
              <ScaledText
                style={[
                  styles.popupBtnTexto,
                  {
                    color:
                      botao.tipo === 'secundario'
                        ? colors.wine
                        : WHITE,
                  },
                ]}
              >
                {botao.texto}
              </ScaledText>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
}

/* ---------------- configurar ciclo ---------------- */

function FormConfig({
  config,
  onSalvar,
  onFechar,
  onPopup,
  fecharPopup,
  colors,
}) {
  const [passo, setPasso] = useState(1);
  const [ultima, setUltima] = useState('');
  const [dias, setDias] = useState(
    config?.menstruacao
      ? config.menstruacao >= 8
        ? '8+'
        : String(config.menstruacao)
      : '5'
  );

  const [ciclo, setCiclo] = useState(
    config?.ciclo ? String(config.ciclo) : '28'
  );

  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const numeroDias = dias === '8+' ? 8 : Number(dias);

  function validarUltima() {
    const iso = brParaIso(ultima);

    if (!iso) {
      return {
        erro: 'Informe a data (DD/MM/AAAA) ou toque em “Não sei”.',
      };
    }

    if (iso > paraIso(new Date())) {
      return { erro: 'A data não pode estar no futuro.' };
    }

    return { iso };
  }

  function continuarPasso1() {
    const resultado = validarUltima();

    if (resultado.erro) {
      setErro(resultado.erro);
      return;
    }

    setErro('');
    setPasso(2);
  }

  async function finalizar(cicloFinal) {
    if (salvando) return;

    const semData = !ultima;

    if (!semData) {
      const resultado = validarUltima();

      if (resultado.erro) {
        setPasso(1);
        setErro(resultado.erro);
        return;
      }
    }

    const iso = semData ? null : brParaIso(ultima);

    const cfg = {
      ciclo: cicloFinal,
      menstruacao: numeroDias,
    };

    if (semData) {
      const itens = [
        'A data em que sua última menstruação começou',
      ];

      if (!cicloFinal) {
        itens.push(
          'A duração do seu ciclo (usamos 28 dias até você saber)'
        );
      }

      onPopup({
        icone: 'alert-circle-outline',
        titulo: 'Faltam informações para calcular',
        texto:
          'Ainda não conseguimos prever sua próxima menstruação nem sua janela fértil, porque não temos:',
        itens,
        texto2:
          'Sem problema: anote o primeiro dia da sua próxima menstruação no calendário. Com duas menstruações marcadas, calculamos a duração real do seu ciclo.',
        botoes: [
          {
            texto: 'Entendi',
            onPress: async () => {
              fecharPopup();

              try {
                setSalvando(true);
                await onSalvar(cfg, null);
                onFechar();
              } catch (e) {
                onPopup({
                  icone: 'alert-circle-outline',
                  titulo: 'Não foi possível salvar',
                  texto:
                    e?.message || 'Tente novamente em instantes.',
                  botoes: [
                    {
                      texto: 'OK',
                      onPress: fecharPopup,
                    },
                  ],
                });
              } finally {
                setSalvando(false);
              }
            },
          },
          {
            texto: 'Preencher agora',
            tipo: 'secundario',
            onPress: () => {
              fecharPopup();
              setPasso(1);
            },
          },
        ],
      });

      return;
    }

    setSalvando(true);

    try {
      await onSalvar(cfg, iso);

      const resumo =
        `Última menstruação em ${formatarData(isoParaData(iso))}, ` +
        `menstruação de ${numeroDias} dias`;

      onPopup({
        icone: 'checkmark',
        titulo: 'Ciclo salvo',
        texto: cicloFinal
          ? `${resumo} e ciclo de ${cicloFinal} dias. Já calculamos suas previsões.`
          : `${resumo}. Como você não sabe a duração do ciclo, usamos 28 dias por enquanto. Anote o primeiro dia de cada menstruação no calendário: com duas marcadas, calculamos a duração real.`,
        botoes: [
          {
            texto: 'OK',
            onPress: () => {
              fecharPopup();
              onFechar();
            },
          },
        ],
      });
    } catch (e) {
      onPopup({
        icone: 'alert-circle-outline',
        titulo: 'Erro ao salvar',
        texto: e?.message || 'Não foi possível salvar sua configuração.',
        botoes: [
          {
            texto: 'Tentar novamente',
            onPress: () => {
              fecharPopup();
              finalizar(cicloFinal);
            },
          },
          {
            texto: 'Fechar',
            tipo: 'secundario',
            onPress: fecharPopup,
          },
        ],
      });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <Passos n={passo} total={3} colors={colors} />

      {passo === 1 && (
        <>
          <ScaledText style={[styles.pergunta, { color: colors.text }]}>
            Quando começou sua última menstruação?
          </ScaledText>

          <ScaledText style={[styles.dica, { color: colors.muted }]}>
            Pode ser um palpite. A gente ajusta depois.
          </ScaledText>

          <Chips
            opcoes={ATALHOS.map(([rotulo]) => rotulo)}
            valor={atalhoAtivo(ultima)}
            onChange={(rotulo) => {
              const diasAtras = ATALHOS.find(
                ([nome]) => nome === rotulo
              )[1];

              setUltima(dataBr(somarDias(new Date(), -diasAtras)));
              setErro('');
            }}
            colors={colors}
          />

          <View style={{ height: 12 }} />

          <CampoData
            label="Primeiro dia"
            value={ultima}
            onChangeText={(texto) => {
              setUltima(texto);
              setErro('');
            }}
            colors={colors}
          />
        </>
      )}

      {passo === 2 && (
        <>
          <ScaledText style={[styles.pergunta, { color: colors.text }]}>
            Quantos dias dura sua menstruação?
          </ScaledText>

          <ScaledText style={[styles.dica, { color: colors.muted }]}>
            Usamos isso para colorir o calendário.
          </ScaledText>

          <Chips
            opcoes={DIAS_MENSTRUACAO_OPCOES}
            valor={dias}
            onChange={setDias}
            colors={colors}
          />
        </>
      )}

      {passo === 3 && (
        <>
          <ScaledText style={[styles.pergunta, { color: colors.text }]}>
            E o ciclo inteiro, de uma menstruação à outra?
          </ScaledText>

          <ScaledText style={[styles.dica, { color: colors.muted }]}>
            A média é entre 21 e 35 dias. Se não souber, usamos 28 e aprendemos com seus registros.
          </ScaledText>

          <Chips
            opcoes={CICLOS_OPCOES}
            valor={ciclo}
            onChange={setCiclo}
            colors={colors}
          />
        </>
      )}

      {!!erro && (
        <ScaledText style={styles.erro}>{erro}</ScaledText>
      )}

      <View style={{ height: 6 }} />

      {passo === 1 && (
        <>
          <Botao
            texto="Continuar"
            colors={colors}
            onPress={continuarPasso1}
          />

          <Botao
            texto="Não sei"
            tipo="suave"
            colors={colors}
            onPress={() => {
              setUltima('');
              setErro('');
              setPasso(2);
            }}
          />
        </>
      )}

      {passo === 2 && (
        <>
          <Botao
            texto="Continuar"
            colors={colors}
            onPress={() => setPasso(3)}
          />

          <Botao
            texto="Voltar"
            tipo="secundario"
            colors={colors}
            onPress={() => setPasso(1)}
          />
        </>
      )}

      {passo === 3 && (
        <>
          <Botao
            texto="Salvar configuração"
            colors={colors}
            onPress={() => finalizar(Number(ciclo))}
            carregando={salvando}
          />

          <Botao
            texto="Não sei o tamanho do ciclo"
            tipo="suave"
            colors={colors}
            onPress={() => finalizar(null)}
            disabled={salvando}
          />

          <Botao
            texto="Voltar"
            tipo="secundario"
            colors={colors}
            onPress={() => setPasso(2)}
            disabled={salvando}
          />
        </>
      )}
    </>
  );
}

/* ---------------- menstruação atrasada ---------------- */

const GUIA = [
  [
    '1. Quando fazer',
    'A partir do 1º dia de atraso. Antes disso, o resultado pode falhar.',
  ],
  [
    '2. Como fazer',
    'Siga as instruções do teste de farmácia. A primeira urina do dia pode ajudar, especialmente nos primeiros dias de atraso. Também é possível fazer exame de sangue na UBS.',
  ],
  [
    '3. E depois',
    'Positivo ou negativo, você pode conversar com uma profissional, de graça e sem julgamento.',
  ],
];

function TelaAtraso({
  atraso,
  proxima,
  temDados,
  onJaMenstruei,
  onAbrirMapa,
  colors,
}) {
  const atrasada = temDados && atraso >= 1;

  return (
    <>
      <View
        style={[
          styles.destaque,
          {
            backgroundColor: colors.iconBg,
            borderColor: colors.border,
          },
        ]}
      >
        <ScaledText style={[styles.destaqueTitulo, { color: colors.text }]}>
          {!temDados
            ? 'Vamos calcular seu atraso'
            : atrasada
              ? `Sua menstruação está ${atraso} ${atraso === 1 ? 'dia' : 'dias'} atrasada`
              : 'Sua menstruação não está atrasada'}
        </ScaledText>

        <ScaledText style={[styles.destaqueTexto, { color: colors.text }]}>
          {!temDados
            ? 'Marque o início da última menstruação no calendário (ou em “Configurar ciclo”) para eu saber a previsão.'
            : atrasada
              ? 'Atrasos têm vários motivos: estresse, mudança de rotina, gravidez. Vamos com calma.'
              : `Pela sua previsão, ela vem por volta de ${formatarData(proxima)}. O guia abaixo fica aqui para quando precisar.`}
        </ScaledText>
      </View>

      <Secao colors={colors}>
        Guia do teste de gravidez
      </Secao>

      <View
        style={[
          styles.lista,
          {
            borderColor: colors.border,
            backgroundColor: colors.card,
          },
        ]}
      >
        {GUIA.map(([titulo, texto], i) => (
          <View
            key={titulo}
            style={[
              styles.guiaLinha,
              i > 0 && {
                borderTopWidth: 1,
                borderTopColor: colors.border,
              },
            ]}
          >
            <ScaledText style={[styles.guiaTitulo, { color: colors.text }]}>
              {titulo}
            </ScaledText>

            <ScaledText style={[styles.guiaTexto, { color: colors.muted }]}>
              {texto}
            </ScaledText>
          </View>
        ))}
      </View>

      <View style={[styles.aviso, { backgroundColor: colors.iconBg }]}>
        <Ionicons
          name="alert-circle-outline"
          size={18}
          color={colors.wine}
        />

        <ScaledText style={[styles.avisoTexto, { color: colors.text }]}>
          Dor forte, sangramento fora do normal ou tontura? Procure uma UBS ou UPA, não precisa esperar o teste.
        </ScaledText>
      </View>

      <View style={{ height: 6 }} />

      <Botao
        texto="UBS mais próxima"
        colors={colors}
        onPress={onAbrirMapa}
      />

      <Botao
        texto="Já menstruei"
        tipo="secundario"
        colors={colors}
        onPress={onJaMenstruei}
      />
    </>
  );
}

/* ---------------- já menstruei ---------------- */

function FormJaMenstruei({ onConfirmar, colors }) {
  const [data, setData] = useState(dataBr(new Date()));
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function confirmar() {
    if (salvando) return;

    const iso = brParaIso(data);

    if (!iso) {
      setErro('Data: use o formato DD/MM/AAAA.');
      return;
    }

    if (iso > paraIso(new Date())) {
      setErro('A data não pode estar no futuro.');
      return;
    }

    setSalvando(true);
    setErro('');

    try {
      await onConfirmar(iso);
    } catch (e) {
      setErro(
        e?.message || 'Não foi possível registrar a menstruação.'
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <ScaledText style={[styles.pergunta, { color: colors.text }]}>
        Quando a menstruação veio?
      </ScaledText>

      <ScaledText style={[styles.dica, { color: colors.muted }]}>
        Marcamos como o primeiro dia e recalculamos sua previsão e o dia do ciclo.
      </ScaledText>

      <Chips
        opcoes={ATALHOS.slice(0, 3).map(([rotulo]) => rotulo)}
        valor={atalhoAtivo(data)}
        onChange={(rotulo) => {
          const diasAtras = ATALHOS.find(
            ([nome]) => nome === rotulo
          )[1];

          setData(dataBr(somarDias(new Date(), -diasAtras)));
          setErro('');
        }}
        colors={colors}
      />

      <View style={{ height: 12 }} />

      <CampoData
        label="Primeiro dia"
        value={data}
        onChangeText={(texto) => {
          setData(texto);
          setErro('');
        }}
        colors={colors}
        obrigatorio
      />

      {!!erro && (
        <ScaledText style={styles.erro}>{erro}</ScaledText>
      )}

      <View style={{ height: 6 }} />

      <Botao
        texto="Confirmar"
        colors={colors}
        onPress={confirmar}
        carregando={salvando}
      />
    </>
  );
}

/* ---------------- conteúdo do painel ---------------- */

function Conteudo({
  tela,
  onFechar,
  colors,
  config,
  atraso,
  proxima,
  temDados,
  onSalvarConfig,
  onJaMenstruei,
  onAbrirMapa,
}) {
  const [pilha, setPilha] = useState([tela]);
  const [popup, setPopup] = useState(null);

  const fecharPopup = () => setPopup(null);

  const atual = pilha[pilha.length - 1];

  const voltar = () => {
    setPilha((p) => p.length > 1 ? p.slice(0, -1) : p);
  };

  let titulo = '';
  let corpo = null;

  if (atual === 'config') {
    titulo = 'Configurar ciclo';

    corpo = (
      <FormConfig
        config={config}
        colors={colors}
        onSalvar={onSalvarConfig}
        onFechar={onFechar}
        onPopup={setPopup}
        fecharPopup={fecharPopup}
      />
    );
  } else if (atual === 'atraso') {
    titulo = 'Menstruação atrasada';

    corpo = (
      <TelaAtraso
        atraso={atraso}
        proxima={proxima}
        temDados={temDados}
        colors={colors}
        onJaMenstruei={() =>
          setPilha((p) => [...p, 'jaMenstruei'])
        }
        onAbrirMapa={() => {
          onFechar();
          onAbrirMapa?.();
        }}
      />
    );
  } else if (atual === 'jaMenstruei') {
    titulo = 'Já menstruei';

    corpo = (
      <FormJaMenstruei
        colors={colors}
        onConfirmar={async (iso) => {
          await onJaMenstruei(iso);

          setPopup({
            icone: 'checkmark',
            titulo: 'Menstruação anotada',
            texto: 'Recalculamos sua previsão e o dia do seu ciclo.',
            botoes: [
              {
                texto: 'OK',
                onPress: () => {
                  fecharPopup();
                  onFechar();
                },
              },
            ],
          });
        }}
      />
    );
  }

  return (
    <View style={{ flex: 1 }}>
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
            onPress={pilha.length > 1 ? voltar : onFechar}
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
              name={pilha.length > 1 ? 'chevron-back' : 'close'}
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

      {!!popup && (
        <PopupAviso popup={popup} colors={colors} />
      )}
    </View>
  );
}

/* ---------------- exportação ---------------- */

/**
 * tela: 'config' | 'atraso' | null
 *
 * onSalvarConfig(config, iso):
 *   callback assíncrono para salvar configuração e última menstruação.
 *
 * onJaMenstruei(iso):
 *   callback assíncrono para registrar novo início menstrual.
 */

export default function PainelCiclo(props) {
  const { tela, onFechar } = props;

  return (
    <Modal
      visible={!!tela}
      animationType="slide"
      onRequestClose={onFechar}
    >
      {!!tela && (
        <Conteudo
          key={tela}
          {...props}
        />
      )}
    </Modal>
  );
}

/* ---------------- estilos ---------------- */

const styles = StyleSheet.create({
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
    lineHeight: 17,
    marginBottom: 14,
  },

  secao: {
    fontSize: 12,
    fontFamily: FONT.bold,
    marginTop: 18,
    marginBottom: 8,
  },

  erro: {
    color: '#C62840',
    fontSize: 12,
    fontFamily: FONT.bold,
    marginTop: 10,
    marginBottom: 6,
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

  destaque: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
  },

  destaqueTitulo: {
    fontSize: 20,
    lineHeight: 25,
    fontFamily: FONT.titleExtra,
  },

  destaqueTexto: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: FONT.regular,
    marginTop: 8,
  },

  lista: {
    borderWidth: 1,
    borderRadius: 18,
    overflow: 'hidden',
  },

  guiaLinha: {
    paddingVertical: 13,
    paddingHorizontal: 14,
  },

  guiaTitulo: {
    fontSize: 14,
    fontFamily: FONT.bold,
  },

  guiaTexto: {
    fontSize: 12,
    fontFamily: FONT.regular,
    lineHeight: 17,
    marginTop: 3,
  },

  aviso: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderRadius: 14,
    padding: 12,
    marginTop: 14,
  },

  avisoTexto: {
    flex: 1,
    fontSize: 12,
    fontFamily: FONT.medium,
    lineHeight: 17,
  },

  popupFundo: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(40,10,20,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },

  popupCard: {
    alignSelf: 'stretch',
    borderRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 24,
    alignItems: 'center',
    maxWidth: 420,
  },

  popupHalo: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    opacity: 1,
  },

  popupMiolo: {
    width: 66,
    height: 66,
    borderRadius: 33,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },

  popupTitulo: {
    fontSize: 21,
    lineHeight: 26,
    fontFamily: FONT.titleExtra,
    textAlign: 'center',
  },

  popupTexto: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: FONT.regular,
    textAlign: 'center',
    marginTop: 8,
  },

  popupItens: {
    alignSelf: 'stretch',
    marginTop: 12,
    gap: 8,
  },

  popupItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },

  popupBolinha: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
  },

  popupItemTexto: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    fontFamily: FONT.bold,
  },

  popupBtn: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },

  popupBtnTexto: {
    fontSize: 15,
    fontFamily: FONT.bold,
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
});
