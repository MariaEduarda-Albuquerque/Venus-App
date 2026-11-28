import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';
import api from '../api/api';
import { useAuth } from './AuthContext';
import { atualizarLembretesDoServidor } from '../services/lembretes';

const PreferencesContext = createContext(null);
const LOCAL_KEY = 'venus_preferences';
// Efeitos visuais que pertencem somente ao aparelho (hoje não há nenhum).
const CHAVES_LOCAIS = [];
const DEFAULTS = {
  temaUsuario: 'claro', idiomaUsuario: 'pt-BR', tamanhoFonteUsuario: 0.25,
  altoContrasteUsuario: false,
  preferenciasNotificacaoUsuario: { especialistas: true, consulta: true, diarioAtendimento: true, respostas: false, atividade: false, diarioSaude: true, campanhas: false },
  filtrosInteresseUsuario: [], // vazio = todos os temas
  ocultarSensivelUsuario: false, visibilidadePerfilUsuario: 'anonima',
  mostrarBioUsuario: false, permitirApoioUsuario: true, anonimaPadraoUsuario: true,
};

const somentePreferencias = (source) => Object.fromEntries(
  Object.keys(DEFAULTS).filter((key) => source?.[key] !== undefined && source?.[key] !== null).map((key) => [key, source[key]])
);

