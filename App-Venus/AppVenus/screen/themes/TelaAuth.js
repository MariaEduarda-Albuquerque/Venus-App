import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFonts, BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque';
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from '@expo-google-fonts/nunito';
import { TextInput as ScaledTextInput, Text as ScaledText } from '../../context/ScaledText';
import { AuthColors, authStyles } from './theme';

// A arte da onda tem 412 x 307
const PROPORCAO_ONDA = 307 / 412;

// Fundo creme + onda rosa no topo + conteúdo rolável logo abaixo da curva.
export default function TelaAuth({ children }) {
  const { width } = useWindowDimensions();
  const [fontsLoaded] = useFonts({
    BricolageGrotesque_800ExtraBold,
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });
  const alturaOnda = width * PROPORCAO_ONDA;

  if (!fontsLoaded) return null;

  return (
    <View style={authStyles.screen}>
      <Image
        source={require('../../assets/homeheader.png')}
        style={{ position: 'absolute', top: 0, left: 0, width, height: alturaOnda }}
        resizeMode="stretch"
        pointerEvents="none"
      />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            flexGrow: 1,
            paddingTop: alturaOnda * 0.88,
            paddingHorizontal: 24,
            paddingBottom: 36,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// Campo "pílula" rosa com ícone à esquerda; com `senha` ganha o olho de mostrar/ocultar.
export function CampoAuth({ label, icon, senha, borderColor, ...inputProps }) {
  const [visivel, setVisivel] = useState(false);
  return (
    <View>
      {!!label && <ScaledText style={authStyles.label}>{label}</ScaledText>}
      <View style={[authStyles.campo, borderColor ? { borderColor } : null]}>
        <Ionicons name={icon} size={19} color={AuthColors.icone} style={authStyles.campoIcone} />
        <ScaledTextInput
          style={authStyles.campoInput}
          placeholderTextColor={AuthColors.placeholder}
          selectionColor={AuthColors.titulo}
          {...inputProps}
          secureTextEntry={senha ? !visivel : inputProps.secureTextEntry}
        />
        {senha ? (
          <TouchableOpacity
            onPress={() => setVisivel((v) => !v)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={visivel ? 'Ocultar senha' : 'Mostrar senha'}
          >
            <Ionicons name={visivel ? 'eye' : 'eye-off'} size={19} color={AuthColors.olho} />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}
