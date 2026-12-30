import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";

const CUSTOM_API_URL_KEY = "cu_custom_api_url";
export const PRODUCTION_API_URL = "https://coeur-uni-delta.vercel.app/api/v1";

/**
 * Détermine dynamiquement l'URL de l'API backend :
 * 1. URL personnalisée enregistrée par l'utilisateur (ex: IP locale ou domaine personnalisé)
 * 2. IP détectée automatiquement par Metro (uniquement en mode développement Expo Go / Dev Client)
 * 3. URL de production Vercel (pour l'APK installé sur n'importe quel téléphone)
 */
export function getDefaultBaseUrl(): string {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as any).manifest2?.extra?.expoGo?.debuggerHost;

  if (__DEV__ && hostUri) {
    const hostIp = hostUri.split(":")[0];
    return `http://${hostIp}:3000/api/v1`;
  }

  return PRODUCTION_API_URL;
}

let currentBaseUrl = getDefaultBaseUrl();
export let API_BASE_URL = currentBaseUrl;

export function getEffectiveApiBaseUrl(): string {
  return currentBaseUrl;
}

export async function initApiBaseUrl(): Promise<string> {
  try {
    const saved = await AsyncStorage.getItem(CUSTOM_API_URL_KEY);
    if (saved && saved.trim()) {
      currentBaseUrl = saved.trim().replace(/\/+$/, "");
      API_BASE_URL = currentBaseUrl;
      apiClient.defaults.baseURL = currentBaseUrl;
    }
  } catch (err) {
    console.warn("Erreur lecture URL serveur personnalisée:", err);
  }
  return currentBaseUrl;
}

export async function setCustomApiBaseUrl(url: string): Promise<string> {
  let clean = url.trim().replace(/\/+$/, "");
  if (!clean.startsWith("http://") && !clean.startsWith("https://")) {
    clean = `http://${clean}`;
  }
  if (!clean.endsWith("/api/v1")) {
    clean = `${clean}/api/v1`;
  }
  await AsyncStorage.setItem(CUSTOM_API_URL_KEY, clean);
  currentBaseUrl = clean;
  API_BASE_URL = clean;
  apiClient.defaults.baseURL = clean;
  return clean;
}

export async function resetApiBaseUrl(): Promise<string> {
  await AsyncStorage.removeItem(CUSTOM_API_URL_KEY);
  currentBaseUrl = getDefaultBaseUrl();
  API_BASE_URL = currentBaseUrl;
  apiClient.defaults.baseURL = currentBaseUrl;
  return currentBaseUrl;
}

console.log("[Cœurs Unis Mobile] API Base URL connectée:", currentBaseUrl);

export const apiClient = axios.create({
  baseURL: currentBaseUrl,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Intercepteur pour injecter automatiquement le token d'authentification et l'URL active
apiClient.interceptors.request.use(async (config) => {
  try {
    const [token, savedUrl] = await Promise.all([
      AsyncStorage.getItem("cu_mobile_token"),
      AsyncStorage.getItem(CUSTOM_API_URL_KEY),
    ]);
    if (savedUrl && savedUrl.trim()) {
      currentBaseUrl = savedUrl.trim().replace(/\/+$/, "");
      config.baseURL = currentBaseUrl;
    }
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (err) {
    console.warn("Erreur lecture configuration AsyncStorage:", err);
  }
  return config;
});
