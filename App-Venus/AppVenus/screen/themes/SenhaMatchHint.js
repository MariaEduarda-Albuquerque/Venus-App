import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text as ScaledText } from '../../context/ScaledText';
import { Colors } from './theme';

/**
 * Estado da confirmação de senha: 'vazio' | 'coincide' | 'diferente'.
 * Só mostra algo depois que a pessoa começa a digitar a confirmação.
 */
export function estadoConfirmacao(senha, confirmacao) {
  if (!confirmacao) return 'vazio';
  return senha === confirmacao ? 'coincide' : 'diferente';
}

// Cor da borda do campo de confirmação conforme o estado
export function corBordaConfirmacao(estado, padrao) {
  if (estado === 'coincide') return Colors.success;
  if (estado === 'diferente') return Colors.danger;
  return padrao;
}

export default function SenhaMatchHint({ senha, confirmacao, color }) {
  const estado = estadoConfirmacao(senha, confirmacao);
  if (estado === 'vazio') return null;

  const ok = estado === 'coincide';
  const cor = ok ? Colors.success : Colors.danger;

  return (
    <View style={styles.row} accessibilityLiveRegion="polite">
      <Ionicons name={ok ? 'checkmark-circle' : 'close-circle'} size={15} color={cor} />
      <ScaledText style={[styles.text, { color: cor }]}>
        {ok ? 'As senhas coincidem' : 'As senhas não coincidem'}
      </ScaledText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 6, marginLeft: 2 },
  text: { fontSize: 12, fontWeight: '600', marginLeft: 5 },
});
