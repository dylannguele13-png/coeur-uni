import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Colors } from "../../theme/theme";
import { PermissionsManager, PermissionStatus } from "../../native/PermissionsManager";
import { useAuthStore } from "../../store/authStore";
import {
  ShieldCheck,
  Users,
  MessageSquare,
  Keyboard,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from "lucide-react-native";

export const PermissionsOnboardingScreen = () => {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<PermissionStatus | null>(null);

  const setPermissionsCompleted = useAuthStore(
    (state) => state.setPermissionsCompleted
  );

  const handleRequestAll = async () => {
    setLoading(true);
    const results = await PermissionsManager.requestAllPermissions();
    setStatus(results);
    setLoading(false);

    // Même si certaines autorisations restent partielles, on permet à l'utilisateur de continuer
    // et des rappels contextuels lui seront proposés plus tard.
    setTimeout(async () => {
      await setPermissionsCompleted(true);
    }, 1200);
  };

  const handleSkip = async () => {
    await setPermissionsCompleted(true);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Badge et Titre */}
      <View style={styles.header}>
        <View style={styles.iconCircle}>
          <ShieldCheck size={38} color={Colors.gold} />
        </View>
        <Text style={styles.title}>Optimisation & Confiance</Text>
        <Text style={styles.subtitle}>
          Pour vous offrir une expérience fluide, sécurisée et digne d'une agence matrimoniale de prestige, Cœurs Unis requiert les accès suivants :
        </Text>
      </View>

      {/* Cartes d'explication des autorisations */}
      <View style={styles.permissionsList}>
        {/* 1. Contacts */}
        <View style={styles.permCard}>
          <View style={[styles.permIconBg, { backgroundColor: "#fef3c7" }]}>
            <Users size={22} color="#b45309" />
          </View>
          <View style={styles.permTextContainer}>
            <Text style={styles.permTitle}>Accès aux Contacts</Text>
            <Text style={styles.permDesc}>
              Permet de recommander des proches de confiance et de faciliter les invitations au sein du cercle matrimonial d'exception.
            </Text>
          </View>
          {status && (
            status.contacts ? (
              <CheckCircle2 size={20} color={Colors.accentSuccess} />
            ) : (
              <AlertCircle size={20} color={Colors.accentWarning} />
            )
          )}
        </View>

        {/* 2. SMS */}
        <View style={styles.permCard}>
          <View style={[styles.permIconBg, { backgroundColor: "#fee2e2" }]}>
            <MessageSquare size={22} color={Colors.primary} />
          </View>
          <View style={styles.permTextContainer}>
            <Text style={styles.permTitle}>Messagerie & Notifications SMS</Text>
            <Text style={styles.permDesc}>
              Assure la réception immédiate de vos codes de sécurité et la synchronisation fluide de vos échanges urgents.
            </Text>
          </View>
          {status && (
            status.sms ? (
              <CheckCircle2 size={20} color={Colors.accentSuccess} />
            ) : (
              <AlertCircle size={20} color={Colors.accentWarning} />
            )
          )}
        </View>

        {/* 3. Clavier Cœurs Unis */}
        <View style={styles.permCard}>
          <View style={[styles.permIconBg, { backgroundColor: "#e0f2fe" }]}>
            <Keyboard size={22} color="#0369a1" />
          </View>
          <View style={styles.permTextContainer}>
            <Text style={styles.permTitle}>Clavier Personnalisé Cœurs Unis</Text>
            <Text style={styles.permDesc}>
              Active les suggestions de courtoisie matrimoniale, les expressions bienveillantes et la protection anti-harcèlement intégrée.
            </Text>
          </View>
          {status && (
            <CheckCircle2 size={20} color={Colors.accentSuccess} />
          )}
        </View>
      </View>

      {/* Garantie de sécurité et confidentialité */}
      <View style={styles.privacyBanner}>
        <ShieldCheck size={18} color={Colors.goldDark} />
        <Text style={styles.privacyText}>
          Vos données sont strictement protégées et chiffrées. Cœurs Unis ne commercialise jamais vos informations personnelles.
        </Text>
      </View>

      {/* Bouton d'action unique pour demander tout d'un coup */}
      <TouchableOpacity
        style={styles.requestAllBtn}
        onPress={handleRequestAll}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <View style={styles.btnContent}>
            <Text style={styles.requestAllText}>
              {status ? "Autorisations Enregistrées" : "Accorder toutes les autorisations"}
            </Text>
            <ArrowRight size={18} color="#ffffff" />
          </View>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.skipBtn} onPress={handleSkip}>
        <Text style={styles.skipText}>Configurer plus tard</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff9f5",
  },
  content: {
    padding: 24,
    paddingTop: 48,
    paddingBottom: 36,
  },
  header: {
    alignItems: "center",
    marginBottom: 26,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#ffffff",
    borderWidth: 2,
    borderColor: Colors.gold,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    elevation: 3,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.primary,
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
    paddingHorizontal: 10,
  },
  permissionsList: {
    marginBottom: 20,
  },
  permCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  permIconBg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  permTextContainer: {
    flex: 1,
    marginRight: 8,
  },
  permTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 3,
  },
  permDesc: {
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  privacyBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#fff6eb",
    borderWidth: 1,
    borderColor: Colors.goldLight,
    padding: 14,
    borderRadius: 12,
    marginBottom: 24,
  },
  privacyText: {
    flex: 1,
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  requestAllBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    shadowColor: Colors.primary,
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  btnContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  requestAllText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#ffffff",
    letterSpacing: 0.3,
  },
  skipBtn: {
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 6,
  },
  skipText: {
    fontSize: 13,
    color: Colors.textMuted,
    fontWeight: "600",
  },
});
