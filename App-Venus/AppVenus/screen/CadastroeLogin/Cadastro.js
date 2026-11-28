import { Text as ScaledText } from '../../context/ScaledText';
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Easing,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

import api from "../../api/api";
import { Ionicons } from "@expo/vector-icons";
import {
  useFonts,
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
} from "@expo-google-fonts/bricolage-grotesque";
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from "@expo-google-fonts/nunito";
import { Colors, AuthColors, authStyles } from "../themes/theme";
import { CampoAuth } from "../themes/TelaAuth";
import { useAuth } from "../../context/AuthContext";
import SeletorFoto from "../themes/SeletorFoto";
import { useModalConfirmacao } from "../themes/ModalConfirmacao";
import SenhaMatchHint, { estadoConfirmacao, corBordaConfirmacao } from "../themes/SenhaMatchHint";
import { formatarCpf, validarCpf, apenasDigitos } from "../utils/cpf";
import { enviarFotoPerfil, urlFoto } from "../utils/fotoPerfil";

const WHITE = "#FFFFFF";

// Ajuste fino: quanto o conteúdo desce sobre o "U" do fundo.
// Valor positivo = mais baixo (mostra mais o "U"); negativo = sobe sobre o cabeçalho.
const DESLOCAMENTO_CARD = 18;

