import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Alert,
  Modal,
} from "react-native";
import { useAuthStore } from "../../store/authStore";
import { Colors } from "../../theme/theme";
import { Lock, Mail, HeartHandshake, Settings } from "lucide-react-native";
import { launchGoogleOAuth } from "../../config/oauth";
import {
  getEffectiveApiBaseUrl,
  setCustomApiBaseUrl,
  resetApiBaseUrl,
} from "../../api/client";

export const LoginScreen = ({ navigation }: any) => {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const login = useAuthStore((state) => state.login);
  const loginWithGoogle = useAuthStore((state) => state.loginWithGoogle);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [serverModalVisible, setServerModalVisible] = useState(false);
  const [serverUrlInput, setServerUrlInput] = useState(getEffectiveApiBaseUrl());

  const handleGoogleLogin = async () => {
    setErrorMsg("");
    setGoogleLoading(true);
    const oauthRes = await launchGoogleOAuth();
    if (oauthRes.notConfigured) {
      setGoogleLoading(false);
      Alert.alert(
        "Configuration Google Cloud requise",
        "Pour activer 'Continuer avec Google', ajoutez l'ID client OAuth Android (package com.coeuruni.app) dans Google Cloud Console puis renseignez googleAndroidClientId dans app.json.\n\nEn attendant, vous pouvez vous connecter avec votre email et mot de passe."
      );
      return;
    }
    if (oauthRes.cancelled || (!oauthRes.accessToken && !oauthRes.idToken)) {
      setGoogleLoading(false);
      if (oauthRes.error) setErrorMsg(oauthRes.error);
      return;
    }

    const result = await loginWithGoogle({
      credential: oauthRes.idToken,
      accessToken: oauthRes.accessToken,
    });
    setGoogleLoading(false);
    if (!result.success) {
      setErrorMsg(result.error || "Erreur de connexion avec Google.");
    }
  };

  const handleSaveServerUrl = async () => {
    if (!serverUrlInput.trim()) return;
    const saved = await setCustomApiBaseUrl(serverUrlInput);
    setServerUrlInput(saved);
    setServerModalVisible(false);
    Alert.alert("Serveur mis à jour", `L'application utilise désormais :\n${saved}`);
  };

  const handleResetServerUrl = async () => {
    const reset = await resetApiBaseUrl();
    setServerUrlInput(reset);
    setServerModalVisible(false);
    Alert.alert("Serveur réinitialisé", `URL par défaut :\n${reset}`);
  };

  const handleLogin = async () => {
    if (!identifier || !password) {
      setErrorMsg("Veuillez renseigner votre identifiant et votre mot de passe.");
      return;
    }

    setErrorMsg("");
    setLoading(true);
    const result = await login(identifier, password);
    setLoading(false);

    if (!result.success) {
      setErrorMsg(result.error || "Identifiants incorrects.");
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Logo & En-tête de prestige */}
        <View style={styles.header}>
          <View style={styles.logoCircle}>
            <HeartHandshake size={42} color="#ffffff" />
          </View>
          <Text style={styles.appName}>Cœurs Unis</Text>
          <Text style={styles.appTagline}>
            Agence Matrimoniale Internationale de Prestige
          </Text>
        </View>

        {/* Formulaire de connexion */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Connexion Espace Membre</Text>
          <Text style={styles.cardSubtitle}>
            Accédez à vos correspondances et découvrez de nouveaux profils certifiés.
          </Text>

          {errorMsg ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          ) : null}

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email ou Téléphone</Text>
            <View style={styles.inputWrapper}>
              <Mail size={18} color={Colors.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="ex: contact@exemple.com"
                placeholderTextColor="#bba297"
                value={identifier}
                onChangeText={setIdentifier}
                autoCapitalize="none"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Mot de passe</Text>
            <View style={styles.inputWrapper}>
              <Lock size={18} color={Colors.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Votre mot de passe confidentiel"
                placeholderTextColor="#bba297"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>
          </View>

          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.submitBtnText}>Se Connecter</Text>
            )}
          </TouchableOpacity>

          {/* Séparateur */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OU</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Bouton Google */}
          <TouchableOpacity
            style={styles.googleBtn}
            onPress={handleGoogleLogin}
            disabled={googleLoading}
          >
            {googleLoading ? (
              <ActivityIndicator size="small" color={Colors.textPrimary} />
            ) : (
              <View style={styles.googleContent}>
                <Image
                  source={{
                    uri: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Google_%22G%22_logo.svg/480px-Google_%22G%22_logo.svg.png",
                  }}
                  style={styles.googleIcon}
                />
                <Text style={styles.googleBtnText}>Continuer avec Google</Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Pas encore membre ?</Text>
            <TouchableOpacity onPress={() => navigation.navigate("Register")}>
              <Text style={styles.footerLink}> Créer un profil</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.serverConfigBtn}
            onPress={() => {
              setServerUrlInput(getEffectiveApiBaseUrl());
              setServerModalVisible(true);
            }}
          >
            <Settings size={13} color={Colors.textMuted} />
            <Text style={styles.serverConfigText}>Configurer l'adresse du serveur</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        visible={serverModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setServerModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Adresse du serveur API</Text>
            <Text style={styles.modalSubtitle}>
              Modifiez l'URL si votre PC change d'adresse IP locale ou si vous utilisez un domaine en ligne.
            </Text>
            <TextInput
              style={styles.modalInput}
              value={serverUrlInput}
              onChangeText={setServerUrlInput}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="https://coeur-uni-delta.vercel.app/api/v1"
              placeholderTextColor="#bba297"
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalSecondaryBtn}
                onPress={handleResetServerUrl}
              >
                <Text style={styles.modalSecondaryText}>Par défaut</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSecondaryBtn}
                onPress={() => setServerModalVisible(false)}
              >
                <Text style={styles.modalSecondaryText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalPrimaryBtn}
                onPress={handleSaveServerUrl}
              >
                <Text style={styles.modalPrimaryText}>Enregistrer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff8f2",
  },
  scrollContent: {
    padding: 24,
    justifyContent: "center",
    minHeight: "100%",
  },
  header: {
    alignItems: "center",
    marginBottom: 28,
  },
  logoCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colors.gold,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    marginBottom: 12,
  },
  appName: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  appTagline: {
    fontSize: 12,
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginTop: 4,
    textAlign: "center",
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 24,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  cardSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
    marginBottom: 18,
    lineHeight: 18,
  },
  errorBox: {
    backgroundColor: "#fef2f2",
    borderColor: "#f87171",
    borderWidth: 1,
    padding: 10,
    borderRadius: 8,
    marginBottom: 14,
  },
  errorText: {
    color: "#b91c1c",
    fontSize: 12,
    fontWeight: "500",
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    backgroundColor: "#fcf9f7",
    paddingHorizontal: 12,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  submitBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 10,
    shadowColor: Colors.primary,
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  submitBtnText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 14,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    marginHorizontal: 10,
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: "700",
  },
  googleBtn: {
    backgroundColor: "#ffffff",
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  googleContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  googleIcon: {
    width: 20,
    height: 20,
  },
  googleBtnText: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: "700",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 18,
  },
  footerText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  footerLink: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: "700",
  },
  serverConfigBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 14,
    paddingVertical: 4,
  },
  serverConfigText: {
    fontSize: 11,
    color: Colors.textMuted,
    textDecorationLine: "underline",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  modalSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 17,
    marginBottom: 12,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: Colors.textPrimary,
    backgroundColor: "#fcf9f7",
    marginBottom: 14,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
  },
  modalSecondaryBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalSecondaryText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  modalPrimaryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.primary,
  },
  modalPrimaryText: {
    fontSize: 12,
    color: "#ffffff",
    fontWeight: "700",
  },
});