export function PreferencesProvider({ children }) {
  const { user, updateUser, isGuest } = useAuth();
  const systemScheme = useColorScheme();
  const [preferences, setPreferences] = useState(DEFAULTS);
  const [loadingPreferences, setLoadingPreferences] = useState(true);
  const [categoriasInteresse, setCategoriasInteresse] = useState([]);
  const queue = useRef(Promise.resolve());
  const prefsRef = useRef(DEFAULTS);
  const revisions = useRef({});
  const revision = useRef(0);
  const userId = user?.codUsuario ?? user?.id;
  const owner = userId && !isGuest ? String(userId) : 'guest';
  const ownerRef = useRef(owner);
  ownerRef.current = owner;
  const localKey = `${LOCAL_KEY}:${owner}`;

  function apply(next) {
    prefsRef.current = next;
    setPreferences(next);
  }

  useEffect(() => {
    let active = true;
    async function load() {
      setLoadingPreferences(true);
      apply(DEFAULTS);
      revisions.current = {};
      try {
        const local = await AsyncStorage.getItem(localKey);
        if (!active) return;
        let cached = local ? somentePreferencias(JSON.parse(local)) : {};
        if (!local) {
          // A chave antiga era compartilhada por sessões. Só recupera efeitos do aparelho.
          const legado = await AsyncStorage.getItem(LOCAL_KEY);
          if (!active) return;
          if (legado) {
            try {
              const preferenciasLegadas = somentePreferencias(JSON.parse(legado));
              cached = Object.fromEntries(CHAVES_LOCAIS
                .filter((key) => preferenciasLegadas[key] !== undefined)
                .map((key) => [key, preferenciasLegadas[key]]));
            } catch {
              // Uma entrada antiga inválida não impede o carregamento da conta atual.
            }
          }
        }
        const saved = userId && !isGuest ? somentePreferencias(user) : {};
        const next = { ...DEFAULTS, ...cached, ...saved,
          preferenciasNotificacaoUsuario: { ...DEFAULTS.preferenciasNotificacaoUsuario, ...(saved.preferenciasNotificacaoUsuario || cached.preferenciasNotificacaoUsuario || {}) },
        };
        apply(next);
        await AsyncStorage.setItem(localKey, JSON.stringify(next));
        if (userId && !isGuest) atualizarLembretesDoServidor(next.preferenciasNotificacaoUsuario);
        const { data } = await api.get('/categorias', { params: { porPagina: 50 } });
        if (active) setCategoriasInteresse((data.itens || []).map((item) => ({ ...item, nomeTipoCategoria: item.nome })));
      } catch (error) {
        // A sessão validada fornece os valores do servidor mesmo sem cache disponível.
        if (active && userId && !isGuest) apply({ ...DEFAULTS, ...somentePreferencias(user) });
      } finally {
        if (active) setLoadingPreferences(false);
      }
    }
    load();
    return () => { active = false; };
  }, [owner]);

  async function updatePreferences(input) {
    const patch = somentePreferencias(input);
    const anterior = prefsRef.current;
    const version = ++revision.current;
    const capturedOwner = owner;
    Object.keys(patch).forEach((key) => { revisions.current[key] = version; });
    apply({ ...anterior, ...patch });
    // Uma única rota persiste todas as preferências existentes em tbusuario.
    const servidor = Object.fromEntries(Object.entries(patch).filter(([key]) => !CHAVES_LOCAIS.includes(key)));
    queue.current = queue.current.catch(() => {}).then(async () => {
      if (ownerRef.current !== capturedOwner) return;
      try {
        if (userId && !isGuest && Object.keys(servidor).length) {
          const { data } = await api.put(`/usuario/${userId}/preferencias`, servidor);
          if (ownerRef.current !== capturedOwner) return;
          const saved = data.usuario || data.preferencias;
          const confirmed = somentePreferencias(saved);
          const merge = Object.fromEntries(Object.keys(patch).filter((key) => revisions.current[key] === version && confirmed[key] !== undefined).map((key) => [key, confirmed[key]]));
          apply({ ...prefsRef.current, ...merge });
          await updateUser(saved);
          if (patch.preferenciasNotificacaoUsuario) atualizarLembretesDoServidor(confirmed.preferenciasNotificacaoUsuario);
        }
        await AsyncStorage.setItem(localKey, JSON.stringify(prefsRef.current));
      } catch (error) {
        if (ownerRef.current === capturedOwner) {
          // Uma falha antiga não desfaz uma alteração mais recente da mesma chave.
          const rollback = Object.fromEntries(Object.keys(servidor).filter((key) => revisions.current[key] === version).map((key) => [key, anterior[key]]));
          apply({ ...prefsRef.current, ...rollback });
          await AsyncStorage.setItem(localKey, JSON.stringify(prefsRef.current));
        }
        throw error;
      }
    });
    return queue.current;
  }

  const highContrast = !!preferences.altoContrasteUsuario;
  const dark = preferences.temaUsuario === 'escuro' || (preferences.temaUsuario === 'sistema' && systemScheme === 'dark');
  const colors = useMemo(() => {
    if (dark) {
      // Modo escuro: mesma paleta do protótipo HTML (variáveis [data-t=dark]).
      //   bg #1D1116 · cd #2A1920 · ln #46282F · ink #FCEAEE · mu #CDA5B0
      //   pk #4D2733 (iconBg) · pk2 #35202A (selectedBg) · wn #C93A56 (botões/fundos)
      //   lk #F59BAE (textos, ícones e links de destaque) · h1/h2 = degradê do cabeçalho
      // `wine` = cor de PREENCHIMENTO (botão, chip ativo, toggle); `accent` = cor de TEXTO/ÍCONE de destaque.
      const base = {
        background: '#1D1116', card: '#2A1920', text: '#FCEAEE', muted: '#CDA5B0', border: '#46282F',
        iconBg: '#4D2733', selectedBg: '#35202A', input: '#2A1920',
        wine: '#C93A56', accent: '#F59BAE', white: '#FFFFFF', onWine: '#FFFFFF',
        heroTint: '#5A2636', // meio do degradê #7A2D43 → #3A1F29 do cabeçalho
      };
      // Alto contraste (.hc no HTML): texto branco, muted #F5DCE2 e borda #B07585.
      return highContrast ? { ...base, text: '#FFFFFF', muted: '#F5DCE2', border: '#B07585' } : base;
    }

    return highContrast ? {
      background: '#FFFDFD', card: '#FFFFFF', text: '#180B12', muted: '#4E2A38', border: '#D9A0AF',
      iconBg: '#F9E1E8', selectedBg: '#F7DCE4', input: '#FFFFFF', wine: '#7C1125', accent: '#7C1125', white: '#FFFFFF', onWine: '#FFFFFF',
    } : {
      background: '#FFF5F1', card: '#FFFFFF', text: '#3A1620', muted: '#8A6670', border: '#F1D3DA',
      iconBg: '#FCE3E8', selectedBg: '#FDE4EA', input: '#FFFFFF', wine: '#9E182B', accent: '#9E182B', white: '#FFFFFF', onWine: '#FFFFFF',
    };
  }, [dark, highContrast]);

  const savedFontScale = Number(preferences.tamanhoFonteUsuario ?? 0.25);
  const normalizedFontScale = Number.isFinite(savedFontScale)
    ? Math.min(1, Math.max(0, savedFontScale))
    : 0.25;
  const fontScale = 0.9 + normalizedFontScale * 0.25;
  const value = useMemo(() => ({ preferences, updatePreferences, loadingPreferences, categoriasInteresse, dark, colors, highContrast, fontScale }), [preferences, loadingPreferences, categoriasInteresse, dark, colors, highContrast, fontScale]);
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error('usePreferences precisa estar dentro de PreferencesProvider');
  return value;
}