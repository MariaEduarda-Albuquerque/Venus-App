import AsyncStorage from '@react-native-async-storage/async-storage';

// Lê um JSON guardado no aparelho; se não existir (ou der erro), devolve `padrao`.
export async function lerJSON(chave, padrao = null) {
  try {
    const bruto = await AsyncStorage.getItem(chave);
    return bruto ? JSON.parse(bruto) : padrao;
  } catch (e) {
    return padrao;
  }
}

// Guarda qualquer valor como JSON no aparelho.
export async function gravarJSON(chave, valor) {
  try {
    await AsyncStorage.setItem(chave, JSON.stringify(valor));
  } catch (e) {
    // sem espaço / sem permissão: ignora para não derrubar a tela
  }
}
