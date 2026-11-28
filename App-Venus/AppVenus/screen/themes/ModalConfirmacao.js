import { Text as ScaledText } from '../../context/ScaledText';
import React, { useCallback, useState } from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Spacing, commonStyles } from "./theme";


const ICONES = {
  sucesso: { nome: "checkmark", cor: Colors.primaryDark, fundo: "#FDE4EA" },
  erro: { nome: "close", cor: Colors.primaryDark, fundo: "#FDE4EA" },
  aviso: { nome: "alert", cor: Colors.primaryDark, fundo: "#FDE4EA" },
  confirmar: { nome: "help", cor: Colors.primaryDark, fundo: "#FDE4EA" },
  perigo: { nome: "warning", cor: Colors.primaryDark, fundo: "#FDE4EA" },
};

export default function ModalConfirmacao({
  visible,
  tipo = "sucesso",
  titulo,
  mensagem,
  textoConfirmar = "OK",
  textoCancelar,
  onConfirmar,
  onCancelar,
}) {
  const icone = ICONES[tipo] || ICONES.sucesso;

  return (
    <Modal
      visible={!!visible}
      transparent
      animationType="fade"
      onRequestClose={textoCancelar ? onCancelar : onConfirmar}
    >
      <View style={styles.overlay}>
        <View style={styles.caixa}>
          <View style={styles.iconeAnel}>
            <View style={[styles.iconeCirculo, { backgroundColor: icone.fundo }]}>
              <Ionicons name={icone.nome} size={34} color={icone.cor} />
            </View>
          </View>

          {!!titulo && <ScaledText style={styles.titulo}>{titulo}</ScaledText>}
          {!!mensagem && <ScaledText style={styles.mensagem}>{mensagem}</ScaledText>}

          <View style={styles.botoes}>
            <TouchableOpacity
              style={tipo === "perigo" ? commonStyles.buttonDanger : commonStyles.button}
              onPress={onConfirmar}
            >
              <ScaledText style={commonStyles.buttonText}>{textoConfirmar}</ScaledText>
            </TouchableOpacity>

            {!!textoCancelar && (
              <TouchableOpacity
                style={commonStyles.buttonSecondary}
                onPress={onCancelar}
              >
                <ScaledText style={commonStyles.buttonSecondaryText}>{textoCancelar}</ScaledText>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}


export function useModalConfirmacao() {
  const [config, setConfig] = useState({ visible: false });

  const mostrarModal = useCallback((opcoes) => {
    setConfig({ ...opcoes, visible: true });
  }, []);

  const fecharModal = useCallback(() => {
    setConfig((atual) => ({ ...atual, visible: false }));
  }, []);

  const modal = (
    <ModalConfirmacao
      {...config}
      onConfirmar={() => {
        const callback = config.onConfirmar;
        fecharModal();
        if (callback) callback();
      }}
      onCancelar={() => {
        const callback = config.onCancelar;
        fecharModal();
        if (callback) callback();
      }}
    />
  );

  return { modal, mostrarModal, fecharModal };
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: Spacing.lg,
  },
  caixa: {
    backgroundColor: Colors.white,
    borderRadius: 28,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
    alignItems: "center",
    shadowColor: "#9E182B",
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  iconeAnel: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: "#FFF4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  iconeCirculo: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  titulo: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.textDark,
    textAlign: "center",
    marginTop: Spacing.md,
  },
  mensagem: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textDark,
    opacity: 0.75,
    textAlign: "center",
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  botoes: {
    alignSelf: "stretch",
    marginTop: Spacing.sm,
  },
});
