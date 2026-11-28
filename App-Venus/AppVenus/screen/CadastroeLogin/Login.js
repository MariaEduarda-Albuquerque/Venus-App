import { Text as ScaledText, TextInput as ScaledTextInput } from '../../context/ScaledText';
import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
} from "react-native";

import api from "../../api/api";

import { Ionicons } from "@expo/vector-icons";

import { Colors, Spacing, commonStyles, authStyles } from "../themes/theme";
import TelaAuth, { CampoAuth } from "../themes/TelaAuth";
import { useAuth } from "../../context/AuthContext";
import { mostrarAviso } from "../utils/mostrarAviso";


export default function Login({ navigation }) {

  const { signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  const [loading, setLoading] = useState(false);

  const [mostrarSenha, setMostrarSenha] = useState(false);

  const fazerLogin = async () => {
    if (loading) return;
    const emailNormalizado = email.trim().toLowerCase();
    if (!emailNormalizado || !senha) {
      mostrarAviso("Atenção", "Preencha seu e-mail e sua senha.");
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post("/login", {
        emailUsuario: emailNormalizado,
        senhaUsuario: senha,
      });
      await signIn(data.usuario, data.token);
    } catch (error) {
      const dados = error.response?.data;
      const mensagem = dados?.errors
        ? Object.values(dados.errors).flat()[0]
        : dados?.message;
      mostrarAviso("Não foi possível entrar", mensagem || error.message || "Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <TelaAuth>
      <ScaledText style={[authStyles.titulo, authStyles.centro]}>Bem vinda de volta!</ScaledText>
      <ScaledText style={[authStyles.subtitulo, authStyles.centro]}>Comece a cuidar da sua saúde</ScaledText>

      <CampoAuth
        label="Email"
        icon="mail"
        placeholder="exemplo@gmail.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <CampoAuth
        label="Senha"
        icon="lock-closed"
        placeholder="Digite sua senha"
        value={senha}
        onChangeText={setSenha}
        autoCapitalize="none"
        senha
      />

      <TouchableOpacity
        onPress={() => navigation.navigate("EsqueciSenha")}
        style={styles.forgotWrapper}
      >
        <ScaledText style={styles.forgotText}>Esqueceu a senha?</ScaledText>
      </TouchableOpacity>

      <TouchableOpacity
        style={[authStyles.botao, loading && authStyles.botaoDesabilitado]}
        onPress={fazerLogin}
        disabled={loading}
      >
        <ScaledText style={authStyles.botaoTexto}>
          {loading ? "Entrando..." : "Continuar"}
        </ScaledText>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Cadastro")}>
        <ScaledText style={authStyles.rodape}>
          Não tem uma conta?{" "}
          <ScaledText style={authStyles.link}>Registre-se aqui.</ScaledText>
        </ScaledText>
      </TouchableOpacity>
    </TelaAuth>
  );
}

const styles = StyleSheet.create({
  forgotWrapper: {
    alignSelf: "flex-end",
    marginTop: -6,
    marginRight: 6,
    marginBottom: 6,
  },
  forgotText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 11,
    color: Colors.primaryDark,
    textDecorationLine: "underline",
  },
});
