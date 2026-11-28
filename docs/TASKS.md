# TABLEAU DES TÂCHES - MVP BOUCLIER MOMO

Ce tableau recense l'ensemble des tâches prévues pour le développement du MVP.
**Statuts possibles** : `Non démarrée` | `En cours` | `Terminée` | `Bloquée`

---

## 1. SOCLE COMMUN & ARCHITECTURE (Branche `main`)

| ID | Description | Responsable | Priorité | Dépendances | Statut |
|---|---|---|---|---|---|
| **SOCLE-01** | Initialisation du projet Vite, React, TypeScript et Tailwind CSS | Architecte | P0 | Aucune | **Terminée** |
| **SOCLE-02** | Définition des contrats TypeScript partagés gelés (`src/shared/`) | Architecte | P0 | SOCLE-01 | **Terminée** |
| **SOCLE-03** | Création des schémas de validation Zod (`src/shared/schemas.ts`) | Architecte | P0 | SOCLE-02 | **Terminée** |
| **SOCLE-04** | Rédaction du cahier des charges et spécifications d'architecture | Architecte | P0 | SOCLE-02 | **Terminée** |
| **SOCLE-05** | Création des briefs, message de lancement et test de compréhension | Architecte | P0 | SOCLE-04 | **En cours** |
| **SOCLE-06** | Configuration du linter, formateur, tests Vitest et scripts npm | Architecte | P0 | SOCLE-01 | **Terminée** |

---

## 2. MODULE MOTEUR LOCAL HORS-LIGNE (Branche `feat/local-engine`)

| ID | Description | Responsable | Priorité | Dépendances | Statut |
|---|---|---|---|---|---|
| **ENG-01** | Création de la base de signatures regex pour SMS MTN Bénin | Dev Local | P1 | SOCLE-02 | Non démarrée |
| **ENG-02** | Création de la base de signatures regex pour SMS Moov Money Bénin | Dev Local | P1 | SOCLE-02 | Non démarrée |
| **ENG-03** | Implémentation du détecteur de numéros d'expéditeurs suspects | Dev Local | P1 | ENG-01, ENG-02 | Non démarrée |
| **ENG-04** | Implémentation de l'analyseur de liens (liste blanche/noire de domaines) | Dev Local | P1 | SOCLE-02 | Non démarrée |
| **ENG-05** | Moteur de détection des tentatives de manipulation psychologique (urgence, gains) | Dev Local | P2 | ENG-01 | Non démarrée |
| **ENG-06** | Fonction centrale d'orchestration locale produisant l'objet `AnalysisResult` | Dev Local | P1 | ENG-01, ENG-04 | Non démarrée |
| **ENG-07** | Banc de tests unitaires avec corpus de 30 SMS réels béninois (Vitest) | Dev Local | P1 | ENG-06 | Non démarrée |

---

## 3. MODULE API SERVERLESS & INFÉRENCE IA (Branche `feat/api-ai`)

| ID | Description | Responsable | Priorité | Dépendances | Statut |
|---|---|---|---|---|---|
| **API-01** | Création de la fonction serverless `/api/analyze` avec validation Zod | Dev API/IA | P1 | SOCLE-02, SOCLE-03 | Non démarrée |
| **API-02** | Conception des prompts spécialisés pour la détection d'arnaques MoMo Bénin | Dev API/IA | P1 | API-01 | Non démarrée |
| **API-03** | Intégration du client SDK LLM (Google Gemini avec fallback mock) | Dev API/IA | P1 | API-01 | Non démarrée |
| **API-04** | Implémentation du garde-fou strict empêchant le déclassement de `danger` | Dev API/IA | P0 | API-03, SOCLE-02 | Non démarrée |
| **API-05** | Gestion des timeouts (8s) et retours d'erreurs standardisés `ApiErrorResponse` | Dev API/IA | P1 | API-01 | Non démarrée |
| **API-06** | Tests d'intégration automatisés de l'API avec payloads valides et invalides | Dev API/IA | P1 | API-04, API-05 | Non démarrée |

---

## 4. MODULE INTERFACE PWA, OCR & OFFLINE (Branche `feat/pwa-ui`)

| ID | Description | Responsable | Priorité | Dépendances | Statut |
|---|---|---|---|---|---|
| **UI-01** | Mise en place des composants de design de base (Cartes, Badges, Alertes, Boutons) | Dev UI/PWA | P1 | SOCLE-01 | Non démarrée |
| **UI-02** | Écran d'accueil avec onglets de vérification : SMS, Lien, Capture d'écran | Dev UI/PWA | P1 | UI-01 | Non démarrée |
| **UI-03** | Affichage interactif du résultat d'analyse selon les 3 verdicts visuels | Dev UI/PWA | P1 | UI-01, SOCLE-02 | Non démarrée |
| **UI-04** | Intégration de Tesseract.js pour l'OCR local des captures d'écran | Dev UI/PWA | P2 | UI-02 | Non démarrée |
| **UI-05** | Implémentation du stockage IndexedDB pour la file d'attente hors-ligne | Dev UI/PWA | P1 | SOCLE-02 | Non démarrée |
| **UI-06** | Mode Agent Marchand / Vendeur avec checklist de sécurité renforcée | Dev UI/PWA | P2 | UI-03 | Non démarrée |
| **UI-07** | Mode Démo de secours avec exemples types préchargés | Dev UI/PWA | P2 | UI-03 | Non démarrée |
| **UI-08** | Configuration complète PWA (manifest, service worker, installation sur écran d'accueil) | Dev UI/PWA | P1 | SOCLE-01 | Non démarrée |
| **UI-09** | Tests de composants React et validation d'accessibilité mobile (a11y) | Dev UI/PWA | P2 | UI-03, UI-08 | Non démarrée |
