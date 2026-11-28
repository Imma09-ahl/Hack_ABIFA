# BRIEF TECHNIQUE : BRANCHE `feat/local-engine`
**Mission : Développement du Moteur d'Analyse Heuristique Local (100% Hors-Ligne)**

---

## 1. MISSION DE LA BRANCHE

Tu es en charge de développer le cœur analytique embarqué de Bouclier MoMo. Ce moteur doit s'exécuter localement dans le navigateur de l'utilisateur, instantanément (< 100 ms) et sans aucune dépendance à une connexion Internet.

---

## 2. RESPONSABILITÉS

1. **Détection de syntaxes SMS MTN MoMo Bénin** :
   - Valider la structure officielle des notifications de crédit/dépôt.
   - Repérer les anomalies de syntaxe, faux montants, numéros courts usurpés.
2. **Détection de syntaxes SMS Moov Money Bénin** :
   - Valider les messages officiels Moov Money.
   - Repérer les tentatives d'usurpation.
3. **Analyse de l'expéditeur** :
   - Détecter si le message provient d'un numéro GSM classique à 10 chiffres (ex: `0197000000`) au lieu de l'entête officiel (`MTN MoMo`, `MoovMoney`).
4. **Analyse de liens (URLs)** :
   - Extraire et comparer les noms de domaine à la liste blanche officielle (`mtn.bj`, `moov-africa.bj`).
   - Flaguer immédiatement les domaines de phishing ou raccourcisseurs d'URL suspects en `danger`.
5. **Détection des pièges psychologiques** :
   - Mots-clés de panique ("Compte bloqué dans 15 minutes", "Composez vite *880*...#").
   - Fausses promesses ("Félicitations vous avez gagné 500 000 FCFA").
6. **Production d'un résultat standardisé** :
   - Renvoyer un objet `AnalysisResult` rigoureusement conforme à `src/shared/response.ts`.

---

## 3. FICHIERS AUTORISÉS À CRÉER OU MODIFIER

- `src/lib/heuristics/` :
  - `mtnRules.ts` : Expressions régulières et signatures MTN.
  - `moovRules.ts` : Expressions régulières et signatures Moov.
  - `senderRules.ts` : Analyse de l'expéditeur (GSM vs Header officiel).
  - `psychologicalRules.ts` : Détection de l'urgence et manipulation.
- `src/lib/detector/` :
  - `urlDetector.ts` : Analyse des liens et listes blanches/noires de domaines.
- `src/lib/engine.ts` : Fonction d'orchestration locale `analyzeLocally(request: AnalysisRequest): AnalysisResult`.
- `tests/local-engine/` : Banc d'essais et tests unitaires avec Vitest.

---

## 4. FICHIERS STRICTEMENT INTERDITS DE MODIFICATION

- `src/shared/*` : Contrat partagé gelé.
- `src/components/*` : Réservé à la branche UI.
- `src/features/*` : Réservé à la branche UI.
- `api/*` : Réservé à la branche API/IA.

---

## 5. DÉPENDANCES AUTORISÉES

- Uniquement les dépendances déjà présentes dans `package.json` (`zod`, `vitest`).
- Pas d'installation de nouvelle dépendance sans approbation dans `docs/DECISIONS.md`.

---

## 6. CRITÈRES D'ACCEPTATION

1. Temps d'exécution de `analyzeLocally` inférieur à 100 ms sur un corpus de 10 Ko.
2. Taux de détection de 100% sur les SMS d'usurpation d'expéditeur GSM béninois.
3. Tout faux lien usurpant MTN ou Moov doit déclencher immédiatement le verdict `danger`.
4. Couverture de tests unitaires supérieure à 90% dans `tests/local-engine/`.
5. Tous les tests passent avec `npm run test:run`.
