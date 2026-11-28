# BOUCLIER MOMO (BÉNIN)
> **Système Préventif et Détection des Arnaques Mobile Money (MTN & Moov Bénin)**

---

## 1. PRÉSENTATION ET OBJECTIF

**Bouclier MoMo** est une application web progressive (PWA) conçue pour le contexte béninois afin d'aider les particuliers, commerçants et agents marchands à vérifier instantanément si un **SMS**, un **lien** ou une **capture d'écran** de reçu Mobile Money est frauduleux avant d'envoyer de l'argent ou de remettre du cash physique.

### Les 3 Niveaux de Verdict (Stricts et Immuables)
1. 🔴 `danger` : Fraude manifeste ou forte présomption d'arnaque (usurpation d'identité, faux crédit, incitation USSD suspecte).
2. 🟡 `doute` : Incohérences, formulation atypique ou expéditeur non certifié nécessitant une vérification approfondie.
3. 🟢 `nothing_suspicious_detected` : Aucun signal connu d'arnaque détecté, **sans pour autant certifier la transaction**.

> [!IMPORTANT]
> **RÈGLE FONDAMENTALE DE SÉCURITÉ** : Bouclier MoMo est un outil préventif d'aide à la décision. Il ne certifie ni ne valide aucun transfert. **Vérifiez toujours votre solde réel via le code officiel de votre opérateur : `*880#` (MTN Bénin) ou `*855#` (Moov Bénin).**

---

## 2. PRINCIPES ARCHITECTURAUX

- **100% Fonctionnel Hors-Ligne (Offline-First)** : Le moteur heuristique local analyse immédiatement les syntaxes et expéditeurs sans accès Internet.
- **L'IA affine, elle ne remplace pas** : L'IA côté serveur apporte une analyse sémantique approfondie, mais **ne peut jamais déclasser un verdict local `danger`**.
- **Zéro conservation de données (Privacy by Design)** : Aucun SMS, lien, capture d'écran ni numéro de téléphone n'est stocké sur serveur.
- **Isolation des clés API** : Les secrets tiers (Google Gemini, OpenAI) restent confinés dans les fonctions serverless (`/api/analyze`) et ne transitent jamais vers le navigateur.
- **Langage clair** : Interface en français simple, accessible et adaptée aux smartphones Android.

---

## 3. TECHNOLOGIES EMPLOYÉES

- **Langage** : TypeScript (mode strict).
- **Frontend** : React 18, Vite.
- **Style** : Tailwind CSS v3.
- **PWA & Offline** : `vite-plugin-pwa`, Service Workers, IndexedDB.
- **OCR Local** : Tesseract.js (traitement d'image local dans le navigateur).
- **Validation** : Zod (contrats d'échanges et validation d'inférence LLM).
- **Tests** : Vitest.
- **Qualité de code** : ESLint 9, Prettier.
- **Gestionnaire de paquets** : npm.

---

## 4. STRUCTURE DU PROJET

```text
bouclier-momo/
├── public/                # Assets statiques, manifest PWA, robots.txt, icônes
├── src/
│   ├── app/               # Entrée applicative React (main.tsx, App.tsx)
│   ├── components/        # Composants graphiques réutilisables
│   ├── features/          # Modules fonctionnels (SMS, Lien, Capture OCR, Mode Agent)
│   ├── hooks/             # Hooks React (statut réseau, file d'attente offline)
│   ├── i18n/              # Textes et traductions en français simple
│   ├── lib/               # Moteurs analytiques (heuristiques locales, OCR)
│   ├── data/              # Données de référence (opérateurs MTN & Moov Bénin)
│   ├── shared/            # ⚠️ CONTRATS PARTAGÉS GELÉS (Types, Enums, Zod schemas)
│   ├── styles/            # Feuille de style Tailwind CSS
│   └── types/             # Types TypeScript transversaux
├── api/                   # Fonctions serverless sécurisées (/api/analyze)
├── docs/
│   ├── briefs/            # Briefs détaillés pour chaque développeur et son IA
│   │   ├── MESSAGE_DE_LANCEMENT.md
│   │   ├── TEST_COMPREHENSION.md
│   │   ├── BRIEF_LOCAL_ENGINE.md
│   │   ├── BRIEF_API_AI.md
│   │   └── BRIEF_PWA_UI.md
│   ├── DECISIONS.md       # Registre des décisions d'architecture (ADR)
│   ├── TASKS.md           # Tableau de répartition des tâches
│   ├── JOURNAL.md         # Journal de bord commun pour la synchronisation
│   └── SPEC_ARCHITECTURE.md
├── tests/                 # Tests automatisés (Vitest)
├── index.html             # Entrée HTML principale
├── DESIGN.md              # Charte graphique et système de design
├── CAHIER_DES_CHARGES.md  # Spécifications fonctionnelles P1 à P8
└── README.md
```

---

## 5. INSTALLATION ET COMMANDES

### Prérequis
- Node.js (version 20+ ou LTS)
- npm (version 10+)

### Installation des dépendances
```bash
npm install
```

### Commandes disponibles
| Commande | Action |
|---|---|
| `npm run dev` | Lance le serveur de développement Vite local |
| `npm run build` | Compile TypeScript et assemble l'application pour la production |
| `npm run preview` | Prévisualise la version de production assemblée |
| `npm run test` | Lance Vitest en mode interactif |
| `npm run test:run` | Exécute l'ensemble des tests une seule fois |
| `npm run typecheck` | Vérifie le typage strict TypeScript sans émettre de fichiers |
| `npm run lint` | Lance ESLint pour valider la qualité du code |
| `npm run format:check`| Vérifie le respect du formatage Prettier |
| `npm run format` | Applique le formatage Prettier sur tous les fichiers |

---

## 6. GESTION GIT & ORGANISATION DES BRANCHES

### Règle des trois branches de développement
Le projet est architecturé pour permettre à 3 développeurs d'avancer en parallèle avec leur propre assistant IA sans collision :

1. `feat/local-engine` : Moteur heuristique local hors-ligne (syntaxe SMS MTN/Moov, analyse de domaines).
2. `feat/api-ai` : Inférence IA sécurisée, prompts Bénin, garde-fou et endpoint serverless.
3. `feat/pwa-ui` : Interface mobile PWA, OCR local Tesseract, file d'attente IndexedDB et mode agent.

### Conventions de commits
Chaque commit doit respecter le format conventionnel :
- `feat(local): implémentation des regex SMS MTN Bénin`
- `feat(api): ajout du garde-fou empêchant le déclassement de danger`
- `feat(ui): création du badge de verdict tri-états`
- `fix(local): correction du parsing des numéros à 10 chiffres`
- `fix(api): gestion du timeout d'inférence LLM`
- `docs(decisions): justification de l'ajout de la dépendance idb`
- `test(shared): ajout des tests de validation Zod`

> [!CAUTION]
> **RÈGLE D'OR** : Le dossier `src/shared/` est un contrat gelé. Toute modification doit faire l'objet d'un accord préalable documenté dans `docs/DECISIONS.md` et être commitée directement sur `main`.
