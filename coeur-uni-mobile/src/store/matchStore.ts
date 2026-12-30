import { create } from "zustand";
import { apiClient } from "../api/client";

export interface CandidateProfile {
  id: number;
  userId: number;
  nom: string;
  prenom: string;
  age?: number;
  genre?: string;
  sexeRecherche?: string;
  bio?: string;
  profession?: string;
  ville?: string;
  pays?: string;
  situationMatrimoniale?: string;
  nombreEnfants?: string;
  projetSentimental?: string;
  photoPrincipale?: string;
  photos: string[];
  isVerified?: boolean;
}

export interface MatchItem {
  matchId: number;
  conversationId: number;
  matchedAt: string;
  partner: {
    userId: number;
    nom: string;
    prenom: string;
    photoPrincipale?: string;
    age?: number;
    ville?: string;
    pays?: string;
    profession?: string;
  };
  lastMessage?: {
    id: number;
    content: string;
    isRead: boolean;
    senderId: number;
    createdAt: string;
  };
}

interface MatchState {
  candidates: CandidateProfile[];
  matches: MatchItem[];
  isLoadingFeed: boolean;
  isLoadingMatches: boolean;
  fetchFeed: () => Promise<void>;
  fetchMatches: () => Promise<void>;
  swipe: (targetUserId: number, type: "LIKE" | "PASS" | "SUPERLIKE") => Promise<{ isMatch: boolean; match?: any }>;
}

export const useMatchStore = create<MatchState>((set, get) => ({
  candidates: [],
  matches: [],
  isLoadingFeed: false,
  isLoadingMatches: false,

  fetchFeed: async () => {
    set({ isLoadingFeed: true });
    try {
      const res = await apiClient.get("/profiles");
      if (res.data.success) {
        set({ candidates: res.data.profiles, isLoadingFeed: false });
      }
    } catch (err) {
      console.warn("Erreur chargement feed:", err);
      set({ isLoadingFeed: false });
    }
  },

  fetchMatches: async () => {
    set({ isLoadingMatches: true });
    try {
      const res = await apiClient.get("/matches");
      if (res.data.success) {
        set({ matches: res.data.matches, isLoadingMatches: false });
      }
    } catch (err) {
      console.warn("Erreur chargement correspondances:", err);
      set({ isLoadingMatches: false });
    }
  },

  swipe: async (targetUserId, type) => {
    // Retirer immédiatement le profil de la liste locale pour fluidité UI instantanée
    set({
      candidates: get().candidates.filter((c) => c.userId !== targetUserId),
    });

    try {
      const res = await apiClient.post("/swipes", { targetUserId, type });
      if (res.data.isMatch) {
        get().fetchMatches();
        return { isMatch: true, match: res.data.match };
      }
      return { isMatch: false };
    } catch (err) {
      console.warn("Erreur envoi swipe:", err);
      return { isMatch: false };
    }
  },
}));
