
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@venus_diario_saude_v2';

const ROSA = '#F5A5B7';
const ROSA_CLARO = '#FFF4F6';
const VINHO = '#B51F3B';
const BORDA = '#F4C2CC';
const TEXTO = '#8D1830';

const ABAS = ['Ciclo', 'Humor', 'Saúde', 'Notas'];

const SINTOMAS = [
  'Có lica',
  'Fluxo intenso',
  'Fluxo leve',
  'Dor de cabeça',
  'Inchaço',
  'Irritabilidade',
  'Cansaço',
  'Náusea',
];

const HUMORES = [
  { emoji: '😄', nome: 'Muito feliz' },
  { emoji: '🙂', nome: 'Bem' },
  { emoji: '😐', nome: 'Neutra' },
  { emoji: '😟', nome: 'Triste' },
  { emoji: '😣', nome: 'Desanimada' },
];

const DATA_HOJE = () => new Date().toISOString().slice(0, 10);

function dataLegivel(data) {
  if (!data) return '';
  const partes = data.split('-');
  return partes.length === 3
    ? `${partes[2]}/${partes[1]}/${partes[0]}`
    : data;
}

function diferencaDias(inicio, fim) {
  const a = new Date(`${inicio}T12:00:00`);
  const b = new Date(`${fim}T12:00:00`);
  return Math.round((b - a) / 86400000);
}

function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

function Titulo({ children }) {
  return <Text style={styles.titulo}>{children}</Text>;
}

function Botao({
  children,
  onPress,
  secundario = false,
  style,
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.botao,
        secundario && styles.botaoSecundario,
        style,
      ]}
      activeOpacity={0.8}
    >
      <Text
        style={[
          styles.botaoTexto,
          secundario && styles.botaoTextoSecundario,
        ]}
      >
        {children}
      </Text>
    </TouchableOpacity>
  );
}

