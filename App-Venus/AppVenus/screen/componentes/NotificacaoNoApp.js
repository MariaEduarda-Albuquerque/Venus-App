import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Platform, StatusBar, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { Text } from '../../context/ScaledText';
import { assinarNotificacoesNoApp, mostrarNotificacaoNoApp } from '../../services/notificacaoNoApp';
import { tocarAlarme } from '../../services/alarme';

const DURACAO_MS = 7000;
const nativo = Platform.OS === 'ios' || Platform.OS === 'android';
const TOPO = Platform.OS === 'ios' ? 54 : Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 8 : 14;

const FONT = {
  semibold: 'BricolageGrotesque_600SemiBold',
  medium: 'BricolageGrotesque_500Medium',
};

/**
 * Banner de notificação dentro do app: desliza do topo, toca o som e some sozinho
 * (ou ao toque). Também mostra, com o app aberto, os lembretes agendados que chegam do sistema.
 */
export default function NotificacaoNoApp() {
  const [atual, setAtual] = useState(null);
  const deslizar = useRef(new Animated.Value(0)).current;
  const timer = useRef(null);
  const pararSom = useRef(() => {});

  const fechar = useCallback(() => {
    clearTimeout(timer.current);
    pararSom.current();
    pararSom.current = () => {};
    Animated.timing(deslizar, { toValue: 0, duration: 220, useNativeDriver: true }).start(({ finished }) => {
      if (finished) setAtual(null);
    });
  }, [deslizar]);

  const exibir = useCallback(async (item) => {
    clearTimeout(timer.current);
    pararSom.current();
    pararSom.current = () => {};
    setAtual(item);
    deslizar.setValue(0);
    Animated.spring(deslizar, { toValue: 1, useNativeDriver: true, bounciness: 6 }).start();
    timer.current = setTimeout(fechar, DURACAO_MS);
    if (item.som) {
      const parar = await tocarAlarme();
      pararSom.current = parar;
    }
  }, [deslizar, fechar]);

  useEffect(() => assinarNotificacoesNoApp(exibir), [exibir]);

  // Lembretes agendados que disparam com o app aberto (no celular) aparecem aqui também.
  useEffect(() => {
    if (!nativo) return undefined;
    const sub = Notifications.addNotificationReceivedListener((n) => {
      const { title, body } = n.request?.content || {};
      mostrarNotificacaoNoApp({ titulo: title || '', mensagem: body || '' });
    });
    return () => sub.remove();
  }, []);

  useEffect(() => () => { clearTimeout(timer.current); pararSom.current(); }, []);

  if (!atual) return null;

  return (
    <View pointerEvents="box-none" style={styles.camada}>
      <Animated.View
        style={[
          styles.banner,
          {
            opacity: deslizar,
            transform: [{ translateY: deslizar.interpolate({ inputRange: [0, 1], outputRange: [-90, 0] }) }],
          },
        ]}
      >
        <TouchableOpacity activeOpacity={0.85} onPress={fechar} style={styles.corpo} accessibilityRole="alert">
          <View style={styles.icone}>
            <Ionicons name="notifications" size={20} color="#9E182B" />
          </View>
          <View style={styles.textos}>
            {!!atual.titulo && <Text style={styles.titulo} numberOfLines={1}>{atual.titulo}</Text>}
            {!!atual.mensagem && <Text style={styles.mensagem} numberOfLines={3}>{atual.mensagem}</Text>}
          </View>
          <Ionicons name="close" size={18} color="#8A6670" />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  camada: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    elevation: 9999,
    alignItems: 'center',
    paddingTop: TOPO,
    paddingHorizontal: 12,
  },
  banner: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#F1D3DA',
    shadowColor: '#3A1620',
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  corpo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 12,
  },
  icone: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FCE3E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textos: { flex: 1 },
  titulo: { fontFamily: FONT.semibold, fontSize: 15, color: '#3A1620' },
  mensagem: { fontFamily: FONT.medium, fontSize: 13, color: '#6B4A54', marginTop: 2 },
});
