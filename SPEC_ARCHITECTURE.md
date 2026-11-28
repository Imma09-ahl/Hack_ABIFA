# SPÉCIFICATION D'ARCHITECTURE TECHNIQUE - BOUCLIER MOMO

---

## 1. VUE D'ENSEMBLE DU SYSTÈME

Bouclier MoMo est conçu selon une architecture **Hybrid-Edge / Offline-First** combinant :
1. Un client riche PWA (React + TypeScript + Tailwind) capable d'exécuter localement 100% de la logique critique de détection.
2. Une fonction serverless backend isolée (`/api/analyze`) assurant la communication sécurisée avec les LLM (ex: Google Gemini) sans exposer aucune clé d'API.

```mermaid
flowchart TD
    subgraph Client ["Client Navigateur / PWA (Offline-First)"]
        UI["Interface Utilisateur (React / Tailwind)"]
        OCR["OCR Local (Tesseract.js)"]
        LocalEngine["Moteur Heuristique Local (Regex & Signaux)"]
        Queue["File d'attente Hors-Ligne (IndexedDB)"]
        SW["Service Worker (Cache PWA)"]
    end

    subgraph Serverless ["Backend Serverless (/api/analyze)"]
        Gateway["Validation Payload (Zod)"]
        LLMConnector["Connecteur IA Sécurisé (Gemini / OpenAI)"]
        SafetyGate["Garde-Fou Sécurité (Pas de déclassement de Danger)"]
    end

    subgraph External ["Services Externes"]
        LLM["API Modèle de Langage (Google Gemini)"]
    end

    UI -->|"Saisie SMS / Lien"| LocalEngine
    UI -->|"Capture d'écran"| OCR
    OCR -->|"Texte extrait"| LocalEngine

    LocalEngine -->|"Verdict Local Immédiat"| UI
    LocalEngine -.->|"Si hors-ligne"| Queue

    UI -->|"Si en ligne (requête asynchrone)"| Gateway
    Gateway --> SafetyGate
    SafetyGate --> LLMConnector
    LLMConnector --> LLM
    LLM --> LLMConnector
    LLMConnector --> SafetyGate
    SafetyGate -->|"Verdict IA consolidé"| UI
```

---

## 2. MODÈLE DE DÉCISION ET RÈGLES DE FUSION (LOCAL vs IA)

L'arbitrage entre le verdict du moteur local et celui de l'IA repose sur la **matrice de sécurité stricte** suivante :

| Verdict Local | Verdict IA | Verdict Final Retenu | Règle appliquée |
|---|---|---|---|
| `danger` | `danger` | `danger` | Accord parfait. |
| `danger` | `doute` | `danger` | **Garde-fou : l'IA ne peut jamais déclasser un danger.** |
| `danger` | `nothing_suspicious` | `danger` | **Garde-fou absolu : veto du moteur local.** |
| `doute` | `danger` | `danger` | L'IA a trouvé un signal critique manqué par les regex locales. |
| `doute` | `doute` | `doute` | Confirmation d'incertitude. |
| `doute` | `nothing_suspicious` | `doute` | Principe de précaution maintenu. |
| `nothing_suspicious` | `danger` | `danger` | L'IA identifie une manipulation contextuelle fine. |
| `nothing_suspicious` | `doute` | `doute` | L'IA relève un détail troublant. |
| `nothing_suspicious` | `nothing_suspicious` | `nothing_suspicious_detected` | Aucun signal détecté. |

> [!IMPORTANT]
> **Règle d'or de sécurité** : Un signal de type `danger` émis localement est irrévocable par l'IA. Cette règle empêche toute hallucination d'un modèle d'abaisser la garde d'un utilisateur face à une arnaque connue.

---

## 3. ORGANISATION DU CODE ET CONTRATS PARTAGÉS (`src/shared/`)

Pour permettre à 3 développeurs d'avancer en parallèle sans conflit de fusion, le répertoire `src/shared/` constitue le **contrat technique gelé** :

```text
src/shared/
├── verdict.ts     -> Niveaux de verdict ('danger' | 'doute' | 'nothing_suspicious_detected') et sources
├── signals.ts     -> Catégories et sévérités des signaux de fraude Mobile Money
├── request.ts     -> Format d'une demande d'analyse unifiée (SMS, Lien, Capture)
├── response.ts    -> Format d'un résultat d'analyse, raisons et recommandations
├── queue.ts       -> Structure de persistance pour IndexedDB
├── api.ts         -> Contrat d'échanges client/serveur (ApiAnalyzeRequest, ApiAnalyzeResponse)
├── constants.ts   -> Canaux officiels béninois (*880#, *855#) et rappels obligatoires
├── schemas.ts     -> Schémas Zod garantissant la conformité stricte au runtime
└── index.ts       -> Point d'export unique
```

