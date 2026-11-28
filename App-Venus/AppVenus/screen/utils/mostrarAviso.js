import { Alert, Platform } from 'react-native';

// React Native Web não apresenta Alert.alert; o navegador oferece o aviso equivalente.
export function mostrarAviso(titulo, mensagem) {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.alert === 'function') {
    window.alert([titulo, mensagem].filter(Boolean).join('\n\n'));
    return;
  }
  Alert.alert(titulo, mensagem);
}
