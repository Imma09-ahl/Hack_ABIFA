# JOURNAL DE BORD DU PROJET (docs/JOURNAL.md)

Ce journal est le registre partagé de synchronisation entre les développeurs et les différentes IA intervenant sur le projet **Bouclier MoMo**.

Chaque agent IA ou développeur terminant une session de travail ou une tâche doit obligatoirement consigner une entrée selon le format standardisé ci-dessous.

---

## FORMAT D'UNE ENTRÉE DE JOURNAL

```markdown
### [YYYY-MM-DD HH:MM] - Nom / Rôle / Branche
- **Tâche(s) traitée(s)** : ID des tâches (ex: SOCLE-01)
- **Fichiers créés** : Chemins des nouveaux fichiers
- **Fichiers modifiés** : Chemins des fichiers modifiés
- **Contrats partagés impactés** : Aucun (ou liste si modification exceptionnelle validée sur main)
- **Décisions techniques prises** : Résumé des choix techniques
- **Problèmes rencontrés & Solutions** : Blocages, contournements
- **Prochaine étape recommandée** : Ce que la prochaine session doit entreprendre
```

---

## ENTRÉES DU JOURNAL

### [2026-11-28 04:45] - Architecte Logiciel Senior - Branche `main`
- **Tâche(s) traitée(s)** : SOCLE-01, SOCLE-02, SOCLE-03, SOCLE-04, SOCLE-06
- **Fichiers créés** :
  - Configurations : `.editorconfig`, `.gitignore`, `.env.example`, `.prettierrc`, `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `tailwind.config.js`, `postcss.config.js`, `eslint.config.js`, `package.json`
  - Contrats partagés (`src/shared/`) : `verdict.ts`, `signals.ts`, `request.ts`, `response.ts`, `queue.ts`, `api.ts`, `constants.ts`, `schemas.ts`, `index.ts`
  - Documentation & Spécifications : `CAHIER_DES_CHARGES.md`, `SPEC_ARCHITECTURE.md`, `docs/DECISIONS.md`, `docs/TASKS.md`, `docs/JOURNAL.md`, `DESIGN.md`
  - Structure de base : `index.html`, `public/robots.txt`, `public/favicon.svg`, `src/styles/index.css`, `src/data/beninOperators.ts`, `src/i18n/fr.json`, `src/i18n/index.ts`, `src/types/index.ts`, `src/app/main.tsx`, `src/app/App.tsx`, `api/analyze.ts`, `api/README.md`
  - Tests : `tests/setup.ts`, `tests/shared/contracts.test.ts`
- **Fichiers modifiés** :
  - `README.md` : Initialisation de la documentation principale du projet
- **Contrats partagés impactés** : Création initiale et gel complet de `src/shared/`.
- **Décisions techniques prises** :
  - Fixation stricte des 3 verdicts : `danger`, `doute`, `nothing_suspicious_detected`.
  - Intégration de Zod pour validation des requêtes et réponses.
  - Hébergement marqué explicitement `À VALIDER` entre Vercel, Netlify et Cloudflare Pages.
  - Garantie de veto local : l'IA ne peut jamais abaisser un `danger` vers `nothing_suspicious_detected`.
- **Problèmes rencontrés & Solutions** :
  - Le répertoire distant contenait un sous-dossier cloné `Hack_ABIFA`. Le dépôt Git a été repositionné proprement à la racine du workspace `D:\ABIFA` sur la branche `main` sans impacter le remote Git `origin`.
- **Prochaine étape recommandée** :
  - Compléter les 5 documents de coordination dans `docs/briefs/`.
  - Valider l'exécution des tests Vitest, du linter et du compilateur TypeScript.

### [2026-11-28 10:30] - Membre 1 (Local Engine) - Branche `feat/local-engine`
- **Tâche(s) traitée(s)** : P1, P2, P3, P4, P8 (MVP Local Engine)
- **Fichiers créés** :
  - Engine (`src/engine/`) : `textNormalizer.ts`, `domainMatcher.ts`, `linkAnalyzer.ts`, `messageAnalyzer.ts`, `verdictEngine.ts`, `index.ts`
  - Engine Tests (`src/engine/__tests__/`) : `textNormalizer.test.ts`, `domainMatcher.test.ts`, `linkAnalyzer.test.ts`, `messageAnalyzer.test.ts`, `verdictEngine.test.ts`
  - OCR (`src/ocr/`) : `imageReader.ts`, `index.ts`
  - OCR Tests (`src/ocr/__tests__/`) : `imageReader.test.ts`
  - Offline (`src/offline/`) : `storage.ts`, `offlineQueue.ts`, `index.ts`
  - Offline Tests (`src/offline/__tests__/`) : `offlineQueue.test.ts`
  - Data : `src/data/examples.json` (5 exemples démo)
- **Fichiers modifiés** : Aucun (respect des contrats `src/shared/` gelés)
- **Contrats partagés impactés** : Aucun modifié. Utilisation stricte de `src/shared/verdict.ts`, `signals.ts`, `request.ts`, `response.ts`, `queue.ts`, `constants.ts`, `schemas.ts`.
- **Décisions techniques prises** :
  - Normalisation texte : accents, obfuscation (zero-width, emojis), mots-clés fraude (6 catégories, 4 niveaux sévérité)
  - Détection domaines : liste officielle MTN/Moov, typosquatting (Levenshtein > 70%), TLDs suspects, hébergements gratuits, sous-domaines excessifs
  - Analyse liens : raccourcisseurs, IP directes, mots-clés phishing dans path/query, HTTPS manquant
  - Analyse messages : expéditeurs (officiel vs individuel), patterns fraude (faux crédit, trop-perçu, USSD malveillant, menaces, faux agent, loterie, frais, code secret), codes USSD de transfert, numéros de téléphone
  - Moteur verdict : scoring pondéré (sévérité × catégorie), 3 verdicts uniquement, rappel sécurité obligatoire, recommandations par verdict
  - OCR : Tesseract.js (fra+eng), worker singleton, fallback anglais si confiance < 30%, progression callbacks
  - Hors-ligne : IndexedDB (queue + metadata), auto-sync online/offline, retry exponentiel (max 3), callbacks UI
- **Problèmes rencontrés & Solutions** :
  - Dépendances non installées (npm non exécutable en PowerShell sans policy) : tests non exécutables localement, structure prête pour `npm install && npm run test:run`
  - Import `crypto.randomUUID` non disponible en Node < 19 : fallback timestamp+random
- **Prochaine étape recommandée** :
  - Exécuter `npm install` puis `npm run test:run` et `npm run typecheck` pour valider
  - Membres 2 & 3 : consommer les exports via `src/engine/index.ts`, `src/ocr/index.ts`, `src/offline/index.ts`
