import React, { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { COR_TIPO, km } from './mapaConfig';

/**
 * Mapa real para o navegador (npm run web).
 *
 * O react-native-maps não funciona na web, então aqui o mapa é um Leaflet com
 * tiles do OpenStreetMap rodando dentro de um <iframe>. Não precisa instalar
 * nenhuma biblioteca nem chave de API (só internet para carregar o mapa).
 * No celular continua sendo usado o MapaReal.js (react-native-maps).
 *
 * Comunicação com o iframe (postMessage):
 *   app -> mapa : { venus: true, type: 'dados', centro, unidades, selecionadaId, dark }
 *   mapa -> app : { venus: true, type: 'pronto' } | { venus: true, type: 'selecionar', id }
 */

const COR_BUSCADO = '#5B63D6';

const HTML_MAPA = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css" />
<style>
  html, body, #m { height: 100%; margin: 0; padding: 0; }
  body { background: #F4E8EB; font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }
  .venus-pin { filter: drop-shadow(0 2px 3px rgba(0,0,0,0.35)); transition: transform .15s; }
  .leaflet-tooltip { font-weight: 700; font-size: 12px; border-radius: 8px; border: 0; box-shadow: 0 2px 8px rgba(0,0,0,0.25); }
  .leaflet-tooltip small { display: block; font-weight: 400; opacity: .75; }
  #erro { display: none; position: absolute; inset: 0; z-index: 1000; align-items: center; justify-content: center;
          text-align: center; padding: 24px; font-size: 13px; color: #7A4A56; background: #FBE3E8; }
</style>
</head>
<body>
<div id="m"></div>
<div id="erro">Não foi possível carregar o mapa. Verifique sua conexão com a internet.</div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></script>
<script>
(function () {
  function enviar(msg) {
    msg.venus = true;
    window.parent.postMessage(JSON.stringify(msg), '*');
  }
  if (!window.L) {
    document.getElementById('erro').style.display = 'flex';
    return;
  }

  var CLARO = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  var ESCURO = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
  var ATRIB = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

  var map = L.map('m', { zoomControl: true }).setView([-23.5505, -46.6333], 12);
  var tiles = L.tileLayer(CLARO, { maxZoom: 19, attribution: ATRIB }).addTo(map);
  var camada = L.layerGroup().addTo(map);
  var marcadores = {};
  var chaveAtual = '';
  var selAtual = null;
  var escuro = false;

  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function pin(cor, ativo) {
    var w = ativo ? 38 : 30;
    var h = ativo ? 46 : 37;
    var svg =
      '<svg width="' + w + '" height="' + h + '" viewBox="0 0 30 37" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M15 36C15 36 2 22.5 2 14.5a13 13 0 0 1 26 0C28 22.5 15 36 15 36z" fill="' + cor + '" stroke="#fff" stroke-width="2"/>' +
      '<circle cx="15" cy="14.5" r="5" fill="#fff"/></svg>';
    return L.divIcon({
      className: 'venus-pin',
      html: svg,
      iconSize: [w, h],
      iconAnchor: [w / 2, h],
      tooltipAnchor: [0, -h + 6]
    });
  }

  function aplicarTema(dark) {
    if (dark === escuro) return;
    escuro = dark;
    tiles.setUrl(dark ? ESCURO : CLARO);
    document.body.style.background = dark ? '#1D1116' : '#F4E8EB';
  }

  function reconstruir(m) {
    camada.clearLayers();
    marcadores = {};
    var pontos = [];
    var c = m.centro;

    if (c) {
      pontos.push([c.lat, c.lng]);
      if (c.rotulo === 'sua localização') {
        L.circle([c.lat, c.lng], { radius: 60, color: '${COR_BUSCADO}', weight: 0, fillColor: '${COR_BUSCADO}', fillOpacity: 0.18, interactive: false }).addTo(camada);
        L.circleMarker([c.lat, c.lng], { radius: 8, color: '#fff', weight: 3, fillColor: '${COR_BUSCADO}', fillOpacity: 1 })
          .bindTooltip('Você está aqui', { direction: 'top', offset: [0, -6] }).addTo(camada);
      } else {
        L.marker([c.lat, c.lng], { icon: pin('${COR_BUSCADO}', false), zIndexOffset: 500, keyboard: false })
          .bindTooltip('<b>Local buscado</b><small>' + esc(c.rotulo) + '</small>', { direction: 'top' }).addTo(camada);
      }
    }

    (m.unidades || []).forEach(function (u) {
      pontos.push([u.lat, u.lng]);
      var mk = L.marker([u.lat, u.lng], { icon: pin(u.cor, false), title: u.nome, riseOnHover: true });
      mk.bindTooltip('<b>' + esc(u.nome) + '</b><small>' + esc(u.tipo) + (u.dist ? ' · ' + esc(u.dist) : '') + '</small>', { direction: 'top' });
      mk.on('click', function () { enviar({ type: 'selecionar', id: u.id }); });
      mk.addTo(camada);
      marcadores[u.id] = { mk: mk, cor: u.cor };
    });

    if (pontos.length > 1) {
      map.fitBounds(L.latLngBounds(pontos), { padding: [44, 44], maxZoom: 16 });
    } else if (pontos.length === 1) {
      map.setView(pontos[0], 14);
    }
  }

  function marcarSelecao(sel) {
    Object.keys(marcadores).forEach(function (id) {
      var o = marcadores[id];
      var ativo = String(id) === String(sel);
      o.mk.setIcon(pin(o.cor, ativo));
      o.mk.setZIndexOffset(ativo ? 1000 : 0);
    });
    if (sel != null && String(sel) !== String(selAtual) && marcadores[sel]) {
      var ll = marcadores[sel].mk.getLatLng();
      map.flyTo(ll, Math.max(map.getZoom(), 15), { duration: 0.5 });
    }
    selAtual = sel;
  }

  window.addEventListener('message', function (ev) {
    if (ev.source !== window.parent) return;
    var m;
    try { m = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data; } catch (e) { return; }
    if (!m || !m.venus || m.type !== 'dados') return;

    aplicarTema(!!m.dark);
    var chave = (m.centro ? m.centro.lat + ',' + m.centro.lng : '') + '|' + (m.unidades || []).map(function (u) { return u.id; }).join(',');
    if (chave !== chaveAtual) {
      chaveAtual = chave;
      selAtual = null;
      reconstruir(m);
    }
    marcarSelecao(m.selecionadaId);
  });

  enviar({ type: 'pronto' });
})();
</script>
</body>
</html>`;

export default function MapaReal({ centro, unidades, selecionadaId, onSelecionar, colors, dark }) {
  const iframeRef = useRef(null);
  const prontoRef = useRef(false);

  // dados prontos para o iframe (só tipos simples, para o postMessage)
  const dados = useMemo(
    () => ({
      venus: true,
      type: 'dados',
      centro: centro ? { lat: centro.lat, lng: centro.lng, rotulo: centro.rotulo } : null,
      unidades: unidades.map((u) => ({
        id: u.id,
        nome: u.nome,
        tipo: u.tipo,
        lat: u.lat,
        lng: u.lng,
        dist: km(u.distanciaKm),
        cor: COR_TIPO[u.tipo] || '#9E182B',
      })),
      selecionadaId: selecionadaId ?? null,
      dark: !!dark,
    }),
    [centro, unidades, selecionadaId, dark]
  );

  // sempre a versão mais recente para os handlers de mensagem
  const ultimo = useRef({ dados, unidades, onSelecionar });
  ultimo.current = { dados, unidades, onSelecionar };

  function enviar() {
    const win = iframeRef.current?.contentWindow;
    if (win && prontoRef.current) win.postMessage(JSON.stringify(ultimo.current.dados), '*');
  }

  // mensagens vindas do mapa
  useEffect(() => {
    function onMessage(ev) {
      if (!iframeRef.current || ev.source !== iframeRef.current.contentWindow) return;
      let m;
      try {
        m = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data;
      } catch (e) {
        return;
      }
      if (!m || !m.venus) return;
      if (m.type === 'pronto') {
        prontoRef.current = true;
        enviar();
      } else if (m.type === 'selecionar') {
        const u = ultimo.current.unidades.find((x) => String(x.id) === String(m.id));
        if (u) ultimo.current.onSelecionar(u);
      }
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // reenvia sempre que algo muda
  useEffect(() => {
    enviar();
  }, [dados]);

  return (
    <View style={[styles.wrap, { borderColor: colors.border }]}>
      {React.createElement('iframe', {
        ref: iframeRef,
        srcDoc: HTML_MAPA,
        title: 'Mapa das unidades de saúde próximas',
        style: { border: 0, width: '100%', height: '100%', display: 'block' },
        loading: 'eager',
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 320, borderRadius: 18, borderWidth: 1, overflow: 'hidden' },
});