---

## 4. RESPONSABILITÉS DES TROIS BRANCHES GIT

Le projet sera développé sur trois branches indépendantes créées ultérieurement à partir de `main` :

### 1. Branche `feat/local-engine` (Moteur d'Analyse Local)
- **Objectif** : Développer le moteur d'analyse 100% hors-ligne.
- **Périmètre exclusif** :
  - `src/lib/heuristics/` : Règles regex pour la syntaxe SMS MTN et Moov.
  - `src/lib/detector/` : Analyseur de domaines et liens (liste blanche/noire).
  - `src/lib/engine.ts` : Fonction d'orchestration locale produisant un `AnalysisResult`.
  - `tests/local-engine/` : Tests unitaires sur corpus de SMS béninois réels.
- **Interdiction** : Ne touche ni à l'UI, ni aux fonctions d'API serverless.

### 2. Branche `feat/api-ai` (API Serverless & Raffinement IA)
- **Objectif** : Implémenter l'endpoint serverless sécurisé et l'inférence IA.
- **Périmètre exclusif** :
  - `api/analyze.ts` : Endpoint backend validant les payloads via Zod.
  - `api/ai/provider.ts` : Connecteur sécurisé LLM (Google Gemini / fallback mock).
  - `api/ai/prompts.ts` : Système de prompts spécialisés pour la détection des arnaques MoMo au Bénin.
  - `api/ai/guardrails.ts` : Validation des sorties et application de la matrice de fusion.
  - `tests/api/` : Tests de validation des contrats et simulation de timeouts.
- **Interdiction** : Ne touche ni aux composants graphiques, ni au moteur local embarqué.

### 3. Branche `feat/pwa-ui` (Interface PWA, OCR & File d'attente)
- **Objectif** : Construire l'expérience utilisateur mobile, l'OCR et la gestion hors-ligne.
- **Périmètre exclusif** :
  - `src/components/` : Composants UI (Badges verdict, Cartes d'alerte, Formulaires).
  - `src/features/` : Onglets SMS, Lien, Capture d'écran, Mode Agent, Mode Démo.
  - `src/hooks/` : Hooks de détection réseau (`useOnlineStatus`), gestion IndexedDB (`useOfflineQueue`).
  - `src/lib/ocr/` : Intégration de Tesseract.js pour le traitement d'image local.
  - `tests/ui/` : Tests des composants et des flux utilisateur.
- **Interdiction** : Ne modifie pas la logique interne du moteur local ou des prompts serveur.

---

## 5. FONCTIONNEMENT HORS-LIGNE ET STOCKAGE LOCAL

- **Service Worker** : Géré via `vite-plugin-pwa` avec stratégie `CacheFirst` pour les assets statiques et le modèle Tesseract pré-téléchargé.
- **File d'attente locale (IndexedDB)** :
  - Base locale nommée `bouclier_momo_db`.
  - ObjectStore `analysis_queue` indexé par statut (`pending`, `synced`, `failed`).
  - Permet à l'utilisateur de retrouver ses analyses récentes sans conserver de trace sur un quelconque serveur externe.

---

## 6. SÉCURITÉ ET PROTECTION DES DONNÉES

1. **Variables d'environnement** :
   - Côté client : Seules les variables préfixées par `VITE_` sont accessibles.
   - Côté serveur : `AI_API_KEY` reste confinée dans l'environnement d'exécution de la fonction serverless.
2. **Pas d'enregistrement de messages** :
   - Les requêtes reçues par l'API sont traitées en mémoire volatile et détruites sitôt la réponse renvoyée.
   - Aucun journal de serveur ne doit afficher le contenu des SMS analysés.
3. **Protection contre le déni de service** :
   - Limite de taille sur le payload JSON (max 50 Ko).
   - Timeout strict d'appel IA à 8 000 ms.

---

## 7. STRATÉGIE DE TESTS

- **Tests de contrats partagés** (`tests/shared/`) : Valident que les types, enums et schémas Zod respectent scrupuleusement la spécification.
- **Tests unitaires heuristiques** (`tests/local-engine/`) : Évaluent le taux de détection sur un banc d'essai de SMS légitimes et frauduleux.
- **Tests d'intégration API** (`tests/api/`) : Vérifient le bon formatage JSON et la gestion des cas d'erreur/timeout.
- **Tests d'accessibilité et de composants** (`tests/ui/`) : S'assurent de la lisibilité des alertes et du respect des contrastes sur mobile.
