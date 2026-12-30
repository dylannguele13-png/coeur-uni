import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useAuthStore } from "../store/authStore";
import { Colors } from "../theme/theme";
import { Sparkles, MessageCircle, User } from "lucide-react-native";

// Écrans d'authentification
import { LoginScreen } from "../screens/auth/LoginScreen";
import { RegisterScreen } from "../screens/auth/RegisterScreen";
import { PermissionsOnboardingScreen } from "../screens/auth/PermissionsOnboardingScreen";

// Écrans principaux
import { DiscoverScreen } from "../screens/discover/DiscoverScreen";
import { MatchesScreen } from "../screens/matches/MatchesScreen";
import { ChatScreen } from "../screens/chat/ChatScreen";
import { ProfileScreen } from "../screens/profile/ProfileScreen";
import { SafetyCenterScreen } from "../screens/security/SafetyCenterScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: {
          backgroundColor: "#fffdfa",
          borderTopColor: Colors.borderLight,
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },
      }}
    >
      <Tab.Screen
        name="Discover"
        component={DiscoverScreen}
        options={{
          tabBarLabel: "Découvrir",
          tabBarIcon: ({ color, size }) => <Sparkles size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Matches"
        component={MatchesScreen}
        options={{
          tabBarLabel: "Messages",
          tabBarIcon: ({ color, size }) => <MessageCircle size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: "Mon Profil",
          tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const { token, hasCompletedPermissions } = useAuthStore();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!token ? (
        // Flux non authentifié
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      ) : !hasCompletedPermissions ? (
        // Flux d'onboarding des autorisations
        <Stack.Screen
          name="PermissionsOnboarding"
          component={PermissionsOnboardingScreen}
        />
      ) : (
        // Flux principal authentifié
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="Chat" component={ChatScreen} />
          <Stack.Screen name="SafetyCenter" component={SafetyCenterScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}
