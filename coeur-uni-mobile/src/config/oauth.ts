import { Linking } from "react-native";
import Constants from "expo-constants";

export const GOOGLE_WEB_CLIENT_ID =
  "574016516249-be9dcljs5j3i17o3ffa8biqmqnhc2mn0.apps.googleusercontent.com";

export const GOOGLE_ANDROID_CLIENT_ID =
  (Constants.expoConfig?.extra?.googleAndroidClientId as string | undefined) || "";

export const GOOGLE_REDIRECT_URI = "com.coeuruni.app:/oauth2redirect";

export interface GoogleOAuthResult {
  cancelled?: boolean;
  notConfigured?: boolean;
  accessToken?: string;
  idToken?: string;
  error?: string;
}

/**
 * Lance le flux Google OAuth 2.0 dans le navigateur système et écoute le retour sur com.coeuruni.app:/oauth2redirect.
 */
export async function launchGoogleOAuth(): Promise<GoogleOAuthResult> {
  if (!GOOGLE_ANDROID_CLIENT_ID) {
    return {
      notConfigured: true,
      error:
        "L'ID client OAuth Android Google n'est pas encore renseigné. Ajoutez-le dans Google Cloud Console puis dans app.json (extra.googleAndroidClientId).",
    };
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (res: GoogleOAuthResult) => {
      if (settled) return;
      settled = true;
      sub.remove();
      clearTimeout(timer);
      resolve(res);
    };

    const sub = Linking.addEventListener("url", ({ url }) => {
      if (!url || !url.startsWith(GOOGLE_REDIRECT_URI)) return;
      const fragment = url.split("#")[1] || url.split("?")[1] || "";
      const params = new URLSearchParams(fragment);
      const accessToken = params.get("access_token") || undefined;
      const idToken = params.get("id_token") || undefined;
      const error = params.get("error") || undefined;

      if (error) {
        finish({ error: `Google OAuth refusé : ${error}` });
      } else if (accessToken || idToken) {
        finish({ accessToken, idToken });
      } else {
        finish({ cancelled: true });
      }
    });

    const timer = setTimeout(() => {
      finish({ cancelled: true, error: "Délai d'authentification Google dépassé." });
    }, 120000);

    const authUrl =
      "https://accounts.google.com/o/oauth2/v2/auth?" +
      new URLSearchParams({
        client_id: GOOGLE_ANDROID_CLIENT_ID,
        redirect_uri: GOOGLE_REDIRECT_URI,
        response_type: "token",
        scope: "openid email profile",
        prompt: "select_account",
      }).toString();

    Linking.openURL(authUrl).catch((err) => {
      finish({ error: err?.message || "Impossible d'ouvrir la page Google." });
    });
  });
}
