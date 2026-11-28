import { mostrarAviso } from '../utils/mostrarAviso';
import { Text as ScaledText, TextInput as ScaledTextInput } from '../../context/ScaledText';
import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Spacing, commonStyles, authStyles } from "../themes/theme";
import TelaAuth, { CampoAuth } from "../themes/TelaAuth";
import { useModalConfirmacao } from "../themes/ModalConfirmacao";
import api from "../../api/api";


export default function EsqueciSenha({ navigation }) {
  const { modal, mostrarModal } = useModalConfirmacao();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [codigo, setCodigo] = useState("");
  const [codigoEnviado, setCodigoEnviado] = useState(false);

  const enviarInstrucoes = async () => {
    if (loading) return;
    if (!email.trim()) return mostrarAviso("Atenção", "Digite o e-mail cadastrado.");
    setLoading(true);
    try {
      await api.post("/redefinir-senha", { emailUsuario: email.trim().toLowerCase() });
      setCodigo("");
      setCodigoEnviado(true);
      mostrarAviso("Confira seu e-mail", "Se o endereço estiver cadastrado, você receberá um código de verificação.");
    } catch (error) {
      mostrarAviso("Erro", error.response?.data?.message || "Não foi possível solicitar o código agora.");
    } finally { setLoading(false); }
  };

  const verificarCodigo = async () => {
    if (loading) return;
    if (!/^\d{6}$/.test(codigo.trim())) return mostrarAviso("Código inválido", "Digite o código de 6 números recebido por e-mail.");
    setLoading(true);
    try {
      await api.post("/redefinir-senha/verificar", { emailUsuario: email.trim().toLowerCase(), codigo: codigo.trim() });
      navigation.navigate("CriarNovaSenha", { email: email.trim().toLowerCase(), codigo: codigo.trim() });
    } catch (error) {
      mostrarAviso("Código inválido", error.response?.data?.message || "O código está incorreto ou expirou.");
    } finally { setLoading(false); }
  };

  return (
    <TelaAuth>
      <ScaledText style={authStyles.titulo}>Redefinir senha</ScaledText>
      <ScaledText style={authStyles.subtitulo}>
        Insira o endereço de e-mail da sua conta para receber um código de redefinição
      </ScaledText>

      <CampoAuth
        label="E-mail"
        icon="mail"
        placeholder="exemplo@gmail.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        editable={!codigoEnviado}
      />

      {codigoEnviado && (
        <CampoAuth
          label="Código de verificação"
          icon="key"
          placeholder="Código de 6 dígitos"
          value={codigo}
          onChangeText={(v) => setCodigo(v.replace(/\D/g, "").slice(0, 6))}
          keyboardType="number-pad"
          maxLength={6}
        />
      )}

      <TouchableOpacity
        style={[authStyles.botao, loading && authStyles.botaoDesabilitado]}
        onPress={codigoEnviado ? verificarCodigo : enviarInstrucoes}
        disabled={loading}
      >
        <ScaledText style={authStyles.botaoTexto}>
          {loading ? "Aguarde..." : "Continuar"}
        </ScaledText>
      </TouchableOpacity>

      {codigoEnviado && (
        <TouchableOpacity disabled={loading} onPress={() => { setCodigo(""); setCodigoEnviado(false); }}>
          <ScaledText style={authStyles.rodape}>
            <ScaledText style={authStyles.link}>Solicitar outro código ou alterar e-mail</ScaledText>
          </ScaledText>
        </TouchableOpacity>
      )}

      <TouchableOpacity onPress={() => navigation.navigate("Login")}>
        <ScaledText style={authStyles.rodape}>
          <ScaledText style={authStyles.link}>Voltar para o login</ScaledText>
        </ScaledText>
      </TouchableOpacity>
      {modal}
    </TelaAuth>
  );
}
