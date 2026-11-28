import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import api, { clearStoredSession, onSessionInvalidated, persistGuest, persistSession, persistUserForToken, readStoredSession } from '../api/api';
import { cancelarLembretes } from '../services/lembretes';
import { USUARIO_DEMO } from '../api/demo';

const AuthContext = createContext(null);
const normalizeUser = (usuario) => ({ ...usuario, id: usuario?.id ?? usuario?.codUsuario, codUsuario: usuario?.codUsuario ?? usuario?.id });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isGuest, setIsGuest] = useState(false);
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  const [sessionError, setSessionError] = useState(null);
  const [signedOutRoute, setSignedOutRoute] = useState(null);
  const currentToken = useRef(null);
  const currentUser = useRef(null);
  const operation = useRef(0);

  useEffect(() => {
    const unsubscribe = onSessionInvalidated(({ token, reason }) => {
      if (currentToken.current !== token) return;
      operation.current += 1;
      currentToken.current = null;
      currentUser.current = null;
      setUser(null);
      setIsGuest(false);
      setIsLoadingSession(false);
      setSessionError(reason === 'conta_inativa' ? 'Esta conta está inativa.' : 'Sua sessão expirou. Entre novamente.');
      cancelarLembretes().catch(() => {});
    });
    refreshSession();
    return unsubscribe;
  }, []);

  async function refreshSession() {
    const version = ++operation.current;
    setIsLoadingSession(true);
    setSessionError(null);
    currentUser.current = null;
    setUser(null);
    try {
      const stored = await readStoredSession();
      if (operation.current !== version) return;
      currentToken.current = stored.token;
      setIsGuest(stored.isGuest && !stored.token);
      if (!stored.token) return;
      // Cache local nunca abre telas privadas antes de /me confirmar a sessão.
      const { data } = await api.get('/me', { authToken: stored.token });
      if (!data?.usuario?.codUsuario) throw new Error('Resposta de sessão inválida.');
      const normalized = normalizeUser(data.usuario);
      const persisted = await persistUserForToken(normalized, stored.token);
      if (operation.current !== version || !persisted) return;
      currentUser.current = normalized;
      setUser(normalized);
      setIsGuest(false);
    } catch (error) {
      if (operation.current === version) {
        setSessionError(error.response?.data?.message || 'Não foi possível confirmar sua sessão. Verifique a conexão e tente novamente.');
      }
    } finally {
      if (operation.current === version) setIsLoadingSession(false);
    }
  }

  async function signIn(userData, token) {
    if (!userData || !(userData.codUsuario ?? userData.id) || !token) throw new Error('A API não retornou uma sessão válida.');
    const normalized = normalizeUser(userData);
    const version = ++operation.current;
    await persistSession(normalized, token);
    if (operation.current !== version) return;
    currentToken.current = token;
    currentUser.current = normalized;
    setSignedOutRoute(null);
    setUser(normalized);
    setIsGuest(false);
    setSessionError(null);
    setIsLoadingSession(false);
  }

  async function updateUser(userData) {
    const token = currentToken.current;
    if (!token || !userData || String(userData.codUsuario ?? userData.id) !== String(currentUser.current?.codUsuario)) return;
    const normalized = normalizeUser(userData);
    if (await persistUserForToken(normalized, token) && currentToken.current === token) {
      currentUser.current = normalized;
      setUser(normalized);
    }
  }

  async function signOut({ revoke = true, nextRoute = 'Inicio' } = {}) {
    const token = currentToken.current;
    operation.current += 1;
    setSignedOutRoute(nextRoute);
    currentToken.current = null;
    currentUser.current = null;
    setUser(null);
    setIsGuest(false);
    setSessionError(null);
    setIsLoadingSession(false);
    await clearStoredSession(token ?? undefined);
    await cancelarLembretes().catch(() => {});
    if (revoke && token) {
      try {
        await api.post('/logout', {}, { authToken: token });
        return { revoked: true };
      } catch (error) {
        return { revoked: error.response?.status === 401, offline: !error.response };
      }
    }
    return { revoked: !token || !revoke };
  }

  async function continueAsGuest() {
    const token = currentToken.current;
    const pendingSignOut = signOut({ revoke: false });
    const version = operation.current;
    await pendingSignOut;
    if (operation.current !== version) return;
    await persistGuest();
    if (operation.current !== version) return;
    setIsGuest(true);
    setUser(null);
    setSessionError(null);
    // A entrada pública não aguarda uma rede indisponível; ainda tenta revogar a sessão anterior.
    if (token) api.post('/logout', {}, { authToken: token }).catch(() => {});
  }

  const value = useMemo(() => ({ user, isGuest, isLoadingSession, sessionError, signedOutRoute, signIn, updateUser, refreshSession, continueAsGuest, signOut }), [user, isGuest, isLoadingSession, sessionError, signedOutRoute]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Conta real; para visitante, o perfil fictício do modo demonstração (nunca persistido nem enviado à API).
export function useUsuarioExibicao() {
  const { user, isGuest } = useAuth();
  return user || (isGuest ? USUARIO_DEMO : null);
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth precisa estar dentro de um AuthProvider');
  return context;
}
