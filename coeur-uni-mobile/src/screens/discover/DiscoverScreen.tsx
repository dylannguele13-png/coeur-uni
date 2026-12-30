import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Modal,
  TouchableOpacity,
  Image,
} from "react-native";
import { useMatchStore, CandidateProfile } from "../../store/matchStore";
import { ProfileCard } from "../../components/ProfileCard";
import { Header } from "../../components/Header";
import { Colors } from "../../theme/theme";
import { Heart, MessageSquare, RefreshCw, Sparkles } from "lucide-react-native";

export const DiscoverScreen = ({ navigation }: any) => {
  const { candidates, isLoadingFeed, fetchFeed, swipe } = useMatchStore();
  const [matchModalVisible, setMatchModalVisible] = useState(false);
  const [matchedCandidate, setMatchedCandidate] = useState<CandidateProfile | null>(null);

  useEffect(() => {
    fetchFeed();
  }, []);

  const currentProfile = candidates[0];

  const handleAction = async (type: "LIKE" | "PASS" | "SUPERLIKE") => {
    if (!currentProfile) return;
    const target = currentProfile;
    const result = await swipe(target.userId, type);

    if (result.isMatch) {
      setMatchedCandidate(target);
      setMatchModalVisible(true);
    }
  };

  return (
    <View style={styles.container}>
      <Header />

      <View style={styles.cardArea}>
        {isLoadingFeed ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Recherche de profils compatibles...</Text>
          </View>
        ) : currentProfile ? (
          <ProfileCard
            profile={currentProfile}
            onLike={() => handleAction("LIKE")}
            onPass={() => handleAction("PASS")}
            onSuperlike={() => handleAction("SUPERLIKE")}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Sparkles size={40} color={Colors.gold} />
            </View>
            <Text style={styles.emptyTitle}>Tous les profils ont été consultés</Text>
            <Text style={styles.emptySubtitle}>
              Revenez bientôt ou élargissez vos critères de recherche matrimoniale.
            </Text>
            <TouchableOpacity style={styles.refreshBtn} onPress={fetchFeed}>
              <RefreshCw size={18} color="#ffffff" />
              <Text style={styles.refreshBtnText}>Actualiser le Cercle</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Modal de Célébration lors d'un Match */}
      <Modal
        visible={matchModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMatchModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconCircle}>
              <Heart size={36} color="#ffffff" fill="#ffffff" />
            </View>

            <Text style={styles.modalTitle}>C'est une Correspondance !</Text>
            <Text style={styles.modalDesc}>
              Vous et <Text style={{ fontWeight: "700" }}>{matchedCandidate?.prenom}</Text> avez
              exprimé un intérêt mutuel pour faire connaissance.
            </Text>

            {matchedCandidate?.photoPrincipale && (
              <Image
                source={{ uri: matchedCandidate.photoPrincipale }}
                style={styles.modalAvatar}
              />
            )}

            <TouchableOpacity
              style={styles.modalChatBtn}
              onPress={() => {
                setMatchModalVisible(false);
                navigation.navigate("Matches");
              }}
            >
              <MessageSquare size={18} color="#ffffff" />
              <Text style={styles.modalChatBtnText}>Démarrer la Conversation</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalContinueBtn}
              onPress={() => setMatchModalVisible(false)}
            >
              <Text style={styles.modalContinueText}>Continuer à Découvrir</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff9f5",
  },
  cardArea: {
    flex: 1,
    justifyContent: "center",
    paddingVertical: 10,
  },
  centerContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 14,
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#fff2e5",
    borderWidth: 2,
    borderColor: Colors.gold,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.textPrimary,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 24,
    lineHeight: 18,
  },
  refreshBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  refreshBtnText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 14,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(20, 10, 5, 0.8)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalCard: {
    width: "100%",
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: Colors.gold,
  },
  modalIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    elevation: 4,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.primary,
    textAlign: "center",
  },
  modalDesc: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 16,
    lineHeight: 20,
  },
  modalAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: Colors.gold,
    marginBottom: 20,
  },
  modalChatBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.primary,
    width: "100%",
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: "center",
    marginBottom: 10,
  },
  modalChatBtnText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
  modalContinueBtn: {
    paddingVertical: 10,
  },
  modalContinueText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },
});
