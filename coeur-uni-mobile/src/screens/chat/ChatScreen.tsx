import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Modal,
  Alert,
} from "react-native";
import { apiClient } from "../../api/client";
import { useAuthStore } from "../../store/authStore";
import { Colors } from "../../theme/theme";
import { CustomKeyboard } from "../../native/CustomKeyboard";
import {
  Send,
  Keyboard as KeyboardIcon,
  ShieldAlert,
  ArrowLeft,
  Lock,
} from "lucide-react-native";

export const ChatScreen = ({ route, navigation }: any) => {
  const { conversationId, partner } = route.params;
  const currentUserId = useAuthStore((state) => state.user?.id);

  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(true);
  const [showCustomKeyboard, setShowCustomKeyboard] = useState(false);
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [reportReason, setReportReason] = useState("");

  const flatListRef = useRef<FlatList>(null);

  const fetchMessages = async () => {
    try {
      const res = await apiClient.get(`/messages?conversationId=${conversationId}`);
      if (res.data.success) {
        setMessages(res.data.messages || []);
      }
    } catch (err) {
      console.warn("Erreur chargement messages:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 4000); // Polling fluide
    return () => clearInterval(interval);
  }, [conversationId]);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;
    const textToSend = inputText.trim();
    setInputText("");

    try {
      const res = await apiClient.post("/messages", {
        conversationId,
        content: textToSend,
      });
      if (res.data.success) {
        setMessages((prev) => [...prev, res.data.message]);
        flatListRef.current?.scrollToEnd({ animated: true });
      }
    } catch (err) {
      Alert.alert("Erreur", "Impossible d'envoyer le message.");
    }
  };

  const handleReport = async () => {
    if (!reportReason.trim()) return;
    try {
      await apiClient.post("/reports", {
        reportedUserId: partner.userId,
        reason: reportReason,
        details: `Signalement émis depuis la conversation #${conversationId}`,
      });
      setReportModalVisible(false);
      Alert.alert(
        "Signalement Enregistré",
        "Notre équipe examinera cet échange dans les plus brefs délais."
      );
    } catch (e) {
      Alert.alert("Erreur", "Échec lors de l'envoi du signalement.");
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Barre supérieure de conversation */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={22} color={Colors.textPrimary} />
        </TouchableOpacity>

        <View style={styles.partnerInfo}>
          <Text style={styles.partnerName}>
            {partner.prenom} {partner.nom}
          </Text>
          <View style={styles.encryptionIndicator}>
            <Lock size={10} color={Colors.goldDark} />
            <Text style={styles.encryptionText}>Échange chiffré & sécurisé</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.reportBtn}
          onPress={() => setReportModalVisible(true)}
        >
          <ShieldAlert size={20} color={Colors.accentWarning} />
        </TouchableOpacity>
      </View>

      {/* Liste des messages */}
      {loading ? (
        <View style={styles.loadingArea}>
          <ActivityIndicator size="small" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.messageList}
          renderItem={({ item }) => {
            const isMe = item.senderId === currentUserId;
            return (
              <View
                style={[
                  styles.messageBubble,
                  isMe ? styles.myBubble : styles.partnerBubble,
                ]}
              >
                <Text style={[styles.messageText, isMe ? styles.myText : styles.partnerText]}>
                  {item.content}
                </Text>
              </View>
            );
          }}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />
      )}

      {/* Zone de saisie */}
      <View style={styles.inputArea}>
        <TouchableOpacity
          style={[styles.keyboardToggle, showCustomKeyboard && styles.keyboardToggleActive]}
          onPress={() => setShowCustomKeyboard(!showCustomKeyboard)}
        >
          <KeyboardIcon
            size={22}
            color={showCustomKeyboard ? Colors.primary : Colors.textSecondary}
          />
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="Rédigez un message courtois..."
          placeholderTextColor="#bba297"
          value={inputText}
          onChangeText={setInputText}
          multiline
        />

        <TouchableOpacity style={styles.sendBtn} onPress={handleSendMessage}>
          <Send size={18} color="#ffffff" />
        </TouchableOpacity>
      </View>

      {/* Clavier personnalisé Cœurs Unis */}
      {showCustomKeyboard && (
        <CustomKeyboard
          onInsertText={(text) => setInputText((prev) => prev + (prev ? " " : "") + text)}
          onDelete={() => setInputText((prev) => prev.slice(0, -1))}
          onSend={handleSendMessage}
        />
      )}

      {/* Modal de Signalement Sécurisé */}
      <Modal
        visible={reportModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setReportModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalHeading}>Signaler un comportement</Text>
            <Text style={styles.modalSub}>
              Cœurs Unis veille rigoureusement à la bienséance et à la sécurité de ses membres.
            </Text>

            <TextInput
              style={styles.reportInput}
              placeholder="Décrivez la nature de l'incident (propos déplacés, tentative d'escroquerie, etc.)"
              value={reportReason}
              onChangeText={setReportReason}
              multiline
              numberOfLines={4}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setReportModalVisible(false)}
              >
                <Text style={styles.cancelText}>Annuler</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.confirmReportBtn} onPress={handleReport}>
                <Text style={styles.confirmReportText}>Transmettre à la Modération</Text>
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
    backgroundColor: "#fff9f5",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  backBtn: {
    padding: 6,
    marginRight: 8,
  },
  partnerInfo: {
    flex: 1,
  },
  partnerName: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  encryptionIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  encryptionText: {
    fontSize: 10,
    color: Colors.goldDark,
    fontWeight: "600",
  },
  reportBtn: {
    padding: 8,
  },
  loadingArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  messageList: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  messageBubble: {
    maxWidth: "80%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    marginBottom: 8,
  },
  myBubble: {
    alignSelf: "flex-end",
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  partnerBubble: {
    alignSelf: "flex-start",
    backgroundColor: "#ffffff",
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  myText: {
    color: "#ffffff",
  },
  partnerText: {
    color: Colors.textPrimary,
  },
  inputArea: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  keyboardToggle: {
    padding: 8,
    borderRadius: 8,
  },
  keyboardToggleActive: {
    backgroundColor: "#fee2e2",
  },
  input: {
    flex: 1,
    maxHeight: 100,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 24,
  },
  modalBox: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 22,
  },
  modalHeading: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.primary,
  },
  modalSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginVertical: 8,
    lineHeight: 18,
  },
  reportInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 13,
    height: 90,
    textAlignVertical: "top",
    marginVertical: 12,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
  },
  cancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  cancelText: {
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  confirmReportBtn: {
    backgroundColor: Colors.accentDanger,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  confirmReportText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 13,
  },
});
