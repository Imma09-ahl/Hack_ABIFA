# REGISTRE DES DÉCISIONS TECHNIQUES (DECISIONS.md)

Ce document consigne l'ensemble des décisions d'architecture, les choix technologiques et les règles de gouvernance du projet **Bouclier MoMo**.

---

## STATUT DE CE DOCUMENT
- **Dernière mise à jour** : Initialisation du socle commun sur `main`.
- **Règle absolue** : Aucune dépendance ni modification des contrats partagés ne peut être effectuée sans mise à jour préalable de ce registre.

---

## 1. DÉCISIONS TECHNOLOGIQUES RETENUES

### ADR-001 : Choix de la stack Frontend et Bundler
- **Décision** : **React 18 + Vite + TypeScript**.
- **Justification** : Démarrage ultra-rapide, excellente prise en charge du mode offline via PWA, écosystème mature, typage statique strict et performance optimale sur smartphones Android modestes.
- **Alternatives rejetées** : Next.js (trop lourd pour un client offline-first, hydration superflue, nécessite un serveur Node continu).

### ADR-002 : Moteur de style
- **Décision** : **Tailwind CSS v3**.
- **Justification** : Génération de feuilles de style légères (purged CSS), idéal pour mobile-first, respect des contrastes et rapidité d'implémentation des états de verdict (`danger`, `doute`, `safe`).

### ADR-003 : Validation au runtime et contrats
- **Décision** : **Zod**.
- **Justification** : Validation stricte des données échangées entre le client, le moteur local et l'IA, inférence automatique des types TypeScript et élimination totale des risques de corruption de données ou d'injections.

### ADR-004 : Traitement OCR d'images 100% local
- **Décision** : **Tesseract.js**.
- **Justification** : Permet l'extraction du texte d'une capture d'écran directement dans le navigateur du client sans envoyer l'image vers un serveur tiers, garantissant le respect absolu de la vie privée et le fonctionnement hors-ligne.

### ADR-005 : Bibliothèque de tests
- **Décision** : **Vitest**.
- **Justification** : Parfaite intégration native avec la configuration Vite, vitesse d'exécution élevée, support TypeScript sans transpileur supplémentaire.

### ADR-006 : Préparation de la configuration Supabase (sans intégration fonctionnelle)
- **Décision** : **Fichiers de configuration et documentation préparés (`src/lib/supabase.ts`, `docs/SUPABASE.md`)**.
- **Justification** : Anticiper l'infrastructure d'Edge Functions et de métriques d'usage sans engager de développement métier prématuré. L'intégration fonctionnelle reste non démarrée.

---

## 2. DÉPENDANCES AUTORISÉES ET JUSTIFICATIONS

| Dépendance | Catégorie | Justification |
|---|---|---|
| `react` & `react-dom` | Production | Bibliothèque d'interface utilisateur standard. |
| `zod` | Production | Validation stricte des contrats partagés et des sorties d'IA. |
| `tesseract.js` | Production | OCR local dans le navigateur pour les captures d'écran. |
| `lucide-react` | Production | Icônes SVG légères et accessibles pour symboliser clairement les 3 verdicts. |
| `clsx` & `tailwind-merge` | Production | Utilitaires légers pour la fusion sécurisée des classes Tailwind. |
| `vite` & `@vitejs/plugin-react` | Développement | Bundler moderne ultra-rapide. |
| `vite-plugin-pwa` | Développement | Génération du manifest et gestion du Service Worker offline. |
| `tailwindcss`, `postcss`, `autoprefixer` | Développement | Compilation du CSS utilitaire. |
| `vitest` | Développement | Exécuteur de tests unitaires et de contrats. |
| `eslint` & `typescript-eslint` | Développement | Analyse statique et qualité de code. |
| `prettier` | Développement | Formatage cohérent du code source et de la documentation. |

> [!CAUTION]
> **Dépendances formellement interdites** : Redux, Next.js, bases de données serveur relationnelles lourdes (Prisma, TypeORM), frameworks d'orchestration lourds.

---

## 3. CHOIX D'HÉBERGEMENT (À DÉCIDER COLLECTIVEMENT)

Le choix de l'hébergeur pour l'hébergement de la PWA et des fonctions serverless d'analyse reste soumis à la concertation de l'équipe :

| Option | Avantages | Inconvénients | Statut |
|---|---|---|---|
| **Vercel** | Déploiement git automatique, fonctions serverless / edge intégrées, interface simple. | Limites de bande passante sur plan gratuit, localisation des serveurs. | `À VALIDER` |
| **Netlify** | Excellent support PWA et Netlify Functions, généreux en bande passante gratuite. | Démarrage à froid (cold start) parfois légèrement plus long sur fonctions. | `À VALIDER` |
| **Cloudflare Pages** | Cloudflare Workers ultra-rapides, réseau edge mondial, zéro coût de bande passante. | Syntaxe spécifique pour les Workers si besoin de bibliothèques Node complexes. | `À VALIDER` |

**DÉCISION ACTUELLE** : Le code de l'API est écrit sous forme d'un stub agnostique (`api/analyze.ts`), facilement adaptatif à l'une quelconque de ces trois plateformes dès validation collective.

---

## 4. FORMAT DE COMMUNICATION API ET CONTRATS PARTAGÉS

- **Endpoint unique d'analyse** : `POST /api/analyze`.
- **Payload entrant** : `ApiAnalyzeRequest` validé par `ApiAnalyzeRequestSchema` (Zod).
- **Payload sortant** : `ApiAnalyzeResponse` (Discriminated union sur le booléen `success`).
- **Principe de garde-fou** : L'API reçoit `localResult` en plus de `request`. Si `localResult.verdict === 'danger'`, l'API ne peut en aucun cas renvoyer un verdict inférieur.

---

## 5. RÈGLES DE MODIFICATION DES CONTRATS COMMUNS (`src/shared/`)

1. Les fichiers situés dans `src/shared/` constituent un **contrat gelé**.
2. **Aucun développeur travaillant sur une branche secondaire (`feat/*`) n'a le droit de modifier un fichier dans `src/shared/`.**
3. Si une modification d'un type ou d'un schéma s'avère indispensable :
   - Une issue ou discussion collective doit être ouverte.
   - La modification doit être validée et commitée directement sur la branche `main`.
   - Les trois branches de développement doivent ensuite rebaser ou fusionner `main` pour récupérer le contrat mis à jour.
