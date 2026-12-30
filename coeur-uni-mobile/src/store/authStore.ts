import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiClient } from "../api/client";

export interface UserProfile {
  id: number;
  userId: number;
  nom: string;
  prenom: string;
  genre?: string;
  sexeRecherche?: string;
  age?: number;
  photos: string[];
  photoPrincipale?: string;
  bio?: string;
  profession?: string;
  ville?: string;
  pays?: string;
  situationMatrimoniale?: string;
  nombreEnfants?: string;
  projetSentimental?: string;
  isVerified?: boolean;
}

export interface UserAccount {
  id: number;
  email?: string;
  telephone?: string;
  role: string;
  status: string;
  profile?: UserProfile;
}

interface AuthState {
  token: string | null;
  user: UserAccount | null;
  isLoading: boolean;
  hasCompletedPermissions: boolean;
  login: (identifier: string, password: string) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: (data: { credential?: string; accessToken?: string; email?: string; name?: string; picture?: string }) => Promise<{ success: boolean; error?: string }>;
  register: (data: any) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  setPermissionsCompleted: (completed: boolean) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  isLoading: true,
  hasCompletedPermissions: false,

  checkAuth: async () => {
    try {
      const storedToken = await AsyncStorage.getItem("cu_mobile_token");
      const permCompleted = await AsyncStorage.getItem("cu_permissions_completed");

      if (storedToken) {
        set({ token: storedToken, hasCompletedPermissions: permCompleted === "true" });
        const res = await apiClient.get("/auth/me");
        if (res.data.success) {
          set({ user: res.data.user, isLoading: false });
          return;
        }
      }
    } catch (err) {
      console.warn("Échec vérification session mobile:", err);
    }
    set({ token: null, user: null, isLoading: false });
  },

  login: async (identifier, password) => {
    try {
      const res = await apiClient.post("/auth/login", { identifier, password });
      if (res.data.success) {
        const { token, user } = res.data;
        await AsyncStorage.setItem("cu_mobile_token", token);
        set({ token, user });
        return { success: true };
      }
      return { success: false, error: res.data.error || "Identifiants incorrects" };
    } catch (err: any) {
      return {
        success: false,
        error: err.response?.data?.error || "Erreur de connexion au serveur",
      };
    }
  },

  loginWithGoogle: async (googleData) => {
    try {
      const res = await apiClient.post("/auth/google", googleData);
      if (res.data.success) {
        const { token, user } = res.data;
        await AsyncStorage.setItem("cu_mobile_token", token);
        set({ token, user });
        return { success: true };
      }
      return { success: false, error: res.data.error || "Échec authentification Google" };
    } catch (err: any) {
      return {
        success: false,
        error: err.response?.data?.error || "Erreur lors de l'authentification Google",
      };
    }
  },

  register: async (data) => {
    try {
      const res = await apiClient.post("/auth/register", data);
      if (res.data.success) {
        const { token, user } = res.data;
        await AsyncStorage.setItem("cu_mobile_token", token);
        set({ token, user });
        return { success: true };
      }
      return { success: false, error: res.data.error || "Erreur d'inscription" };
    } catch (err: any) {
      return {
        success: false,
        error: err.response?.data?.error || "Erreur lors de la création du compte",
      };
    }
  },

  logout: async () => {
    await AsyncStorage.removeItem("cu_mobile_token");
    set({ token: null, user: null });
  },

  setPermissionsCompleted: async (completed: boolean) => {
    await AsyncStorage.setItem("cu_permissions_completed", completed ? "true" : "false");
    set({ hasCompletedPermissions: completed });
  },
}));