// Entrada suave dos blocos (fade + subida), um depois do outro
function Entrada({ delay = 0, children, style }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 420,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [anim, delay]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

// Título de cada bloco do formulário: ícone num quadradinho rosa + título + subtítulo
function CabecalhoSecao({ icone, titulo, sub }) {
  return (
    <View style={styles.secaoTopo}>
      <View style={styles.secaoIcone}>
        <Ionicons name={icone} size={20} color={AuthColors.titulo} />
      </View>
      <View style={{ flex: 1 }}>
        <ScaledText style={styles.secaoTitulo} accessibilityRole="header">{titulo}</ScaledText>
        <ScaledText style={styles.secaoSub}>{sub}</ScaledText>
      </View>
    </View>
  );
}

export default function Cadastro({ navigation }) {

  const { signIn } = useAuth();
  const { modal, mostrarModal } = useModalConfirmacao();

  const [fontsLoaded] = useFonts({
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });

  const [fotoUri, setFotoUri] = useState(null);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [cpf, setCpf] = useState("");
  const [senha, setSenha] = useState("");
  const [dataNascimento, setDataNascimento] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState("");

  const [loading, setLoading] = useState(false);
  const handleDataChange = (text) => {
    const apenasNumeros = text.replace(/\D/g, '');
    let dataFormatada = apenasNumeros;
    if (apenasNumeros.length > 2 && apenasNumeros.length <= 4) {
      dataFormatada = `${apenasNumeros.slice(0, 2)}/${apenasNumeros.slice(2)}`;
    } else if (apenasNumeros.length > 4) {
      dataFormatada = `${apenasNumeros.slice(0, 2)}/${apenasNumeros.slice(2, 4)}/${apenasNumeros.slice(4, 8)}`;
    }

    setDataNascimento(dataFormatada);
  };

  const [aceitouTermos, setAceitouTermos] = useState(false);
  const [erroTermos, setErroTermos] = useState(false);
  const estadoSenha = estadoConfirmacao(senha, confirmarSenha);

  const cadastrar = async () => {
    if (loading) return;

    // O aviso dos termos aparece junto, mesmo que falte outra coisa
    if (!aceitouTermos) setErroTermos(true);

    if (!nome.trim() || !email.trim() || !cpf.trim() || !senha || !confirmarSenha || !dataNascimento) {
      mostrarModal({
        tipo: "aviso",
        titulo: "Falta pouquinho!",
        mensagem: "Preencha todos os campos para criar sua conta.",
      });
      return;
    }

    if (!validarCpf(cpf)) {
      mostrarModal({
        tipo: "aviso",
        titulo: "CPF inválido",
        mensagem: "Confira o CPF digitado e tente novamente.",
      });
      return;
    }

    if (senha.length < 8) {
      mostrarModal({
        tipo: "aviso",
        titulo: "Senha muito curta",
        mensagem: "A senha precisa ter pelo menos 8 caracteres.",
      });
      return;
    }

    if (senha !== confirmarSenha) {
      mostrarModal({
        tipo: "aviso",
        titulo: "As senhas não coincidem",
        mensagem: "Digite a mesma senha nos dois campos.",
      });
      return;
    }

    if (!aceitouTermos) {
      return;
    }

    setLoading(true);

    try {

      const partesData = dataNascimento.split('/');
      if (partesData.length !== 3 || partesData[2].length !== 4) {
        mostrarModal({
          tipo: "aviso",
          titulo: "Data inválida",
          mensagem: "Digite a data no formato DD/MM/AAAA.",
        });
        return;
      }
      const dataISO = `${partesData[2]}-${partesData[1].padStart(2, '0')}-${partesData[0].padStart(2, '0')}`;

      const response = await api.post(`/cadastro`, {
        nomeUsuario: nome.trim(),
        emailUsuario: email.trim().toLowerCase(),
        senhaUsuario: senha,
        senhaUsuario_confirmation: confirmarSenha,
        termosAceitos: aceitouTermos,
        cpfUsuario: apenasDigitos(cpf),
        dataNascimentoUsuario: dataISO,
      });

      const { usuario, token } = response.data;
      let conta = usuario;
      let mensagem = "Sua conta foi criada. Seja bem-vinda ao Vênus!";
      if (fotoUri) {
        try {
          const foto = await enviarFotoPerfil(usuario.codUsuario, fotoUri, token);
          conta = { ...usuario, fotoPerfilUsuario: foto, fotoPerfilUrl: urlFoto(foto) };
        } catch {
          mensagem = "Sua conta foi criada. A foto pode ser adicionada em Editar perfil.";
        }
      }

      setSenha("");
      setConfirmarSenha("");
      mostrarModal({
        tipo: "sucesso",
        titulo: "Cadastro realizado!",
        mensagem,
        textoConfirmar: "Continuar",
        onConfirmar: async () => {
          try {
            await signIn(conta, token);
          } catch {
            mostrarModal({
              tipo: "aviso",
              titulo: "Conta criada",
              mensagem: "Entre com o e-mail e a senha que você acabou de cadastrar.",
              onConfirmar: () => navigation.replace("Login"),
            });
          }
        },
      });

    } catch (error) {

      if (error.response?.data?.errors) {

        const erros = error.response.data.errors;

        const primeiraMensagem =
          erros.cpfUsuario?.[0] ||
          erros.emailUsuario?.[0] ||
          Object.values(erros)[0][0];

        mostrarModal({
          tipo: "erro",
          titulo: "Não foi possível cadastrar",
          mensagem: primeiraMensagem,
        });

      } else {

        mostrarModal({
          tipo: "erro",
          titulo: "Ops, algo deu errado",
          mensagem:
            error.response?.data?.message ||
            "Não foi possível realizar o cadastro. Tente novamente.",
        });

      }

    } finally {

      setLoading(false);

    }
  };

  if (!fontsLoaded) return null;

  const voltar = () => {
    if (navigation.canGoBack()) navigation.goBack();
    else navigation.navigate("Login");
  };

  return (
    <View style={authStyles.screen}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          {/* CABEÇALHO */}
          <ImageBackground
            source={require("../../assets/homeheader.png")}
            style={styles.header}
            resizeMode="stretch"
          >
            <TouchableOpacity
              style={styles.voltar}
              activeOpacity={0.8}
              onPress={voltar}
              accessibilityRole="button"
              accessibilityLabel="Voltar"
            >
              <Ionicons name="chevron-back" size={22} color={WHITE} />
            </TouchableOpacity>

            <ScaledText style={styles.headerTitulo} accessibilityRole="header">Inicie sua jornada!</ScaledText>
            <ScaledText style={styles.headerSub}>O próximo passo para sua saúde</ScaledText>
          </ImageBackground>

          <View style={styles.conteudo}>

            {/* FOTO + SOBRE VOCÊ */}
            <Entrada delay={0} style={styles.card}>
              <SeletorFoto uri={fotoUri} onChange={setFotoUri} desabilitado={loading} tamanho={92} />

              <CampoAuth
                label="Nome"
                icon="person-outline"
                placeholder="Maria Eduarda"
                value={nome}
                onChangeText={setNome}
                autoCapitalize="words"
              />
              <CampoAuth
                label="Data de nascimento"
                icon="calendar-outline"
                placeholder="DD/MM/AAAA"
                value={dataNascimento}
                onChangeText={handleDataChange}
                keyboardType="numeric"
                maxLength={10}
              />
              <CampoAuth
                label="CPF"
                icon="card-outline"
                placeholder="000.000.000-00"
                value={cpf}
                onChangeText={(texto) => setCpf(formatarCpf(texto))}
                keyboardType="numeric"
                maxLength={14}
              />
            </Entrada>

            {/* SEU ACESSO */}
            <Entrada delay={120} style={styles.card}>
              <CabecalhoSecao icone="key-outline" titulo="Seu acesso" sub="Com esses dados você entra no app." />

              <CampoAuth
                label="E-mail"
                icon="mail-outline"
                placeholder="usuario@gmail.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <CampoAuth
                label="Senha"
                icon="lock-closed-outline"
                senha
                placeholder="Digite sua senha"
                value={senha}
                onChangeText={setSenha}
              />
              <ScaledText style={styles.dicaSenha}>Use pelo menos 8 caracteres.</ScaledText>

              <CampoAuth
                label="Confirmar senha"
                icon="lock-closed-outline"
                senha
                placeholder="Confirme sua senha"
                value={confirmarSenha}
                onChangeText={setConfirmarSenha}
                borderColor={corBordaConfirmacao(estadoSenha, "transparent")}
              />
              <SenhaMatchHint senha={senha} confirmacao={confirmarSenha} />
            </Entrada>

            {/* TERMOS */}
            <TouchableOpacity
              style={[styles.termos, erroTermos && !aceitouTermos && styles.termosErro]}
              onPress={() => {
                setAceitouTermos(!aceitouTermos);
                setErroTermos(false);
              }}
              activeOpacity={0.8}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: aceitouTermos }}
            >
              <View style={[styles.checkbox, aceitouTermos && styles.checkboxMarcado, erroTermos && !aceitouTermos && styles.checkboxErro]}>
                {aceitouTermos && <Ionicons name="checkmark" size={15} color={WHITE} />}
              </View>
              <ScaledText style={styles.termosTexto}>
                Li e aceito os{" "}
                <ScaledText
                  style={authStyles.link}
                  onPress={() => Alert.alert("Termos de Uso", "Aqui deve abrir a tela/link com os Termos de Uso.")}
                >
                  Termos de Uso
                </ScaledText>{" "}
                e a{" "}
                <ScaledText
                  style={authStyles.link}
                  onPress={(event) => {
                    event.stopPropagation();
                    navigation.navigate("PoliticaPrivacidade");
                  }}
                >
                  Política de Privacidade
                </ScaledText>
                , incluindo como meus dados de saúde são protegidos.
              </ScaledText>
            </TouchableOpacity>

            {erroTermos && !aceitouTermos && (
              <View style={styles.avisoTermos} accessibilityLiveRegion="polite">
                <Ionicons name="alert-circle" size={16} color={Colors.danger} />
                <ScaledText style={styles.avisoTermosTexto}>
                  Clique em “Li e aceito” para continuar.
                </ScaledText>
              </View>
            )}

            <View style={styles.privacidade}>
              <Ionicons name="shield-checkmark" size={15} color={AuthColors.botao} />
              <ScaledText style={styles.privacidadeTexto}>Seus dados de saúde ficam protegidos.</ScaledText>
            </View>

            {/* BOTÃO */}
            <TouchableOpacity
              style={[styles.botao, loading && authStyles.botaoDesabilitado]}
              onPress={cadastrar}
              disabled={loading}
              activeOpacity={0.85}
              accessibilityRole="button"
            >
              <ScaledText style={styles.botaoTexto}>
                {loading ? "Criando sua conta..." : "Criar minha conta"}
              </ScaledText>
              {!loading && <Ionicons name="arrow-forward" size={20} color={WHITE} />}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate("Login")} accessibilityRole="button">
              <ScaledText style={authStyles.rodape}>
                Já tem uma conta? <ScaledText style={authStyles.link}>Entrar</ScaledText>
              </ScaledText>
            </TouchableOpacity>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      {modal}
    </View>
  );
}

