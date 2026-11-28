import React, { useEffect, useRef } from "react";
import { View, Image, StyleSheet, Animated, Dimensions, Easing } from "react-native";
import Svg, { Path } from "react-native-svg";

/*
  Animação da logo Vênus
  1) a cruz surge: a haste desce e o travessão abre a partir do centro
  2) o círculo se desenha em volta (dois arcos saindo da base e se encontrando no topo)
  3) o planeta "enche" o círculo
  4) o nome "Vênus" e o slogan surgem
  5) segura um instante e navega

  Tudo é desenhado nas medidas reais do venus.png (599 x 815), então o traço
  casa com a logo final. O planeta e o texto são recortes do próprio PNG.
*/

const { width: LARGURA_TELA } = Dimensions.get("window");

// ---- Medidas da logo original (em pixels do PNG) ----
const IMG_W = 599;
const IMG_H = 815;
const COR_TRACO = "#9D182B";

const ANEL_CX = 298;          // centro do círculo
const ANEL_CY = 231.5;
const ANEL_RAIO = 218;        // raio da linha central do anel
const ANEL_LARGURA = 23;
const PLANETA_RAIO = 210;     // recorte do planeta (um pouco sobre o anel)

const CRUZ_X = 304;           // haste vertical
const CRUZ_LARGURA = 19;
const HASTE_Y0 = ANEL_CY + ANEL_RAIO; // sai da base do anel
const HASTE_Y1 = 661;
const TRAV_Y = 537;           // travessão
const TRAV_X0 = 217;
const TRAV_X1 = 394;

const TEXTO_Y = 663;          // a partir daqui o PNG é só texto
// ------------------------------------------------------

// ---- Tempos (ms) ----
const T_HASTE = 480;
const T_TRAVESSAO = 340;
const T_CIRCULO = 850;
const T_PLANETA = 650;
const T_TEXTO = 500;
const T_PAUSA = 900;          // tempo parado antes de navegar
// ----------------------

const STAGE_W = Math.min(LARGURA_TELA * 0.56, 260);
const K = STAGE_W / IMG_W;
const STAGE_H = IMG_H * K;

const AnimatedPath = Animated.createAnimatedComponent(Path);

const COMP_HASTE = HASTE_Y1 - HASTE_Y0;
const COMP_TRAV_ESQ = CRUZ_X - TRAV_X0;
const COMP_TRAV_DIR = TRAV_X1 - CRUZ_X;
const COMP_SEMI = Math.PI * ANEL_RAIO;

const Y_TOPO = ANEL_CY - ANEL_RAIO;
const PATH_HASTE = `M${CRUZ_X},${HASTE_Y0} L${CRUZ_X},${HASTE_Y1}`;
const PATH_TRAV_ESQ = `M${CRUZ_X},${TRAV_Y} L${TRAV_X0},${TRAV_Y}`;
const PATH_TRAV_DIR = `M${CRUZ_X},${TRAV_Y} L${TRAV_X1},${TRAV_Y}`;
const PATH_SEMI_ESQ = `M${ANEL_CX},${HASTE_Y0} A${ANEL_RAIO},${ANEL_RAIO} 0 0 1 ${ANEL_CX},${Y_TOPO}`;
const PATH_SEMI_DIR = `M${ANEL_CX},${HASTE_Y0} A${ANEL_RAIO},${ANEL_RAIO} 0 0 0 ${ANEL_CX},${Y_TOPO}`;

function Traco({ d, comprimento, largura, progresso }) {
  const offset = progresso.interpolate({
    inputRange: [0, 1],
    outputRange: [comprimento, 0],
  });
  return (
    <AnimatedPath
      d={d}
      stroke={COR_TRACO}
      strokeWidth={largura}
      strokeLinecap="butt"
      strokeDasharray={[comprimento, comprimento]}
      strokeDashoffset={offset}
      fill="none"
    />
  );
}

const LOGO = require("../../assets/venus.png");

