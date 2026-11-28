import { Text as ScaledText } from '../../context/ScaledText';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { usePreferences } from '../../context/PreferencesContext';
import { FONT } from './ConfigUI';

// Aviso padrão de "Fale conosco". Use este componente em qualquer tela que precise
// levar a pessoa para a página Fale conosco (rota 'FaleConosco').
const TEXTS = {
  'pt-BR': {
    title: 'Não achou a sua dúvida?',
    text: 'Fale direto com a equipe do Vênus, a gente te ajuda.',
    button: 'Fale conosco',
  },
  es: {
    title: '¿No encontraste tu duda?',
    text: 'Habla directo con el equipo de Vênus, te ayudamos.',
    button: 'Contáctanos',
  },
  en: {
    title: "Didn't find your question?",
    text: 'Talk directly to the Vênus team, we will help you.',
    button: 'Contact us',
  },
};

export default function AvisoFaleConosco({ style }) {
  const navigation = useNavigation();
  const { colors, dark, preferences } = usePreferences();
  const t = TEXTS[preferences.idiomaUsuario || 'pt-BR'] || TEXTS['pt-BR'];
  const corBotao = dark ? '#3A1620' : '#8E1226';

  return (
    <View style={[styles.suporte, { backgroundColor: dark ? colors.card : '#8E1226' }, style]}>
      <Ionicons name="mail-outline" size={20} color="#FFFFFF" />
      <ScaledText style={styles.titulo}>{t.title}</ScaledText>
      <ScaledText style={styles.texto}>{t.text}</ScaledText>
      <TouchableOpacity
        style={styles.botao}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('FaleConosco')}
        accessibilityRole="button"
        accessibilityLabel={t.button}
      >
        <ScaledText style={[styles.botaoTexto, { color: corBotao }]}>{t.button}</ScaledText>
        <Ionicons name="arrow-forward" size={13} color={corBotao} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  suporte: { marginTop: 14, borderRadius: 18, padding: 20, alignItems: 'center' },
  titulo: { color: '#FFFFFF', fontSize: 13, fontFamily: FONT.extrabold, marginTop: 8 },
  texto: { color: 'rgba(255,255,255,0.85)', fontSize: 11, fontFamily: FONT.regular, textAlign: 'center', marginTop: 3 },
  botao: {
    flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFFFFF',
    borderRadius: 16, paddingVertical: 8, paddingHorizontal: 18, marginTop: 14,
  },
  botaoTexto: { fontSize: 12, fontFamily: FONT.bold },
});
