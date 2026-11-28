import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '../../context/ScaledText';
import { usePreferences } from '../../context/PreferencesContext';

// O rodapé agora é sempre feito de ícones (a imagem `image` não é mais usada, fica só por compatibilidade).
export default function AppTabBar({ tabs, activeKey, onTabPress }) {
  const { colors } = usePreferences();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.card, borderTopColor: colors.border },
        styles.darkContainer,
      ]}
    >
      <View style={styles.tabs}>
        {tabs.map((tab) => {
          const active = tab.key === activeKey;
          const color = active ? colors.wine : colors.muted;
          // aba ativa usa o ícone preenchido
          const icon = active ? tab.icon.replace('-outline', '') : tab.icon;

          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, { flex: tab.flex }]}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={tab.label}
              onPress={() => onTabPress(tab)}
            >
              <Ionicons name={icon} size={22} color={color} />
              <Text style={[styles.label, { color }]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 412 / 76,
  },
  darkContainer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 4,
    paddingTop: 7,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  touchArea: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
  },
  tabs: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 9,
    lineHeight: 12,
    textAlign: 'center',
    marginTop: 2,
  },
});
