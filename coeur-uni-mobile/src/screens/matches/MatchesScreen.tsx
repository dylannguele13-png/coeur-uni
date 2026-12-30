import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from "react-native";
import { useMatchStore, MatchItem } from "../../store/matchStore";
import { Header } from "../../components/Header";
import { Colors } from "../../theme/theme";
import { MessageSquare, Users, Sparkles, ChevronRight } from "lucide-react-native";

export const MatchesScreen = ({ navigation }: any) => {
  const { matches, isLoadingMatches, fetchMatches } = useMatchStore();

  useEffect(() => {
    fetchMatches();
  }, []);

  const renderMatchRow = ({ item }: { item: MatchItem }) => {
    const avatar =
      item.partner.photoPrincipale ||
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80";

    return (
      <TouchableOpacity
        style={styles.chatRow}
        activeOpacity={0.7}
        onPress={() =>
          navigation.navigate("Chat", {
            conversationId: item.conversationId,
            partner: item.partner,
          })
        }
      >
        <Image source={{ uri: avatar }} style={styles.avatar} />

        <View style={styles.infoContainer}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>
              {item.partner.prenom} {item.partner.nom}
            </Text>
            {item.partner.age ? (
              <Text style={styles.age}>, {item.partner.age} ans</Text>
            ) : null}
          </View>

          <Text style={styles.profession} numberOfLines={1}>
            {[item.partner.profession, item.partner.ville].filter(Boolean).join(" • ")}
          </Text>

          <Text style={styles.lastMessage} numberOfLines={1}>
            {item.lastMessage
              ? item.lastMessage.content
              : "Nouvelle correspondance ! Envoyez un premier mot..."}
          </Text>
        </View>

        <ChevronRight size={18} color={Colors.border} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Header title="Correspondances" subtitle="Échanges & Messagerie Privée" />

      {isLoadingMatches ? (
        <View style={styles.loadingArea}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : matches.length > 0 ? (
        <FlatList
          data={matches}
          keyExtractor={(item) => String(item.matchId)}
          renderItem={renderMatchRow}
          contentContainerStyle={styles.listContent}
          onRefresh={fetchMatches}
          refreshing={isLoadingMatches}
        />
      ) : (
        <View style={styles.emptyArea}>
          <View style={styles.emptyCircle}>
            <Users size={36} color={Colors.gold} />
          </View>
          <Text style={styles.emptyTitle}>Aucune correspondance pour le moment</Text>
          <Text style={styles.emptySubtitle}>
            Continuez d'explorer les profils sur le panneau Découvrir pour susciter des coups de cœur réciproques.
          </Text>
          <TouchableOpacity
            style={styles.discoverBtn}
            onPress={() => navigation.navigate("Discover")}
          >
            <Sparkles size={16} color="#ffffff" />
            <Text style={styles.discoverBtnText}>Découvrir des Profils</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff9f5",
  },
  listContent: {
    paddingVertical: 12,
  },
  chatRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1.5,
    borderColor: Colors.gold,
    marginRight: 14,
  },
  infoContainer: {
    flex: 1,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  age: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  profession: {
    fontSize: 12,
    color: Colors.goldDark,
    fontWeight: "500",
    marginBottom: 4,
  },
  lastMessage: {
    fontSize: 13,
    color: Colors.textMuted,
  },
  loadingArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  emptyCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#ffffff",
    borderWidth: 2,
    borderColor: Colors.gold,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 22,
    lineHeight: 18,
  },
  discoverBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  discoverBtnText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },
});
