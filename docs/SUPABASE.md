# CONFIGURATION ET DOCUMENTATION SUPABASE (docs/SUPABASE.md)

Ce document décrit le rôle potentiel, les configurations et les contrats prévus pour une intégration ultérieure de **Supabase**, sans commencer son intégration fonctionnelle à ce stade.

---

## 1. RÔLE POTENTIEL DANS LE PROJET BOUCLIER MOMO

Bien que le MVP soit strictement fondé sur les principes **Offline-First**, **Zéro rétention de SMS** et **Confidentialité absolue**, Supabase est documenté comme une option pour :
1. **Edge Functions** : Alternative serverless pour héberger l'endpoint sécurisé `/api/analyze` protégeant les clés d'API IA.
2. **Métriques d'usage agrégées et anonymes** : Comptage global des tentatives d'escroquerie détectées (compteur anonyme sans texte ni numéro).
3. **Mise à jour des listes blanches et noires** : Distribution dynamique des nouveaux domaines de phishing MoMo identifiés au Bénin.

---

## 2. RÈGLES DE SÉCURITÉ ET RGPD / PROTECTION DES DONNÉES

- **Zéro stockage de messages** : Aucune table ne doit contenir le contenu des SMS, liens analysés ou numéros de téléphone des citoyens.
- **Ségrégation des clés** :
  - `VITE_SUPABASE_ANON_KEY` : Clé publique anonyme avec Row Level Security (RLS) activé.
  - `SUPABASE_SERVICE_ROLE_KEY` : Clé privée d'administration, strictement réservée au backend et jamais exposée au frontend.

---

## 3. VARIABLES D'ENVIRONNEMENT ASSOCIÉES

```env
# Configuration Supabase (Client frontend)
VITE_SUPABASE_URL=https://votre-projet.supabase.co
VITE_SUPABASE_ANON_KEY=votre_cle_anon_publique

# Configuration Supabase (Serveur / Edge Functions uniquement)
SUPABASE_SERVICE_ROLE_KEY=votre_cle_service_role_secrete
```

---

## 4. STATUT D'INTÉGRATION
- **Fichier de configuration** : Squelette déclaré dans `src/lib/supabase.ts`.
- **Intégration fonctionnelle** : **Non démarrée** (réservée à une décision ultérieure documentée dans `docs/DECISIONS.md`).
