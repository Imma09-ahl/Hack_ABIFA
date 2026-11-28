# Backend Serverless API - Bouclier MoMo

Ce dossier contient les fonctions backend / serverless exécutées côté serveur pour garantir :
1. **La confidentialité des clés API** (Gemini, OpenAI, etc.), qui ne doivent **JAMAIS** transiter vers le navigateur.
2. **La validation stricte des entrées et sorties** via les schémas Zod partagés (`src/shared/schemas.ts`).
3. **Le respect du principe de non-régression de sécurité** : l'IA ne peut jamais déclasser un verdict `danger` émis localement en `nothing_suspicious_detected`.
4. **L'absence totale de conservation** : aucun message ni aucune donnée utilisateur n'est enregistré dans une base de données ou un système de logs persistants.

## Endpoints prévus

- `POST /api/analyze` : Reçoit une demande `ApiAnalyzeRequest` et renvoie une réponse typée `ApiAnalyzeResponse`.

## Hébergement

Compatible avec les hébergeurs serverless envisagés :
- Vercel (Edge / Serverless Functions)
- Netlify Functions
- Cloudflare Pages Functions
*(Le choix final de l'hébergeur sera acté collectivement dans `docs/DECISIONS.md`).*
