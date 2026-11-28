import { mostrarAviso } from '../utils/mostrarAviso';
import { Text as ScaledText, TextInput as ScaledTextInput } from '../../context/ScaledText';
import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import api from "../../api/api";
import { useAuth } from "../../context/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Spacing, commonStyles, authStyles } from "../themes/theme";
import TelaAuth, { CampoAuth } from "../themes/TelaAuth";
import { useModalConfirmacao } from "../themes/ModalConfirmacao";
import SenhaMatchHint, { estadoConfirmacao, corBordaConfirmacao } from "../themes/SenhaMatchHint";


export default function CriarNovaSenha({ route, navigation }) {

  const { modal, mostrarModal } = useModalConfirmacao();
  const { signOut, user, isGuest } = useAuth();

  const email = route?.params?.email;
  const codigo = route?.params?.codigo;

  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const calcularForca = (valor) => {
    let pontos = 0;
    if (valor.length >= 8) pontos++;
    if (/[a-z]/.test(valor)) pontos++;
    if (/[A-Z]/.test(valor)) pontos++;
    if (/[0-9]/.test(valor)) pontos++;
    if (/[^A-Za-z0-9]/.test(valor)) pontos++;
    return pontos;
  };

  const pontosForca = calcularForca(senha);
  const estadoSenha = estadoConfirmacao(senha, confirmarSenha);

  let labelForca = "Fraca";
  let corForca = Colors.danger;
  if (pontosForca >= 4) {
    labelForca = "Forte";
    corForca = Colors.success;
  } else if (pontosForca >= 2) {
    labelForca = "Média";
    corForca = "#D68C1D";
  }

  const salvarNovaSenha = async () => {
    if (salvando) return;
    if (!email || !/^\d{6}$/.test(codigo || "")) {
      mostrarAviso("Código necessário", "Solicite um novo código para redefinir sua senha.");
      navigation.navigate("EsqueciSenha");
      return;
    }

    if (!senha || !confirmarSenha) {
      mostrarAviso("Atenção", "Preencha os dois campos de senha.");
      return;
    }

    if (senha.length < 8) {
      mostrarAviso("Atenção", "A senha deve ter no mínimo 8 caracteres.");
      return;
    }

    if (senha !== confirmarSenha) {
      mostrarAviso("Erro", "As senhas não coincidem.");
      return;
    }

    setSalvando(true);

    try {

      await api.post(`/redefinir-senha/confirmar`, {
        emailUsuario: email,
        codigo: codigo,
        novaSenha: senha,
        novaSenha_confirmation: confirmarSenha,
      });

      // A redefinição revoga todos os tokens no servidor.
      const mudouIdentidade = !!(user || isGuest);
      await signOut({ revoke: false, nextRoute: 'Login' });
      mostrarAviso("Senha alterada", "Entre novamente com a nova senha.");
      if (!mudouIdentidade) navigation.reset({ index: 0, routes: [{ name: "Login" }] });


    } catch (error) {

      mostrarAviso(
        "Erro",
        error.response?.data?.errors?.codigo?.[0] ||
        error.response?.data?.errors?.novaSenha?.[0] ||
        error.response?.data?.message ||
        "Não foi possível alterar a senha. Confira o código e tente novamente."
      );

    } finally {
      setSalvando(false);
    }
  };

  return (
    <TelaAuth>
      <ScaledText style={authStyles.titulo}>Criar nova senha</ScaledText>
      <ScaledText style={authStyles.subtitulo}>Vamos criar uma senha nova e mais segura</ScaledText>

      <CampoAuth
        label="Nova senha"
        icon="lock-closed"
        placeholder="Digite a nova senha"
        value={senha}
        onChangeText={setSenha}
        autoCapitalize="none"
        senha
      />

      <CampoAuth
        label="Confirmar senha"
        icon="lock-closed"
        placeholder="Digite a senha novamente"
        value={confirmarSenha}
        onChangeText={setConfirmarSenha}
        autoCapitalize="none"
        borderColor={estadoSenha === "vazio" ? undefined : corBordaConfirmacao(estadoSenha, "transparent")}
        senha
      />
      <SenhaMatchHint senha={senha} confirmacao={confirmarSenha} />

      <ScaledText style={styles.dica}>
        Use pelo menos 8 caracteres. Combinar letras, números e símbolos ajuda a fortalecer a senha.
      </ScaledText>

      <View style={styles.barraRow}>
        <View style={styles.barraContainer}>
          {[0, 1, 2, 3].map((i) => (
            <View
              key={i}
              style={[
                styles.barraSegmento,
                { backgroundColor: i < pontosForca ? corForca : "#F3D3DA" },
              ]}
            />
          ))}
        </View>
        {senha.length > 0 && (
          <ScaledText style={[styles.labelForca, { color: corForca }]}>{labelForca}</ScaledText>
        )}
      </View>

      <TouchableOpacity
        style={[authStyles.botao, { marginTop: 22 }, salvando && authStyles.botaoDesabilitado]}
        onPress={salvarNovaSenha}
        disabled={salvando}
      >
        <ScaledText style={authStyles.botaoTexto}>
          {salvando ? "Salvando..." : "Criar senha"}
        </ScaledText>
      </TouchableOpacity>
      {modal}
    </TelaAuth>
  );
}

const styles = StyleSheet.create({
  dica: {
    fontSize: 12,
    color: Colors.textDark,
    opacity: 0.7,
    marginTop: 4,
    marginLeft: 10,
  },
  barraRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.sm,
  },
  barraContainer: {
    flexDirection: "row",
    flex: 1,
  },
  barraSegmento: {
    height: 6,
    flex: 1,
    borderRadius: 3,
    marginRight: 4,
  },
  labelForca: {
    marginLeft: 8,
    fontSize: 12,
    fontWeight: "bold",
  },
});
