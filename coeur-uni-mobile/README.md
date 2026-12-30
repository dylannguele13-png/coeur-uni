# Cœurs Unis Mobile — Application Native React Native

Application mobile native officielle de **Cœurs Unis**, Agence Matrimoniale Internationale de Prestige.

---

## Fonctionnalités Principales

1. **Découverte & Matching (Swipe) :**
   - Cartes de profil fluides avec photos certifiées, statut matrimonial, profession, lieu de résidence et vision de vie de couple.
   - Interactions : *J'aime* (Like), *Passer* (Pass), et *Coup de Cœur* (Superlike).
   - Détection instantanée des correspondances mutuelles (*Match*) avec ouverture de dialogue.

2. **Messagerie Instantanée Sécurisée :**
   - Échanges directs en tête-à-tête entre membres correspondants.
   - Protection et chiffrement au repos dans la base PostgreSQL (`schéma coeur_uni`).
   - Signalement direct d'abus ou de comportement suspect en un clic vers la modération.

3. **Clavier Personnalisé Cœurs Unis :**
   - Suggestions de formulations et courtoisies matrimoniales bienveillantes.
   - Emojis matrimoniaux exclusifs (bague, cœur, rose, colombe, etc.).
   - Protection de la vie privée intégrée : aucune collecte intrusive sur les applications tierces ou champs sensibles.

4. **Gestion des Autorisations Natives Android :**
   - Parcours d'onboarding unifié présentant clairement les finalités de chaque accès (Contacts, SMS, Clavier).
   - Demande groupée des autorisations au moment opportun.
   - Enregistrement horodaté du consentement utilisateur pour une gouvernance irréprochable.

5. **Espace d'Administration & Modération :**
   - Console de supervision connectée à `/api/v1/admin/moderation`.
   - Recherche par motifs ou séquences de caractères dans les messages signalés pour détecter le spam, les tentatives de fraude financière ou les propos abusifs.
   - Suspension ou réactivation des comptes avec traçabilité d'audit.

---

## Démarrage Rapide

### Prérequis
- Node.js 18+ ou 20+
- Expo CLI (`npm install -g expo-cli`)
- Simulateur Android ou appareil physique connecté en mode débogage USB

### Installation des Dépendances
```bash
cd C:\PROJET\coeur-uni\coeur-uni-mobile
npm install
```

### Lancement de l'Application
```bash
npx expo start
```
- Appuyez sur `a` dans le terminal pour lancer directement sur votre émulateur Android.

---

## Configuration Réseau & Backend
Le client API dans `src/api/client.ts` pointe par défaut sur :
* `http://10.0.2.2:3000/api/v1` (pour émulateur Android)
* Ou l'URL publique de production Next.js.