const sombra = {
  shadowColor: "#A81D37",
  shadowOpacity: 0.12,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 6 },
  elevation: 4,
};

const styles = StyleSheet.create({
  /* cabeçalho */
  header: { width: "100%", minHeight: 190, paddingHorizontal: 24, paddingTop: 46, paddingBottom: 52 },
  voltar: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.28)",
    alignItems: "center", justifyContent: "center", marginBottom: 14,
  },
  headerTitulo: { fontFamily: "BricolageGrotesque_800ExtraBold", fontSize: 30, lineHeight: 35, color: WHITE, letterSpacing: -0.4 },
  headerSub: { fontFamily: "Nunito_600SemiBold", fontSize: 14, color: "rgba(255,255,255,0.92)", marginTop: 4 },

  /* conteúdo */
  conteudo: { paddingHorizontal: 18, marginTop: DESLOCAMENTO_CARD },
  card: { paddingHorizontal: 4, marginBottom: 14 },

  secaoTopo: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 8, marginBottom: 18 },
  secaoIcone: { width: 44, height: 44, borderRadius: 16, backgroundColor: AuthColors.campo, alignItems: "center", justifyContent: "center" },
  secaoTitulo: { fontFamily: "BricolageGrotesque_700Bold", fontSize: 20, lineHeight: 24, color: AuthColors.titulo },
  secaoSub: { fontFamily: "Nunito_400Regular", fontSize: 12.5, lineHeight: 17, color: AuthColors.texto },

  dicaSenha: { fontFamily: "Nunito_400Regular", fontSize: 12, color: AuthColors.olho, marginTop: -8, marginBottom: 14, marginLeft: 10 },

  /* termos */
  termos: { flexDirection: "row", alignItems: "flex-start", backgroundColor: "transparent", borderRadius: 18, paddingVertical: 8, paddingHorizontal: 4, borderWidth: 1.5, borderColor: "transparent" },
  termosErro: { borderColor: Colors.danger, backgroundColor: "#FFF0F2", paddingHorizontal: 12 },
  checkbox: { width: 22, height: 22, borderRadius: 7, borderWidth: 2, borderColor: AuthColors.titulo, backgroundColor: WHITE, marginRight: 10, marginTop: 1, alignItems: "center", justifyContent: "center" },
  checkboxMarcado: { backgroundColor: AuthColors.botao, borderColor: AuthColors.botao },
  checkboxErro: { borderColor: Colors.danger },
  termosTexto: { flex: 1, fontFamily: "Nunito_400Regular", fontSize: 12.5, lineHeight: 18, color: AuthColors.texto },
  avisoTermos: { flexDirection: "row", alignItems: "center", marginTop: 8, marginLeft: 6 },
  avisoTermosTexto: { marginLeft: 6, fontFamily: "Nunito_700Bold", fontSize: 12.5, color: Colors.danger },

  privacidade: { flexDirection: "row", alignItems: "center", alignSelf: "center", gap: 6, marginTop: 14 },
  privacidadeTexto: { fontFamily: "Nunito_700Bold", fontSize: 12, color: AuthColors.texto },

  /* botão */
  botao: {
    height: 58, borderRadius: 29, backgroundColor: AuthColors.botao, marginTop: 18, marginBottom: 6,
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, ...sombra,
  },
  botaoTexto: { fontFamily: "Nunito_800ExtraBold", fontSize: 16, color: WHITE, letterSpacing: 0.2 },
});