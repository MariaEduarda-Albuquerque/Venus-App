import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text as ScaledText } from '../../context/ScaledText';
import { Colors } from './theme';

/**
 * Resultado da conferência da senha atual:
 * 'vazio' | 'verificando' | 'correta' | 'incorreta' | 'erro' (sem conexão).
 */
export function corBordaSenhaAtual(estado, padrao) {
  if (estado === 'correta') return Colors.success;
  if (estado === 'incorreta') return Colors.danger;
  return padrao;
}

export default function SenhaAtualHint({ estado, textos, color }) {
  if (!estado || estado === 'vazio') return null;

  if (estado === 'verificando') {
    return (
      <View style={styles.row} accessibilityLiveRegion="polite">
        <ActivityIndicator size="small" color={color || Colors.primaryDark} />
        <ScaledText style={[styles.text, { color: color || Colors.primaryDark }]}>{textos.verificando}</ScaledText>
      </View>
    );
  }

  const ok = estado === 'correta';
  const cor = ok ? Colors.success : Colors.danger;
  const mensagem = ok ? textos.correta : estado === 'erro' ? textos.erro : textos.incorreta;

  return (
    <View style={styles.row} accessibilityLiveRegion="polite">
      <Ionicons name={ok ? 'checkmark-circle' : 'close-circle'} size={15} color={cor} />
      <ScaledText style={[styles.text, { color: cor }]}>{mensagem}</ScaledText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginTop: -4, marginBottom: 10, marginLeft: 2 },
  text: { fontSize: 12, fontWeight: '600', marginLeft: 5 },
});