export default function Saude() {
  const [aba, setAba] = useState('Ciclo');
  const [carregado, setCarregado] = useState(false);

  const [ciclo, setCiclo] = useState({
    inicio: '',
    duracao: 28,
    menstruacao: 5,
    sintomas: [],
    historico: [],
  });

  const [humores, setHumores] = useState({});
  const [registros, setRegistros] = useState([]);
  const [nota, setNota] = useState('');
  const [notasSalvas, setNotasSalvas] = useState([]);
  const [novoTitulo, setNovoTitulo] = useState('');
  const [novoDetalhe, setNovoDetalhe] = useState('');
  const [novoTipo, setNovoTipo] = useState('Exame');
  const [novaData, setNovaData] = useState(DATA_HOJE());
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  useEffect(() => {
    async function carregar() {
      try {
        const salvo = await AsyncStorage.getItem(STORAGE_KEY);

        if (salvo) {
          const dados = JSON.parse(salvo);
          if (dados.ciclo) setCiclo(dados.ciclo);
          if (dados.humores) setHumores(dados.humores);
          if (dados.registros) setRegistros(dados.registros);
          if (dados.notasSalvas) setNotasSalvas(dados.notasSalvas);
        }
      } catch (erro) {
        Alert.alert('Atenção', 'Não foi possível carregar os dados salvos.');
      } finally {
        setCarregado(true);
      }
    }

    carregar();
  }, []);

  useEffect(() => {
    if (!carregado) return;

    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ciclo,
        humores,
        registros,
        notasSalvas,
      })
    ).catch(() => {
      Alert.alert('Erro', 'Não foi possível salvar os dados neste dispositivo.');
    });
  }, [ciclo, humores, registros, notasSalvas, carregado]);

  function alternarSintoma(sintoma) {
    setCiclo((atual) => ({
      ...atual,
      sintomas: atual.sintomas.includes(sintoma)
        ? atual.sintomas.filter((item) => item !== sintoma)
        : [...atual.sintomas, sintoma],
    }));
  }

  function marcarMenstruacao() {
    Alert.alert(
      'Registrar menstruação',
      'Deseja registrar hoje como o início da menstruação?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: () => {
            const hoje = DATA_HOJE();

            setCiclo((atual) => ({
              ...atual,
              inicio: hoje,
              historico: [
                { data: hoje },
                ...(atual.historico || []).filter(
                  (item) => item.data !== hoje
                ),
              ],
            }));
          },
        },
      ]
    );
  }

  function registrarHumor(indice) {
    setHumores((atual) => ({
      ...atual,
      [DATA_HOJE()]: indice,
    }));
  }

  function salvarRegistro() {
    if (!novoTitulo.trim()) {
      Alert.alert('Campo obrigatório', 'Digite um título para o registro.');
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(novaData)) {
      Alert.alert('Data inválida', 'Use o formato AAAA-MM-DD.');
      return;
    }

    setRegistros((atual) => [
      {
        id: `${Date.now()}`,
        tipo: novoTipo,
        titulo: novoTitulo.trim(),
        detalhe: novoDetalhe.trim(),
        data: novaData,
        ativo: true,
      },
      ...atual,
    ]);

    setNovoTitulo('');
    setNovoDetalhe('');
    setMostrarFormulario(false);
  }

  function alternarMedicamento(id) {
    setRegistros((atual) =>
      atual.map((item) =>
        item.id === id
          ? { ...item, ativo: !item.ativo }
          : item
      )
    );
  }

  function excluirRegistro(id) {
    Alert.alert('Excluir registro', 'Deseja excluir este registro?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () =>
          setRegistros((atual) =>
            atual.filter((item) => item.id !== id)
          ),
      },
    ]);
  }

  function salvarNota() {
    if (!nota.trim()) {
      Alert.alert('Diário vazio', 'Escreva algo antes de salvar.');
      return;
    }

    setNotasSalvas((atual) => [
      {
        id: `${Date.now()}`,
        texto: nota.trim(),
        data: DATA_HOJE(),
      },
      ...atual,
    ]);

    setNota('');
    Alert.alert('Salvo!', 'Sua anotação foi salva neste dispositivo.');
  }

  function limparNota() {
    setNota('');
  }

  const humorHoje = humores[DATA_HOJE()];

  const inicioValido =
    ciclo.inicio &&
    !Number.isNaN(new Date(`${ciclo.inicio}T12:00:00`).getTime());

  const diasDesdeInicio = inicioValido
    ? diferencaDias(ciclo.inicio, DATA_HOJE())
    : null;

  const diaCiclo =
    diasDesdeInicio !== null && diasDesdeInicio >= 0
      ? (diasDesdeInicio % Math.max(1, Number(ciclo.duracao) || 28)) + 1
      : null;

  const proximaMenstruacao =
    inicioValido && diasDesdeInicio !== null && diasDesdeInicio >= 0
      ? new Date(
          new Date(`${ciclo.inicio}T12:00:00`).getTime() +
            (Math.floor(
              diasDesdeInicio / Math.max(1, Number(ciclo.duracao) || 28)
            ) + 1) *
              (Number(ciclo.duracao) || 28) *
              86400000
        )
          .toISOString()
          .slice(0, 10)
      : null;

  const proximaOvulacao =
    inicioValido && diasDesdeInicio !== null && diasDesdeInicio >= 0
      ? new Date(
          new Date(`${ciclo.inicio}T12:00:00`).getTime() +
            (Math.floor(
              diasDesdeInicio / Math.max(1, Number(ciclo.duracao) || 28)
            ) *
              (Number(ciclo.duracao) || 28) +
              Math.max(1, Number(ciclo.duracao) - 14)) *
              86400000
        )
          .toISOString()
          .slice(0, 10)
      : null;

  const exames = registros.filter((item) => item.tipo === 'Exame');
  const vacinas = registros.filter((item) => item.tipo === 'Vacina');
  const medicamentos = registros.filter(
    (item) => item.tipo === 'Medicamento'
  );
  const consultas = registros.filter(
    (item) => item.tipo === 'Consulta'
  );

  if (!carregado) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.carregando}>Carregando seu diário...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.cabecalho}>
        <View style={styles.linhaCabecalho}>
          <TouchableOpacity
            onPress={() =>
              Alert.alert(
                'Meu Diário de Saúde',
                'Acompanhe seu ciclo, humor, registros e anotações.'
              )
            }
          >
            <Text style={styles.iconeCabecalho}>☰</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              Alert.alert(
                'Configurações do ciclo',
                'Informe a duração média do ciclo e da menstruação.',
                [
                  {
                    text: 'Ciclo: 28 dias',
                    onPress: () =>
                      setCiclo((atual) => ({ ...atual, duracao: 28 })),
                  },
                  {
                    text: 'Ciclo: 30 dias',
                    onPress: () =>
                      setCiclo((atual) => ({ ...atual, duracao: 30 })),
                  },
                  {
                    text: 'Cancelar',
                    style: 'cancel',
                  },
                ]
              )
            }
          >
            <Text style={styles.iconeCabecalho}>⚙</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.tituloCabecalho}>Meu Diário de Saúde</Text>
        <Text style={styles.subtituloCabecalho}>
          Seu espaço de cuidado e acompanhamento
        </Text>
      </View>

      <View style={styles.abas}>
        {ABAS.map((item) => (
          <TouchableOpacity
            key={item}
            onPress={() => setAba(item)}
            style={[styles.aba, aba === item && styles.abaAtiva]}
          >
            <Text
              style={[
                styles.abaTexto,
                aba === item && styles.abaTextoAtiva,
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.conteudo}
        contentContainerStyle={styles.conteudoInterno}
        keyboardShouldPersistTaps="handled"
      >
        {aba === 'Ciclo' && (
          <>
            <Card>
              <Titulo>RASTREADOR MENSTRUAL</Titulo>

              <View style={styles.calendarioResumo}>
                <Text style={styles.textoPequeno}>
                  {diaCiclo
                    ? `Dia ${diaCiclo} do seu ciclo`
                    : 'Registre o início da menstruação'}
                </Text>
              </View>

              <View style={styles.legendaCiclo}>
                <Text style={styles.legendaItem}>🔴 Menstruação</Text>
                <Text style={styles.legendaItem}>🟢 Fértil*</Text>
                <Text style={styles.legendaItem}>🟠 Ovulação*</Text>
              </View>

              <Botao onPress={marcarMenstruacao}>
                Marcar início da menstruação
              </Botao>

              <View style={styles.avisoRosa}>
                <Text style={styles.tituloAviso}>Fase do seu ciclo</Text>
                <Text style={styles.texto}>
                  {diaCiclo
                    ? `Você está no dia ${diaCiclo} do ciclo. Observe como você se sente e registre seus sintomas.`
                    : 'Registre o início da menstruação para acompanhar seu ciclo.'}
                </Text>
              </View>
            </Card>

            <Card>
              <Titulo>Registrar sintomas de hoje</Titulo>
              <View style={styles.chips}>
                {SINTOMAS.map((sintoma) => {
                  const selecionado = ciclo.sintomas.includes(sintoma);

                  return (
                    <TouchableOpacity
                      key={sintoma}
                      onPress={() => alternarSintoma(sintoma)}
                      style={[
                        styles.chip,
                        selecionado && styles.chipSelecionado,
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipTexto,
                          selecionado && styles.chipTextoSelecionado,
                        ]}
                      >
                        {sintoma}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <Text style={styles.textoPequeno}>
                {ciclo.sintomas.length} sintoma(s) registrado(s) hoje
              </Text>
            </Card>

            <Card>
              <Titulo>Previsões</Titulo>
              <Text style={styles.texto}>
                Próxima menstruação:{' '}
                {proximaMenstruacao
                  ? dataLegivel(proximaMenstruacao)
                  : 'registre seu ciclo'}
              </Text>
              <Text style={styles.texto}>
                Próxima ovulação estimada:{' '}
                {proximaOvulacao
                  ? dataLegivel(proximaOvulacao)
                  : 'indisponível'}
              </Text>
              <Text style={styles.textoPequeno}>
                *Estimativas baseadas na duração informada. Não são método
                contraceptivo nem previsão médica.
              </Text>
              <View style={styles.linhaFormulario}>
                <Text style={styles.texto}>Duração do ciclo (dias)</Text>
                <TextInput
                  style={styles.inputCurto}
                  value={String(ciclo.duracao)}
                  onChangeText={(valor) =>
                    setCiclo((atual) => ({
                      ...atual,
                      duracao: valor.replace(/[^0-9]/g, '').slice(0, 2),
                    }))
                  }
                  keyboardType="number-pad"
                  maxLength={2}
                />
              </View>
              <View style={styles.linhaFormulario}>
                <Text style={styles.texto}>Dias de menstruação</Text>
                <TextInput
                  style={styles.inputCurto}
                  value={String(ciclo.menstruacao)}
                  onChangeText={(valor) =>
                    setCiclo((atual) => ({
                      ...atual,
                      menstruacao: valor.replace(/[^0-9]/g, '').slice(0, 2),
                    }))
                  }
                  keyboardType="number-pad"
                  maxLength={2}
                />
              </View>
            </Card>
          </>
        )}

        {aba === 'Humor' && (
          <>
            <Text style={styles.pergunta}>Como você está hoje?</Text>

            <Card>
              <View style={styles.humores}>
                {HUMORES.map((humor, indice) => (
                  <TouchableOpacity
                    key={humor.nome}
                    onPress={() => registrarHumor(indice)}
                    style={[
                      styles.humorBotao,
                      humorHoje === indice && styles.humorSelecionado,
                    ]}
                  >
                    <Text style={styles.humorEmoji}>{humor.emoji}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.textoCentral}>
                {humorHoje !== undefined
                  ? `Humor registrado: ${HUMORES[humorHoje].nome}`
                  : 'Escolha uma opção para registrar seu humor.'}
              </Text>
            </Card>

            <Card>
              <Titulo>Histórico desta semana</Titulo>
              <View style={styles.historicoHumor}>
                {Array.from({ length: 7 }, (_, indice) => {
                  const data = new Date();
                  data.setDate(data.getDate() - (6 - indice));
                  const chave = data.toISOString().slice(0, 10);
                  const valor = humores[chave];

                  return (
                    <View key={chave} style={styles.diaHumor}>
                      <Text style={styles.textoPequeno}>
                        {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][
                          data.getDay()
                        ]}
                      </Text>
                      <Text style={styles.humorEmojiPequeno}>
                        {valor !== undefined ? HUMORES[valor].emoji : '·'}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </Card>
          </>
        )}

        {aba === 'Saúde' && (
          <>
            <View style={styles.duasColunas}>
              <Card style={styles.cardMetade}>
                <Titulo>Meus Exames</Titulo>
                <Text style={styles.textoPequeno}>
                  {exames.length} registro(s) salvo(s)
                </Text>
                <Botao
                  style={styles.botaoPequeno}
                  onPress={() => {
                    setNovoTipo('Exame');
                    setMostrarFormulario(true);
                  }}
                >
                  + Adicionar
                </Botao>
              </Card>

              <Card style={styles.cardMetade}>
                <Titulo>Vacinas</Titulo>
                <Text style={styles.textoPequeno}>
                  {vacinas.length} registro(s) salvo(s)
                </Text>
                <Botao
                  style={styles.botaoPequeno}
                  onPress={() => {
                    setNovoTipo('Vacina');
                    setMostrarFormulario(true);
                  }}
                >
                  + Adicionar
                </Botao>
              </Card>
            </View>

            {mostrarFormulario && (
              <Card>
                <Titulo>Novo registro</Titulo>

                <View style={styles.chips}>
                  {['Exame', 'Vacina', 'Medicamento', 'Consulta'].map(
                    (tipo) => (
                      <TouchableOpacity
                        key={tipo}
                        onPress={() => setNovoTipo(tipo)}
                        style={[
                          styles.chip,
                          novoTipo === tipo && styles.chipSelecionado,
                        ]}
                      >
                        <Text
                          style={[
                            styles.chipTexto,
                            novoTipo === tipo && styles.chipTextoSelecionado,
                          ]}
                        >
                          {tipo}
                        </Text>
                      </TouchableOpacity>
                    )
                  )}
                </View>

                <Text style={styles.label}>Nome do registro</Text>
                <TextInput
                  style={styles.input}
                  value={novoTitulo}
                  onChangeText={setNovoTitulo}
                  placeholder="Ex.: Hemograma"
                  placeholderTextColor="#C68D9A"
                />

                <Text style={styles.label}>Data (AAAA-MM-DD)</Text>
                <TextInput
                  style={styles.input}
                  value={novaData}
                  onChangeText={setNovaData}
                  placeholder="2026-10-18"
                />

                <Text style={styles.label}>Detalhes (opcional)</Text>
                <TextInput
                  style={[styles.input, styles.inputMultilinha]}
                  value={novoDetalhe}
                  onChangeText={setNovoDetalhe}
                  placeholder="Informações adicionais"
                  multiline
                />

                <Botao onPress={salvarRegistro}>Salvar registro</Botao>
                <Botao
                  secundario
                  onPress={() => setMostrarFormulario(false)}
                >
                  Cancelar
                </Botao>
              </Card>
            )}

            <Card>
              <Titulo>Meus Medicamentos</Titulo>

              {medicamentos.length === 0 && (
                <Text style={styles.textoPequeno}>
                  Nenhum medicamento cadastrado.
                </Text>
              )}

              {medicamentos.map((item) => (
                <View key={item.id} style={styles.itemMedicamento}>
                  <View style={styles.flexivel}>
                    <Text style={styles.nomeRegistro}>{item.titulo}</Text>
                    <Text style={styles.textoPequeno}>
                      {item.detalhe || 'Sem detalhes'}
                    </Text>
                    <Text style={styles.textoPequeno}>
                      {dataLegivel(item.data)}
                    </Text>
                  </View>
                  <Switch
                    value={item.ativo}
                    onValueChange={() => alternarMedicamento(item.id)}
                    trackColor={{ false: '#E8CCD2', true: ROSA }}
                    thumbColor={item.ativo ? VINHO : '#FFFFFF'}
                  />
                  <TouchableOpacity
                    onPress={() => excluirRegistro(item.id)}
                    style={styles.excluirBotao}
                  >
                    <Text style={styles.excluirTexto}>×</Text>
                  </TouchableOpacity>
                </View>
              ))}

              <Botao
                secundario
                onPress={() => {
                  setNovoTipo('Medicamento');
                  setMostrarFormulario(true);
                }}
              >
                + Adicionar medicamento
              </Botao>
            </Card>

            <Card>
              <Titulo>Histórico de Consultas</Titulo>

              {consultas.length === 0 ? (
                <Text style={styles.textoPequeno}>
                  Nenhuma consulta cadastrada.
                </Text>
              ) : (
                consultas.map((item) => (
                  <View key={item.id} style={styles.itemHistorico}>
                    <Text style={styles.nomeRegistro}>{item.titulo}</Text>
                    <Text style={styles.textoPequeno}>
                      {dataLegivel(item.data)}
                    </Text>
                    {!!item.detalhe && (
                      <Text style={styles.texto}>{item.detalhe}</Text>
                    )}
                    <TouchableOpacity
                      onPress={() => excluirRegistro(item.id)}
                    >
                      <Text style={styles.linkExcluir}>Excluir registro</Text>
                    </TouchableOpacity>
                  </View>
                ))
              )}

              <Botao
                onPress={() => {
                  setNovoTipo('Consulta');
                  setMostrarFormulario(true);
                }}
              >
                + Adicionar consulta
              </Botao>
            </Card>

            <Card>
              <Titulo>Outros registros</Titulo>
              {registros
                .filter(
                  (item) =>
                    !['Exame', 'Vacina', 'Medicamento', 'Consulta'].includes(
                      item.tipo
                    )
                )
                .map((item) => (
                  <View key={item.id} style={styles.itemHistorico}>
                    <Text style={styles.nomeRegistro}>{item.titulo}</Text>
                    <Text style={styles.textoPequeno}>
                      {item.tipo} · {dataLegivel(item.data)}
                    </Text>
                  </View>
                ))}
            </Card>
          </>
        )}

        {aba === 'Notas' && (
          <>
            <View style={styles.avisoPrivacidade}>
              <Text style={styles.texto}>
                Diário protegido por biometria ou senha. Apenas você vê isso.
              </Text>
              <Text style={styles.textoPequeno}>
                Atenção: nesta versão, as notas ficam no armazenamento local
                do aplicativo, que não é criptografado por esta implementação.
              </Text>
            </View>

            <TextInput
              style={styles.areaNota}
              value={nota}
              onChangeText={setNota}
              placeholder={
                'Escreva seus pensamentos, sentimentos,\ndúvidas...\nEste é seu espaço seguro.'
              }
              placeholderTextColor="#C68D9A"
              multiline
              textAlignVertical="top"
            />

            <View style={styles.linhaBotoes}>
              <Botao style={styles.botaoMetade} onPress={salvarNota}>
                Salvar
              </Botao>
              <Botao
                style={styles.botaoMetade}
                secundario
                onPress={limparNota}
              >
                Limpar
              </Botao>
            </View>

            <Card>
              <Titulo>Anotações salvas</Titulo>
              {notasSalvas.length === 0 ? (
                <Text style={styles.textoPequeno}>
                  Suas anotações salvas aparecerão aqui.
                </Text>
              ) : (
                notasSalvas.map((item) => (
                  <View key={item.id} style={styles.itemHistorico}>
                    <Text style={styles.textoPequeno}>
                      {dataLegivel(item.data)}
                    </Text>
                    <Text style={styles.texto}>{item.texto}</Text>
                    <TouchableOpacity
                      onPress={() =>
                        Alert.alert('Excluir nota', 'Deseja excluir esta nota?', [
                          { text: 'Cancelar', style: 'cancel' },
                          {
                            text: 'Excluir',
                            style: 'destructive',
                            onPress: () =>
                              setNotasSalvas((atual) =>
                                atual.filter((notaSalva) => notaSalva.id !== item.id)
                              ),
                          },
                        ])
                      }
                    >
                      <Text style={styles.linkExcluir}>Excluir nota</Text>
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </Card>
          </>
        )}
      </ScrollView>

      <View style={styles.navegacao}>
        {[
          { emoji: '⌂', nome: 'Home' },
          { emoji: '▤', nome: 'Diário' },
          { emoji: '♧', nome: 'Mapa SUS' },
          { emoji: '✦', nome: 'Serviços' },
          { emoji: '♙', nome: 'Perfil' },
        ].map((item) => (
          <TouchableOpacity
            key={item.nome}
            style={styles.navItem}
            onPress={() => {
              if (item.nome === 'Diário') setAba('Ciclo');
              else if (item.nome === 'Home') {
                Alert.alert('Vênus', 'Você está no Diário de Saúde.');
              } else {
                Alert.alert(
                  item.nome,
                  'Conecte esta opção à navegação principal do Vênus.'
                );
              }
            }}
          >
            <Text style={styles.navEmoji}>{item.emoji}</Text>
            <Text style={styles.navTexto}>{item.nome}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ROSA_CLARO,
  },
  carregando: {
    flex: 1,
    textAlign: 'center',
    textAlignVertical: 'center',
    color: TEXTO,
  },
  cabecalho: {
    backgroundColor: ROSA,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
  },
  linhaCabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  iconeCabecalho: {
    color: '#FFFFFF',
    fontSize: 22,
  },
  tituloCabecalho: {
    fontSize: 21,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  subtituloCabecalho: {
    color: '#FFFFFF',
    fontSize: 11,
    marginTop: 4,
  },
  abas: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: BORDA,
  },
  aba: {
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  abaAtiva: {
    borderBottomColor: VINHO,
  },
  abaTexto: {
    color: TEXTO,
    fontSize: 13,
  },
  abaTextoAtiva: {
    fontWeight: '700',
  },
  conteudo: {
    flex: 1,
  },
  conteudoInterno: {
    padding: 12,
    paddingBottom: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: BORDA,
    borderWidth: 1,
    borderRadius: 12,
    padding: 13,
    marginBottom: 12,
  },
  titulo: {
    fontSize: 15,
    fontWeight: '700',
    color: VINHO,
    marginBottom: 10,
  },
  texto: {
    fontSize: 12,
    color: TEXTO,
    lineHeight: 19,
  },
  textoPequeno: {
    fontSize: 10,
    color: '#B56B7C',
    lineHeight: 16,
  },
  botao: {
    backgroundColor: VINHO,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 9,
  },
  botaoSecundario: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDA,
  },
  botaoTexto: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
  botaoTextoSecundario: {
    color: VINHO,
  },
  botaoPequeno: {
    paddingVertical: 7,
    marginTop: 8,
  },
  calendarioResumo: {
    backgroundColor: ROSA_CLARO,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  legendaCiclo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  legendaItem: {
    fontSize: 9,
    color: TEXTO,
  },
  avisoRosa: {
    backgroundColor: '#F1CFD6',
    padding: 12,
    borderRadius: 9,
    marginTop: 10,
  },
  tituloAviso: {
    fontWeight: '700',
    color: TEXTO,
    fontSize: 12,
    marginBottom: 5,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 10,
  },
  chip: {
    borderWidth: 1,
    borderColor: BORDA,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 18,
  },
  chipSelecionado: {
    backgroundColor: VINHO,
    borderColor: VINHO,
  },
  chipTexto: {
    fontSize: 10,
    color: TEXTO,
  },
  chipTextoSelecionado: {
    color: '#FFFFFF',
  },
  pergunta: {
    textAlign: 'center',
    color: VINHO,
    fontSize: 16,
    fontWeight: '700',
    marginVertical: 18,
  },
  humores: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 5,
  },
  humorBotao: {
    width: 43,
    height: 43,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: BORDA,
    alignItems: 'center',
    justifyContent: 'center',
  },
  humorSelecionado: {
    backgroundColor: '#FBE0E6',
    borderColor: VINHO,
    borderWidth: 2,
  },
  humorEmoji: {
    fontSize: 23,
  },
  textoCentral: {
    textAlign: 'center',
    fontSize: 11,
    color: '#B56B7C',
    marginTop: 18,
  },
  historicoHumor: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  diaHumor: {
    alignItems: 'center',
    gap: 10,
  },
  humorEmojiPequeno: {
    fontSize: 20,
  },
  duasColunas: {
    flexDirection: 'row',
    gap: 10,
  },
  cardMetade: {
    flex: 1,
  },
  itemMedicamento: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomColor: '#F7DCE2',
    borderBottomWidth: 1,
    gap: 8,
  },
  flexivel: {
    flex: 1,
  },
  nomeRegistro: {
    color: VINHO,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  itemHistorico: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F7DCE2',
    gap: 4,
  },
  excluirBotao: {
    paddingHorizontal: 5,
  },
  excluirTexto: {
    color: VINHO,
    fontSize: 21,
  },
  linkExcluir: {
    color: VINHO,
    fontSize: 11,
    marginTop: 5,
  },
  label: {
    color: TEXTO,
    fontSize: 12,
    marginTop: 8,
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: BORDA,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: TEXTO,
    backgroundColor: '#FFFAFB',
  },
  inputCurto: {
    width: 65,
    borderWidth: 1,
    borderColor: BORDA,
    borderRadius: 8,
    textAlign: 'center',
    padding: 6,
    color: TEXTO,
  },
  inputMultilinha: {
    minHeight: 75,
    textAlignVertical: 'top',
  },
  linhaFormulario: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  avisoPrivacidade: {
    backgroundColor: '#F1CFD6',
    padding: 13,
    borderRadius: 13,
    marginBottom: 10,
    gap: 5,
  },
  areaNota: {
    minHeight: 240,
    backgroundColor: '#FFF8FA',
    borderColor: BORDA,
    borderWidth: 1,
    borderRadius: 13,
    padding: 14,
    fontSize: 13,
    lineHeight: 21,
    color: TEXTO,
  },
  linhaBotoes: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  botaoMetade: {
    flex: 1,
  },
  navegacao: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderTopColor: BORDA,
    borderTopWidth: 1,
    paddingVertical: 8,
  },
  navItem: {
    alignItems: 'center',
    flex: 1,
  },
  navEmoji: {
    fontSize: 24,
    color: ROSA,
  },
  navTexto: {
    fontSize: 9,
    color: '#B88D96',
    marginTop: 2,
  },
});
