import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
} from "react-native";
import { useAuthStore } from "../../store/authStore";
import { Header } from "../../components/Header";
import { Colors } from "../../theme/theme";
import {
  ShieldCheck,
  User,
  Heart,
  LogOut,
  MapPin,
  Briefcase,
  ChevronRight,
  Shield,
  FileCheck,
} from "lucide-react-native";

export const ProfileScreen = ({ navigation }: any) => {
  const { user, logout } = useAuthStore();
  const profile = user?.profile;

  const avatar =
    profile?.photoPrincipale ||
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&q=80";

  return (
    <View style={styles.container}>
      <Header title="Mon Profil" subtitle="Espace Adhérent" />

      <ScrollView contentContainerStyle={styles.content}>
        {/* En-tête profil */}
        <View style={styles.profileHeader}>
          <Image source={{ uri: avatar }} style={styles.avatar} />
          <Text style={styles.name}>
            {profile?.prenom || "Membre"} {profile?.nom || "Cœurs Unis"}
          </Text>
          <Text style={styles.statusBadge}>Statut : Adhérent Certifié</Text>
        </View>

        {/* Bloc Détails */}
        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Briefcase size={16} color={Colors.goldDark} />
            <Text style={styles.detailLabel}>Profession :</Text>
            <Text style={styles.detailValue}>{profile?.profession || "Non renseigné"}</Text>
          </View>

          <View style={styles.detailRow}>
            <MapPin size={16} color={Colors.goldDark} />
            <Text style={styles.detailLabel}>Localisation :</Text>
            <Text style={styles.detailValue}>
              {[profile?.ville, profile?.pays].filter(Boolean).join(", ") || "Non renseigné"}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Heart size={16} color={Colors.goldDark} />
            <Text style={styles.detailLabel}>Situation :</Text>
            <Text style={styles.detailValue}>{profile?.situationMatrimoniale || "Célibataire"}</Text>
          </View>
        </View>

        {/* Raccourcis & Centre de Sécurité */}
        <View style={styles.menuSection}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate("SafetyCenter")}
          >
            <Shield size={20} color={Colors.primary} />
            <Text style={styles.menuItemText}>Centre de Sécurité & Confidentialité</Text>
            <ChevronRight size={18} color={Colors.border} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={logout}>
            <LogOut size={20} color={Colors.accentDanger} />
            <Text style={[styles.menuItemText, { color: Colors.accentDanger }]}>
              Se déconnecter
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff9f5",
  },
  content: {
    padding: 20,
  },
  profileHeader: {
    alignItems: "center",
    marginVertical: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: Colors.gold,
    marginBottom: 12,
  },
  name: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  statusBadge: {
    fontSize: 12,
    color: Colors.goldDark,
    fontWeight: "700",
    textTransform: "uppercase",
    marginTop: 4,
  },
  detailsCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  detailLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  detailValue: {
    fontSize: 13,
    color: Colors.textPrimary,
    fontWeight: "700",
    flex: 1,
    textAlign: "right",
  },
  menuSection: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  menuItemText: {
    flex: 1,
    fontSize: 14,
    color: Colors.textPrimary,
    fontWeight: "600",
  },
});