export default function SplashScreen({ navigation, route, onComplete }) {
  const haste = useRef(new Animated.Value(0)).current;
  const travessao = useRef(new Animated.Value(0)).current;
  const circulo = useRef(new Animated.Value(0)).current;
  const planeta = useRef(new Animated.Value(0)).current;
  const planetaFade = useRef(new Animated.Value(0)).current;
  const texto = useRef(new Animated.Value(0)).current;
  const pulso = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let cancelado = false;
    let timeout;

    const animacao = Animated.sequence([
      Animated.timing(haste, {
        toValue: 1,
        duration: T_HASTE,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(travessao, {
        toValue: 1,
        duration: T_TRAVESSAO,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(circulo, {
        toValue: 1,
        duration: T_CIRCULO,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.parallel([
        // planeta enche o círculo
        Animated.spring(planeta, {
          toValue: 1,
          friction: 7,
          tension: 60,
          useNativeDriver: true,
        }),
        Animated.timing(planetaFade, {
          toValue: 1,
          duration: T_PLANETA * 0.6,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        // pulso suave saindo do anel
        Animated.timing(pulso, {
          toValue: 1,
          duration: 900,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        // texto entra um pouco depois
        Animated.sequence([
          Animated.delay(250),
          Animated.timing(texto, {
            toValue: 1,
            duration: T_TEXTO,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]);

    animacao.start(() => {
      if (cancelado) return;
      timeout = setTimeout(() => {
        const destino = route?.params?.nextRoute || "Slide1";
        onComplete?.();
        navigation.replace(destino);
      }, T_PAUSA);
    });

    return () => {
      cancelado = true;
      animacao.stop();
      clearTimeout(timeout);
    };
  }, []);

  const escalaPlaneta = planeta.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] });
  const subidaTexto = texto.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });
  const escalaPulso = pulso.interpolate({ inputRange: [0, 1], outputRange: [1, 1.45] });
  const opacidadePulso = pulso.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.45, 0] });

  const diametroPlaneta = PLANETA_RAIO * 2 * K;
  const diametroPulso = (ANEL_RAIO + ANEL_LARGURA / 2) * 2 * K;

  return (
    <View style={styles.container}>
      <View style={{ width: STAGE_W, height: STAGE_H }}>

        {/* pulso suave quando o planeta fecha */}
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: (ANEL_CX - ANEL_RAIO - ANEL_LARGURA / 2) * K,
            top: (ANEL_CY - ANEL_RAIO - ANEL_LARGURA / 2) * K,
            width: diametroPulso,
            height: diametroPulso,
            borderRadius: diametroPulso / 2,
            borderWidth: 3,
            borderColor: "rgba(255,255,255,0.9)",
            opacity: opacidadePulso,
            transform: [{ scale: escalaPulso }],
          }}
        />

        {/* cruz + anel desenhados */}
        <Svg
          width={STAGE_W}
          height={STAGE_H}
          viewBox={`0 0 ${IMG_W} ${IMG_H}`}
          style={StyleSheet.absoluteFill}
        >
          <Traco d={PATH_HASTE} comprimento={COMP_HASTE} largura={CRUZ_LARGURA} progresso={haste} />
          <Traco d={PATH_TRAV_ESQ} comprimento={COMP_TRAV_ESQ} largura={CRUZ_LARGURA} progresso={travessao} />
          <Traco d={PATH_TRAV_DIR} comprimento={COMP_TRAV_DIR} largura={CRUZ_LARGURA} progresso={travessao} />
          <Traco d={PATH_SEMI_ESQ} comprimento={COMP_SEMI} largura={ANEL_LARGURA} progresso={circulo} />
          <Traco d={PATH_SEMI_DIR} comprimento={COMP_SEMI} largura={ANEL_LARGURA} progresso={circulo} />
        </Svg>

        {/* planeta (recorte circular do PNG) */}
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: (ANEL_CX - PLANETA_RAIO) * K,
            top: (ANEL_CY - PLANETA_RAIO) * K,
            width: diametroPlaneta,
            height: diametroPlaneta,
            borderRadius: diametroPlaneta / 2,
            overflow: "hidden",
            opacity: planetaFade,
            transform: [{ scale: escalaPlaneta }],
          }}
        >
          <Image
            source={LOGO}
            resizeMode="stretch"
            style={{
              position: "absolute",
              width: STAGE_W,
              height: STAGE_H,
              left: -(ANEL_CX - PLANETA_RAIO) * K,
              top: -(ANEL_CY - PLANETA_RAIO) * K,
            }}
          />
        </Animated.View>

        {/* "Vênus" + slogan (recorte do PNG) */}
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: 0,
            top: TEXTO_Y * K,
            width: STAGE_W,
            height: STAGE_H - TEXTO_Y * K,
            overflow: "hidden",
            opacity: texto,
            transform: [{ translateY: subidaTexto }],
          }}
        >
          <Image
            source={LOGO}
            resizeMode="stretch"
            style={{
              position: "absolute",
              width: STAGE_W,
              height: STAGE_H,
              left: 0,
              top: -TEXTO_Y * K,
            }}
          />
        </Animated.View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2AFBC",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
});
