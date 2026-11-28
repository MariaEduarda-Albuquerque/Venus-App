import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { COR_TIPO, km } from './mapaConfig';

// Região padrão enquanto não há ponto buscado (centro de São Paulo)
const REGIAO_PADRAO = { latitude: -23.5505, longitude: -46.6333, latitudeDelta: 0.08, longitudeDelta: 0.08 };

/**
 * Mapa real (react-native-maps) com um marcador por unidade.
 * Enquadra automaticamente o ponto buscado + as unidades encontradas.
 */
export default function MapaReal({ centro, unidades, selecionadaId, onSelecionar, colors }) {
  const mapRef = useRef(null);
  const prontoRef = useRef(false);

  function enquadrar() {
    if (!mapRef.current || !centro) return;
    const pontos = [
      { latitude: centro.lat, longitude: centro.lng },
      ...unidades.map((u) => ({ latitude: u.lat, longitude: u.lng })),
    ];
    if (pontos.length === 1) {
      mapRef.current.animateToRegion(
        { latitude: centro.lat, longitude: centro.lng, latitudeDelta: 0.03, longitudeDelta: 0.03 },
        400
      );
      return;
    }
    mapRef.current.fitToCoordinates(pontos, {
      edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
      animated: true,
    });
  }

  // reenquadra quando muda o ponto buscado ou a lista de unidades
  useEffect(() => {
    if (prontoRef.current) enquadrar();
  }, [centro?.lat, centro?.lng, unidades.length]);

  // aproxima do pin selecionado
  useEffect(() => {
    const u = unidades.find((x) => x.id === selecionadaId);
    if (u && mapRef.current) {
      mapRef.current.animateToRegion(
        { latitude: u.lat, longitude: u.lng, latitudeDelta: 0.012, longitudeDelta: 0.012 },
        350
      );
    }
  }, [selecionadaId]);

  const buscouEndereco = centro && centro.rotulo !== 'sua localização';

  return (
    <View style={[styles.wrap, { borderColor: colors.border }]}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={
          centro
            ? { latitude: centro.lat, longitude: centro.lng, latitudeDelta: 0.04, longitudeDelta: 0.04 }
            : REGIAO_PADRAO
        }
        showsUserLocation
        showsMyLocationButton={false}
        toolbarEnabled={false}
        onMapReady={() => { prontoRef.current = true; enquadrar(); }}
      >
        {buscouEndereco && (
          <Marker
            coordinate={{ latitude: centro.lat, longitude: centro.lng }}
            title="Local buscado"
            description={centro.rotulo}
            pinColor="#5B63D6"
          />
        )}

        {unidades.map((u) => (
          <Marker
            key={u.id}
            coordinate={{ latitude: u.lat, longitude: u.lng }}
            title={u.nome}
            description={`${u.tipo} · ${km(u.distanciaKm)}`}
            pinColor={COR_TIPO[u.tipo] || '#9E182B'}
            onPress={() => onSelecionar(u)}
          />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 260, borderRadius: 18, borderWidth: 1, overflow: 'hidden' },
  map: { width: '100%', height: '100%' },
});
