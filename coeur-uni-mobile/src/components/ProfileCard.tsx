import React from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import { CandidateProfile } from "../store/matchStore";
import { Colors } from "../theme/theme";
import {
  MapPin,
  Briefcase,
  Users,
  CheckCircle2,
  Heart,
  X,
  Star,
  Info,
} from "lucide-react-native";

const { width, height } = Dimensions.get("window");

interface ProfileCardProps {
  profile: CandidateProfile;
  onLike: () => void;
  onPass: () => void;
  onSuperlike: () => void;
  onDetails?: () => void;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({
  profile,
  onLike,
  onPass,
  onSuperlike,
  onDetails,
}) => {
  const imageUrl =
    profile.photoPrincipale ||
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80";

  return (
    <View style={styles.cardContainer}>
      {/* Image de profil plein cadre */}
      <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />

      {/* Dégradé simulé et informations */}
      <View style={styles.overlay}>
        <View style={styles.headerInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>
              {profile.prenom} {profile.nom}
            </Text>
            {profile.age && <Text style={styles.age}>, {profile.age} ans</Text>}
            <CheckCircle2 size={18} color={Colors.gold} style={styles.verifiedIcon} />
          </View>

          {profile.profession ? (
            <View style={styles.infoRow}>
              <Briefcase size={14} color="#f4e4cd" />
              <Text style={styles.subInfo}>{profile.profession}</Text>
            </View>
          ) : null}

          {profile.ville || profile.pays ? (
            <View style={styles.infoRow}>
              <MapPin size={14} color="#f4e4cd" />
              <Text style={styles.subInfo}>
                {[profile.ville, profile.pays].filter(Boolean).join(", ")}
              </Text>
            </View>
          ) : null}

          {profile.situationMatrimoniale ? (
            <View style={styles.infoRow}>
              <Users size={14} color="#f4e4cd" />
              <Text style={styles.subInfo}>{profile.situationMatrimoniale}</Text>
            </View>
          ) : null}

          {profile.bio ? (
            <Text style={styles.bio} numberOfLines={3}>
              "{profile.bio}"
            </Text>
          ) : null}
        </View>

        {/* Boutons d'interaction de swipe */}
        <View style={styles.actionButtonsRow}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.passBtn]}
            onPress={onPass}
            activeOpacity={0.8}
          >
            <X size={28} color={Colors.passRed} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.superlikeBtn]}
            onPress={onSuperlike}
            activeOpacity={0.8}
          >
            <Star size={24} color={Colors.superlikeBlue} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.likeBtn]}
            onPress={onLike}
            activeOpacity={0.8}
          >
            <Heart size={30} color={Colors.likeGreen} fill={Colors.likeGreen} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    width: width - 24,
    height: height * 0.72,
    borderRadius: 24,
    backgroundColor: "#ffffff",
    overflow: "hidden",
    alignSelf: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  overlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: "rgba(30, 15, 10, 0.78)",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerInfo: {
    marginBottom: 16,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginBottom: 6,
  },
  name: {
    fontSize: 22,
    fontWeight: "800",
    color: "#ffffff",
    letterSpacing: 0.3,
  },
  age: {
    fontSize: 20,
    fontWeight: "400",
    color: "#f5e8df",
  },
  verifiedIcon: {
    marginLeft: 6,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  subInfo: {
    fontSize: 13,
    color: "#f4e4cd",
    fontWeight: "500",
  },
  bio: {
    fontSize: 13,
    color: "#ffffff",
    marginTop: 8,
    fontStyle: "italic",
    lineHeight: 18,
  },
  actionButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    paddingTop: 8,
  },
  actionBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  passBtn: {
    borderWidth: 2,
    borderColor: "#fee2e2",
  },
  superlikeBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: "#dbeafe",
  },
  likeBtn: {
    width: 66,
    height: 66,
    borderRadius: 33,
    borderWidth: 2,
    borderColor: "#dcfce7",
  },
});
