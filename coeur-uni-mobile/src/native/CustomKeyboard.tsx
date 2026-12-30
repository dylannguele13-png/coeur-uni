import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { Colors } from "../theme/theme";
import { Heart, Sparkles, Send, ShieldAlert, Delete } from "lucide-react-native";

interface CustomKeyboardProps {
  onInsertText: (text: string) => void;
  onDelete: () => void;
  onSend: () => void;
}

const COURTESY_PHRASES = [
  "Bonjour, ravi(e) de faire votre connaissance !",
  "Votre parcours m'inspire beaucoup d'admiration.",
  "Je partage pleinement votre vision du mariage.",
  "J'apprécie particulièrement votre sensibilité.",
  "Au plaisir d'échanger plus amplement avec vous.",
];

const MATRIMONIAL_EMOJIS = ["❤️", "💍", "🌹", "✨", "🕊️", "🙏", "💐", "😊"];

export const CustomKeyboard: React.FC<CustomKeyboardProps> = ({
  onInsertText,
  onDelete,
  onSend,
}) => {
  return (
    <View style={styles.container}>
      {/* Barre d'assistance bienveillante & suggestions matrimoniales */}
      <View style={styles.courtesyBar}>
        <View style={styles.courtesyTitleRow}>
          <Sparkles size={14} color={Colors.gold} />
          <Text style={styles.courtesyTitle}>Suggestions Cœurs Unis</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {COURTESY_PHRASES.map((phrase, idx) => (
            <TouchableOpacity
              key={idx}
              style={styles.phraseChip}
              onPress={() => onInsertText(phrase)}
            >
              <Text style={styles.phraseText}>{phrase}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Rangée des emojis matrimoniaux */}
      <View style={styles.emojiRow}>
        {MATRIMONIAL_EMOJIS.map((emoji, idx) => (
          <TouchableOpacity
            key={idx}
            style={styles.emojiButton}
            onPress={() => onInsertText(emoji)}
          >
            <Text style={styles.emojiText}>{emoji}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Barre d'actions rapides : Supprimer et Envoyer */}
      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
          <Delete size={20} color={Colors.textSecondary} />
          <Text style={styles.actionButtonText}>Effacer</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.sendButton} onPress={onSend}>
          <Text style={styles.sendButtonText}>Envoyer</Text>
          <Send size={18} color="#ffffff" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff6f0",
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  courtesyBar: {
    marginBottom: 8,
  },
  courtesyTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
    paddingHorizontal: 4,
  },
  courtesyTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.goldDark,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  phraseChip: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  phraseText: {
    fontSize: 12,
    color: Colors.textPrimary,
  },
  emojiRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#ffffff",
    borderRadius: 12,
    paddingVertical: 6,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  emojiButton: {
    padding: 6,
  },
  emojiText: {
    fontSize: 20,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionButtonText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: "600",
  },
  sendButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 8,
  },
  sendButtonText: {
    fontSize: 13,
    color: "#ffffff",
    fontWeight: "700",
  },
});
