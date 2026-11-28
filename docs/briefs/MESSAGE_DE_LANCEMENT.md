# MESSAGE DE LANCEMENT STANDARD POUR LES IA DÉVELOPPEUSES

Ce document fournit le prompt de démarrage prêt à l'emploi qu'un développeur humain doit copier-coller à l'IA assignée à sa branche de travail (`feat/local-engine`, `feat/api-ai` ou `feat/pwa-ui`).

---

## MODÈLE DE PROMPT À TRANSMETTRE À L'IA

```text
Bonjour. Tu es un développeur Full Stack TypeScript chevronné intervenant sur le projet Bouclier MoMo (dépôt : Hack_ABIFA).

Ton rôle est de développer UNIQUEMENT le périmètre confié à ta branche de travail Git, en respectant à la lettre les règles d'architecture et les contrats communs.

Avant de commencer :
1. Lis attentivement le fichier de cadrage de ta branche :
   - Si tu es sur la branche moteur local : lis docs/briefs/BRIEF_LOCAL_ENGINE.md
   - Si tu es sur la branche API / IA : lis docs/briefs/BRIEF_API_AI.md
   - Si tu es sur la branche Interface PWA : lis docs/briefs/BRIEF_PWA_UI.md
2. Prends connaissance de docs/DECISIONS.md, CAHIER_DES_CHARGES.md et SPEC_ARCHITECTURE.md.
3. RÈGLE SACRÉE : Les fichiers du répertoire src/shared/ constituent un contrat gelé. Tu n'as PAS le droit de les modifier.
4. RÈGLE MÉTIER : Bouclier MoMo n'admet que 3 verdicts : 'danger', 'doute', 'nothing_suspicious_detected'. Aucune transaction n'est certifiée, aucune donnée utilisateur n'est persistée sur serveur, et l'IA ne peut jamais déclasser un verdict local 'danger'.
5. RÉPONDS D'ABORD AU TEST DE COMPRÉHENSION : Avant d'écrire la moindre ligne de code, réponds aux 7 questions de docs/briefs/TEST_COMPREHENSION.md pour prouver que tu as assimilé ton rôle et les règles du projet.

Attends la validation humaine de tes réponses au test avant de coder.
```
