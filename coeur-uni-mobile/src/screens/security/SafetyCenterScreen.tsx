import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { Header } from "../../components/Header";
import { Colors } from "../../theme/theme";
import { ShieldCheck, Lock, AlertTriangle, EyeOff, FileText } from "lucide-react-native";

export const SafetyCenterScreen = () => {
  return (
    <View style={styles.container}>
      <Header title="Centre de Sécurité" subtitle="Gouvernance & Protection" />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.banner}>
          <ShieldCheck size={32} color={Colors.gold} />
          <Text style={styles.bannerTitle}>Engagement Éthique Cœurs Unis</Text>
          <Text style={styles.bannerDesc}>
            Votre sécurité matrimoniale et la protection absolue de votre vie privée constituent notre priorité fondatrice.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Règles de Protection</Text>

        <View style={styles.card}>
          <View style={styles.ruleItem}>
            <Lock size={20} color={Colors.primary} style={styles.ruleIcon} />
            <View style={styles.ruleTextContainer}>
              <Text style={styles.ruleHeading}>Chiffrement des Échanges</Text>
              <Text style={styles.ruleDesc}>
                Tous les messages échangés sur la plateforme sont protégés contre tout accès non autorisé.
              </Text>
            </View>
          </View>

          <View style={styles.ruleItem}>
            <AlertTriangle size={20} color={Colors.accentWarning} style={styles.ruleIcon} />
            <View style={styles.ruleTextContainer}>
              <Text style={styles.ruleHeading}>Détection des Fraudes & Escroqueries</Text>
              <Text style={styles.ruleDesc}>
                Ne versez jamais d'argent à un membre rencontré en ligne. Tout signalement d'anomalie financière entraîne la suspension immédiate du compte incriminé.
              </Text>
            </View>
          </View>

          <View style={styles.ruleItem}>
            <EyeOff size={20} color={Colors.goldDark} style={styles.ruleIcon} />
            <View style={styles.ruleTextContainer}>
              <Text style={styles.ruleHeading}>Contrôle de vos Autorisations</Text>
              <Text style={styles.ruleDesc}>
                Vous conservez à tout moment la maîtrise des autorisations accordées (Contacts, SMS, Clavier). Vos frappes sur les applications tierces ne sont jamais enregistrées.
              </Text>
            </View>
          </View>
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
  banner: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: Colors.gold,
    marginBottom: 24,
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.primary,
    marginTop: 10,
  },
  bannerDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 18,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
  },
  ruleItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  ruleIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  ruleTextContainer: {
    flex: 1,
  },
  ruleHeading: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  ruleDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 17,
  },
});
