import { Image, Platform, StatusBar, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text as ScaledText } from '../../context/ScaledText';
import { usePreferences } from '../../context/PreferencesContext';
import { FONT } from '../componentes/VenusUI';

const ALTURA_CONTEUDO = 112; // altura do bloco de texto abaixo da barra de status
const CURVA = 34; // quanto a curva branca sobe sobre o rosa

// Cabeçalho da Comunidade: rosa com montanhas e curva na base, parecido com o da Home.
// Mesmas props do HeroPagina (titulo, rotulo, direita, children).
export default function CabecalhoComunidade({ titulo, rotulo, direita, children }) {
  const { colors, dark } = usePreferences();
  const { width } = useWindowDimensions();
  const topo = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 14 : 58;
  const altura = topo + ALTURA_CONTEUDO;
  const diametro = width * 3; // círculo enorme: só o topo aparece, formando a curva suave

  return (
    <View>
      <View style={[styles.hero, { height: altura }]}>
        <Image source={dark ? require('../../assets/comunidadeheader-escuro.png') : require('../../assets/comunidadeheader.png')} style={StyleSheet.absoluteFill} resizeMode="cover" />

        <View style={[styles.conteudo, { paddingTop: topo }]}>
          <View style={{ flex: 1 }}>
            {rotulo ? <ScaledText style={styles.rotulo}>{rotulo}</ScaledText> : null}
            <ScaledText style={styles.titulo}>{titulo}</ScaledText>
          </View>
          {direita}
        </View>

        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            width: diametro,
            height: diametro,
            borderRadius: diametro / 2,
            left: -(diametro - width) / 2,
            top: altura - CURVA,
            backgroundColor: colors.background,
          }}
        />
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { overflow: 'hidden' },
  conteudo: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 20 },
  rotulo: { color: 'rgba(255,255,255,0.9)', fontSize: 13, fontFamily: FONT.bold },
  titulo: { color: '#FFFFFF', fontSize: 30, lineHeight: 36, fontFamily: FONT.titleExtra, marginTop: 2 },
});
