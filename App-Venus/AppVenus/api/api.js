import axios, { AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { responderDemo } from './demo';

export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8002/api';
export const TOKEN_KEY = 'venus_api_token';
export const USER_KEY = 'venus_user';
export const GUEST_KEY = 'venus_guest_mode';
const VISITOR_KEY = 'venus_visitante_id';
const listeners = new Set();
let storageQueue = Promise.resolve();
let visitorPromise;

// Serializar comparações e escritas impede que um 401 antigo apague um login novo.
function sessionStorage(operation) {
  const result = storageQueue.then(operation, operation);
  storageQueue = result.catch(() => {});
  return result;
}

export function readStoredSession() {
  return sessionStorage(async () => {
    const pairs = await AsyncStorage.multiGet([TOKEN_KEY, USER_KEY, GUEST_KEY]);
    const values = Object.fromEntries(pairs);
    return { token: values[TOKEN_KEY], userRaw: values[USER_KEY], isGuest: values[GUEST_KEY] === 'true' };
  });
}

export function persistSession(usuario, token) {
  return sessionStorage(async () => {
    await AsyncStorage.multiSet([[USER_KEY, JSON.stringify(usuario)], [TOKEN_KEY, token]]);
    await AsyncStorage.removeItem(GUEST_KEY);
  });
}

export function clearStoredSession(expectedToken) {
  return sessionStorage(async () => {
    const current = await AsyncStorage.getItem(TOKEN_KEY);
    if (expectedToken !== undefined && current !== expectedToken) return false;
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY, GUEST_KEY]);
    return true;
  });
}

export function persistGuest() {
  return sessionStorage(async () => {
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
    await AsyncStorage.setItem(GUEST_KEY, 'true');
  });
}

export function persistUserForToken(usuario, expectedToken) {
  return sessionStorage(async () => {
    if (!expectedToken || await AsyncStorage.getItem(TOKEN_KEY) !== expectedToken) return false;
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(usuario));
    return true;
  });
}

export function onSessionInvalidated(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function visitorId() {
  if (!visitorPromise) visitorPromise = (async () => {
    const stored = await AsyncStorage.getItem(VISITOR_KEY);
    if (stored) return stored;
    const bytes = new Uint8Array(16);
    if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
    else for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
    // Identificador aleatório de analítica, sem qualquer autorização de acesso.
    const id = Array.from(bytes, (value) => value.toString(16).padStart(2, '0')).join('');
    await AsyncStorage.setItem(VISITOR_KEY, id);
    return id;
  })().catch((error) => { visitorPromise = undefined; throw error; });
  return visitorPromise;
}

const api = axios.create({
  baseURL: API_URL,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
  timeout: 15000,
});

function adaptadorDemo(demo) {
  return async (config) => {
    if (demo.erro) {
      const response = { data: { message: demo.erro, codigo: 'modo_demonstracao' }, status: 403, statusText: 'Forbidden', headers: {}, config, request: {} };
      throw new AxiosError(demo.erro, AxiosError.ERR_BAD_REQUEST, config, {}, response);
    }
    return { data: demo.data, status: 200, statusText: 'OK', headers: {}, config, request: {} };
  };
}

api.interceptors.request.use(async (config) => {
  const publicAuth = /^\/?(login|cadastro|redefinir-senha)(\/|$|\?)/.test(config.url || '');
  const token = config.skipAuth || publicAuth ? null : (config.authToken !== undefined ? config.authToken : (await readStoredSession()).token);
  config.headers = config.headers || {};
  if (token) config.headers.Authorization = `Bearer ${token}`;
  else delete config.headers.Authorization;
  config.__authToken = token;
  config.headers['X-Visitante-ID'] = await visitorId();
  // Modo demonstração: visitante (sem token) nunca chama as rotas privadas da API;
  // recebe dados fictícios e tem as gravações recusadas. Ver api/demo.js.
  if (!token && !config.skipAuth && !publicAuth) {
    const demo = responderDemo(config.method, config.url, config.params);
    if (demo && (await readStoredSession()).isGuest) config.adapter = adaptadorDemo(demo);
  }
  return config;
});

api.interceptors.response.use((response) => response, async (error) => {
  const token = error.config?.__authToken;
  const status = error.response?.status;
  const reason = status === 403 && error.response?.data?.codigo === 'conta_inativa' ? 'conta_inativa' : 'sessao_invalida';
  if (token && (status === 401 || reason === 'conta_inativa')) {
    try {
      if (await clearStoredSession(token)) {
        listeners.forEach((listener) => listener({ token, reason }));
      }
    } catch (storageError) {
      // Bloqueia o estado em memória mesmo se o armazenamento estiver indisponível.
      listeners.forEach((listener) => listener({ token, reason }));
    }
  }
  // Ausência de resposta/5xx não remove credenciais locais.
  return Promise.reject(error);
});

export default api;
