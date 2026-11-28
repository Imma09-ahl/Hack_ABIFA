# BRIEF TECHNIQUE : BRANCHE `feat/api-ai`
**Mission : Endpoint Serverless Sécurisé & Inférence IA avec Garde-Fou**

---

## 1. MISSION DE LA BRANCHE

Tu es en charge de concevoir la passerelle backend sécurisée entre le client Bouclier MoMo et le modèle d'intelligence artificielle (Google Gemini ou OpenAI). L'IA a pour rôle d'analyser le contexte sémantique fin des messages suspects, tout en étant bridée par des garde-fous stricts.

---

## 2. RESPONSABILITÉS

1. **Endpoint d'analyse sécurisé (`api/analyze.ts`)** :
   - Valider la charge utile entrante avec `ApiAnalyzeRequestSchema` (Zod).
   - Isoler hermétiquement les clés secrètes d'API côté serveur.
2. **Ingénierie de prompts spécialisés MoMo Bénin** :
   - Concevoir des prompts d'analyse imposant une sortie JSON stricte.
   - Sensibiliser le LLM aux spécificités culturelles, au nouchi/argot local et aux arnaques courantes à Cotonou, Porto-Novo, Parakou.
3. **Application du garde-fou strict de sécurité** :
   - Si `localResult.verdict === 'danger'`, l'IA **ne peut jamais** renvoyer un verdict inférieur.
   - Si l'IA tente un déclassement, le système révoque la décision du LLM et maintient `danger`.
4. **Validation Zod des sorties d'IA** :
   - Parser la réponse de l'IA avec `AnalysisResultSchema`.
   - En cas d'incohérence ou d'échec du modèle, basculer sur un verdict de repli (`doute` ou verdict local).
5. **Gestion de la résilience et des quotas** :
   - Imposer un timeout strict de 8 secondes.
   - Fournir un mode mock activable via `MOCK_AI_RESPONSE=true` pour tester sans consommer d'API.

---

## 3. FICHIERS AUTORISÉS À CRÉER OU MODIFIER

- `api/analyze.ts` : Point d'entrée de la fonction serverless.
- `api/ai/` :
  - `provider.ts` : Connecteur au SDK LLM (Google GenAI / fallback mock).
  - `prompts.ts` : Prompts système et templates d'analyse d'escroquerie.
  - `guardrails.ts` : Logique d'arbitrage et matrice de fusion Local vs IA.
- `tests/api/` : Tests automatisés de l'endpoint et des prompts avec Vitest.

---

## 4. FICHIERS STRICTEMENT INTERDITS DE MODIFICATION

- `src/shared/*` : Contrat partagé gelé.
- `src/components/*` : Réservé à la branche UI.
- `src/lib/heuristics/*` : Réservé à la branche moteur local.

---

## 5. DÉPENDANCES AUTORISÉES

- `@google/genai` ou SDK officiel approuvé (à justifier et consigner dans `docs/DECISIONS.md`).
- Dépendances du socle : `zod`, `vitest`.

---

## 6. CRITÈRES D'ACCEPTATION

1. Validation 100% réussie des requêtes et réponses via les schémas Zod partagés.
2. Aucune clé API présente dans le code source ou exposée dans les réponses HTTP.
3. Aucun déclassement d'un verdict `danger` vers `nothing_suspicious_detected`, même si le prompt utilisateur contient une tentative de jailbreak ou de manipulation.
4. Gestion propre du timeout avec bascule transparente sur le verdict local.
5. Zéro log serveur conservant le contenu textuel des messages soumis.
