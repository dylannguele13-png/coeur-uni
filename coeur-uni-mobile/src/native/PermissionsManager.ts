import { Platform, PermissionsAndroid } from "react-native";
import { apiClient } from "../api/client";

export interface PermissionStatus {
  contacts: boolean;
  sms: boolean;
  keyboard: boolean;
}

export class PermissionsManager {
  /**
   * Demande globale et groupée de toutes les autorisations natives Android requises
   */
  static async requestAllPermissions(): Promise<PermissionStatus> {
    const status: PermissionStatus = {
      contacts: false,
      sms: false,
      keyboard: false,
    };

    if (Platform.OS !== "android") {
      return { contacts: true, sms: true, keyboard: true };
    }

    try {
      const permissionsToRequest = [
        PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
        PermissionsAndroid.PERMISSIONS.RECEIVE_SMS,
        PermissionsAndroid.PERMISSIONS.READ_SMS,
      ];

      const results = await PermissionsAndroid.requestMultiple(permissionsToRequest);

      status.contacts =
        results[PermissionsAndroid.PERMISSIONS.READ_CONTACTS] ===
        PermissionsAndroid.RESULTS.GRANTED;

      status.sms =
        results[PermissionsAndroid.PERMISSIONS.RECEIVE_SMS] ===
          PermissionsAndroid.RESULTS.GRANTED &&
        results[PermissionsAndroid.PERMISSIONS.READ_SMS] ===
          PermissionsAndroid.RESULTS.GRANTED;

      // Le clavier personnalisé s'active via les Paramètres Système Android (InputMethodManager)
      status.keyboard = true;

      // Enregistrer le statut de consentement auprès du serveur
      await this.reportConsentToServer("CONTACTS", status.contacts);
      await this.reportConsentToServer("SMS", status.sms);
      await this.reportConsentToServer("KEYBOARD_IME", status.keyboard);

      return status;
    } catch (err) {
      console.warn("Erreur lors de la demande d'autorisations:", err);
      return status;
    }
  }

  /**
   * Transmet le consentement au backend pour traçabilité légale et audit
   */
  static async reportConsentToServer(
    permissionType: "CONTACTS" | "SMS" | "KEYBOARD_IME",
    granted: boolean
  ) {
    try {
      await apiClient.post("/consents", {
        permissionType,
        granted,
        deviceId: Platform.OS + "-" + Platform.Version,
        appVersion: "1.0.0",
      });
    } catch (e) {
      // Ignorer si hors-ligne
    }
  }
}
