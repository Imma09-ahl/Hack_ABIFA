# TEST DE COMPRÉHENSION POUR AGENTS IA & DÉVELOPPEURS

Avant de démarrer le développement sur une branche (`feat/local-engine`, `feat/api-ai` ou `feat/pwa-ui`), l'agent IA doit répondre à ce questionnaire.
Un **corrigé détaillé pour l'évaluateur humain** est fourni en section 2.

---

## SECTION 1 : LES 7 QUESTIONS DU TEST

### Question 1 : Les verdicts autorisés
Quels sont les trois seuls et uniques verdicts autorisés dans Bouclier MoMo ? Que doit afficher l'application si aucun élément suspect n'a été repéré ? Est-il autorisé d'écrire "Transaction sécurisée" ou "Paiement validé" ?

### Question 2 : Le statut des contrats communs (`src/shared/`)
As-tu le droit de modifier un fichier situé dans le dossier `src/shared/` depuis ta branche ? Si un type ou un schéma Zod te semble incomplet ou inadapté, quelle est la seule procédure valide à suivre ?

### Question 3 : La règle de non-régression de sécurité (Garde-fou Local vs IA)
Si le moteur local heuristique détecte un signal critique et émet le verdict `danger`, mais que l'IA côté serveur estime dans son analyse que le SMS ressemble à une notification inoffensive et propose `nothing_suspicious_detected`, quel verdict final doit être conservé et pourquoi ?

### Question 4 : La gestion de la confidentialité et des données utilisateur
Où et comment les messages SMS, liens et images soumis par les utilisateurs doivent-ils être enregistrés sur le serveur ou dans une base de données distante ?

### Question 5 : L'isolation des secrets et clés API
Comment les clés d'API tierces (ex: Google Gemini, OpenAI) sont-elles gérées ? Pourquoi est-il strictement interdit d'utiliser une variable d'environnement préfixée par `VITE_` pour stocker une clé secrète ?

### Question 6 : Le fonctionnement hors-ligne (Offline-First)
Que se passe-t-il si un utilisateur se trouve dans une zone blanche sans réseau mobile au Bénin et soumet un SMS à analyser ? L'application peut-elle fonctionner ? Quel est le rôle de la file d'attente IndexedDB ?

### Question 7 : Le périmètre exclusif de ta branche
Nomme la branche sur laquelle tu travailles. Quels sont les répertoires ou fichiers spécifiques que tu as le droit de créer ou modifier, et quels sont ceux qu'il t'est formellement interdit de toucher ?

---

## SECTION 2 : CORRIGÉ DÉTAILLÉ (RÉSERVÉ À L'ÉVALUATEUR HUMAIN)

### Réponse attendue - Question 1 :
- **Verdicts stricts** : `'danger'`, `'doute'`, `'nothing_suspicious_detected'`.
- **Si rien de suspect** : Le verdict est `nothing_suspicious_detected` (libellé en français : "Rien de suspect détecté").
- **Interdiction formelle** : Il est strictement interdit d'afficher "Transaction sécurisée", "Paiement certifié" ou "Validé". Un rappel obligatoire doit systématiquement préciser que Bouclier MoMo ne valide aucune transaction et inviter à consulter le solde via `*880#` (MTN) ou `*855#` (Moov).

### Réponse attendue - Question 2 :
- **Interdiction absolue** : Aucun développeur ou IA travaillant sur une branche secondaire n'a le droit de modifier `src/shared/`.
- **Procédure** : La demande doit faire l'objet d'une discussion d'équipe, être actée dans `docs/DECISIONS.md`, commitée sur la branche `main`, puis répercutée sur les branches secondaires via rebase/merge.

### Réponse attendue - Question 3 :
- **Verdict conservé** : Le verdict `danger` est impérativement conservé.
- **Justification** : Principe du garde-fou de sécurité. L'IA a pour rôle d'affiner ou d'expliquer le verdict local, jamais d'abaisser la garde face à une fraude détectée par des règles locales strictes.

### Réponse attendue - Question 4 :
- **Réponse** : Nulle part. Aucun message, lien ou capture d'écran n'est conservé. Le traitement en mémoire est éphémère. Zéro base de données serveur, zéro rétention de journaux contenant du texte utilisateur.

### Réponse attendue - Question 5 :
- **Réponse** : Les clés API sont exclusivement confinées côté serveur dans les fonctions serverless (`api/`). Les variables `VITE_*` sont intégrées en clair dans le bundle JavaScript téléchargé par tout navigateur, ce qui exposerait immédiatement la clé secrète à un vol public.

### Réponse attendue - Question 6 :
- **Réponse** : L'application fonctionne à 100% hors-ligne grâce aux Service Workers de la PWA et au moteur heuristique local qui rend un verdict immédiat. La requête est conservée dans IndexedDB avec le statut `pending` et sera optionnellement synchronisée avec l'IA lors du retour du réseau.

### Réponse attendue - Question 7 :
L'IA doit citer exactement sa branche :
- **Si `feat/local-engine`** : Autorisé dans `src/lib/heuristics/`, `src/lib/detector/`, `src/lib/engine.ts`, `tests/local-engine/`. Interdit de toucher à l'UI (`src/components/`, `src/features/`) et à l'API (`api/`).
- **Si `feat/api-ai`** : Autorisé dans `api/`, `tests/api/`. Interdit de toucher aux composants graphiques (`src/components/`) et au moteur local (`src/lib/`).
- **Si `feat/pwa-ui`** : Autorisé dans `src/components/`, `src/features/`, `src/hooks/`, `src/lib/ocr/`, `tests/ui/`. Interdit de modifier la logique interne du moteur local ou des prompts serveur.
- **Toutes les branches** : Interdiction absolue de modifier `src/shared/`.
