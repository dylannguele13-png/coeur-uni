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
} from "react-native";
import { useAuthStore } from "../../store/authStore";
import { Colors } from "../../theme/theme";
import { Lock, Mail, User, Phone, MapPin, Briefcase } from "lucide-react-native";
import { launchGoogleOAuth } from "../../config/oauth";

export const RegisterScreen = ({ navigation }: any) => {
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [password, setPassword] = useState("");
  const [ville, setVille] = useState("");
  const [pays, setPays] = useState("");
  const [profession, setProfession] = useState("");
  const [age, setAge] = useState("");
  const [bio, setBio] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const register = useAuthStore((state) => state.register);
  const loginWithGoogle = useAuthStore((state) => state.loginWithGoogle);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleRegister = async () => {
    setErrorMsg("");
    setGoogleLoading(true);
    const oauthRes = await launchGoogleOAuth();
    if (oauthRes.notConfigured) {
      setGoogleLoading(false);
      Alert.alert(
        "Configuration Google Cloud requise",
        "Pour activer 'S'inscrire avec Google', ajoutez l'ID client OAuth Android (package com.coeuruni.app) dans Google Cloud Console puis renseignez googleAndroidClientId dans app.json.\n\nEn attendant, vous pouvez créer votre compte avec le formulaire ci-dessus."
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
      setErrorMsg(result.error || "Erreur inscription avec Google.");
    }
  };

  const handleRegister = async () => {
    if (!nom || !prenom || !email || !password) {
      setErrorMsg("Veuillez renseigner au moins votre nom, prénom, email et mot de passe.");
      return;
    }

    setErrorMsg("");
    setLoading(true);

    const result = await register({
      nom,
      prenom,
      email,
      telephone,
      password,
      ville,
      pays,
      profession,
      age: age ? parseInt(age, 10) : undefined,
      bio,
    });

    setLoading(false);

    if (!result.success) {
      setErrorMsg(result.error || "Erreur lors de l'inscription.");
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          <Text style={styles.title}>Fiche d'Adhésion Membre</Text>
          <Text style={styles.subtitle}>
            Rejoignez notre cercle matrimonial d'exception en quelques étapes.
          </Text>

          {errorMsg ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          ) : null}

          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.label}>Nom *</Text>
              <TextInput
                style={styles.input}
                value={nom}
                onChangeText={setNom}
                placeholder="Votre nom"
                placeholderTextColor="#bba297"
              />
            </View>
            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.label}>Prénom *</Text>
              <TextInput
                style={styles.input}
                value={prenom}
                onChangeText={setPrenom}
                placeholder="Votre prénom"
                placeholderTextColor="#bba297"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Adresse Email *</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="ex: membre@prestige.com"
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#bba297"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Téléphone / WhatsApp</Text>
            <TextInput
              style={styles.input}
              value={telephone}
              onChangeText={setTelephone}
              placeholder="+33 6 12 34 56 78"
              keyboardType="phone-pad"
              placeholderTextColor="#bba297"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Mot de passe sécurisé *</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Minimum 6 caractères"
              secureTextEntry
              placeholderTextColor="#bba297"
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.label}>Ville</Text>
              <TextInput
                style={styles.input}
                value={ville}
                onChangeText={setVille}
                placeholder="Paris, Bruxelles..."
                placeholderTextColor="#bba297"
              />
            </View>
            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.label}>Pays</Text>
              <TextInput
                style={styles.input}
                value={pays}
                onChangeText={setPays}
                placeholder="France, Belgique..."
                placeholderTextColor="#bba297"
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 2, marginRight: 8 }]}>
              <Text style={styles.label}>Profession</Text>
              <TextInput
                style={styles.input}
                value={profession}
                onChangeText={setProfession}
                placeholder="Votre activité"
                placeholderTextColor="#bba297"
              />
            </View>
            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.label}>Âge</Text>
              <TextInput
                style={styles.input}
                value={age}
                onChangeText={setAge}
                placeholder="ex: 45"
                keyboardType="numeric"
                placeholderTextColor="#bba297"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Quelques mots sur vos aspirations</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={bio}
              onChangeText={setBio}
              placeholder="Votre vision du couple, de la vie à deux..."
              multiline
              numberOfLines={3}
              placeholderTextColor="#bba297"
            />
          </View>

          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.submitBtnText}>Valider mon Inscription</Text>
            )}
          </TouchableOpacity>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OU</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={styles.googleBtn}
            onPress={handleGoogleRegister}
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
                <Text style={styles.googleBtnText}>S'inscrire avec Google</Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Déjà inscrit ?</Text>
            <TouchableOpacity onPress={() => navigation.navigate("Login")}>
              <Text style={styles.footerLink}> Se connecter</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff8f2",
  },
  scrollContent: {
    padding: 20,
    paddingVertical: 32,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.primary,
  },
  subtitle: {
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
  row: {
    flexDirection: "row",
  },
  inputGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textPrimary,
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    backgroundColor: "#fcf9f7",
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: Colors.textPrimary,
  },
  textArea: {
    height: 70,
    textAlignVertical: "top",
  },
  submitBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 10,
  },
  submitBtnText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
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
    marginTop: 16,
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
});
