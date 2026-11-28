# BRIEF TECHNIQUE : BRANCHE `feat/pwa-ui`
**Mission : Interface Utilisateur PWA, OCR Local Tesseract & File d'Attente Offline**

---

## 1. MISSION DE LA BRANCHE

Tu es en charge de l'expérience utilisateur mobile de Bouclier MoMo. Ton interface doit être ultra-rapide, rassurante, facile à utiliser en pleine rue devant un kiosque MoMo et 100% utilisable hors-ligne via une installation PWA sur smartphones Android.

---

## 2. RESPONSABILITÉS

1. **Composants d'interface & Charte graphique** :
   - Respecter scrupuleusement les spécifications de `DESIGN.md`.
   - Afficher les 3 verdicts (`danger`, `doute`, `nothing_suspicious_detected`) avec leurs couleurs, badges et icônes dédiés.
2. **Onglets de vérification** :
   - Onglet 1 : Vérification de SMS (champ texte, bouton coller rapide, champ expéditeur).
   - Onglet 2 : Vérification de lien web.
   - Onglet 3 : Vérification de capture d'écran via OCR Tesseract.js.
3. **Traitement OCR local (Tesseract.js)** :
   - Extraction de texte à partir d'une photo de reçu ou capture d'écran sans envoyer l'image sur Internet.
   - Barre de progression claire pendant la reconnaissance de caractères.
   - Possibilité de prévisualiser et corriger le texte avant analyse.
4. **Gestion hors-ligne & IndexedDB** :
   - Stocker les analyses dans une file d'attente locale `OfflineQueueItem`.
   - Afficher le statut de synchronisation réseau (Pastille En ligne / Hors-ligne).
   - Synchroniser en tâche de fond dès que la connexion revient.
5. **Mode Agent / Vendeur Marchand** :
   - Bascule vers une vue simplifiée avec checklist de sécurité en 3 points anti-faux dépôts.
6. **Mode Démo de secours** :
   - Bouton d'accès rapide à 4 scénarios béninois préenregistrés.
7. **PWA et Installation** :
   - Bannière didactique d'installation sur l'écran d'accueil Android.

---

## 3. FICHIERS AUTORISÉS À CRÉER OU MODIFIER

- `src/components/` : Badges, boutons, cartes de résultat, indicateurs de réseau.
- `src/features/` :
  - `sms/` : Écran et formulaires de vérification SMS.
  - `link/` : Écran de vérification d'URL.
  - `screenshot/` : Écran d'upload et traitement OCR.
  - `agentMode/` : Checklist et alertes vendeur marchand.
  - `demo/` : Scénarios démo préchargés.
- `src/hooks/` :
  - `useOnlineStatus.ts` : Détection du statut réseau.
  - `useOfflineQueue.ts` : Gestion de la file d'attente IndexedDB.
- `src/lib/ocr/` : Wrapper d'exécution pour Tesseract.js.
- `tests/ui/` : Tests de composants et de parcours utilisateur.

---

## 4. FICHIERS STRICTEMENT INTERDITS DE MODIFICATION

- `src/shared/*` : Contrat partagé gelé.
- `src/lib/heuristics/*` : Réservé à la branche moteur local.
- `api/*` : Réservé à la branche API/IA.

---

## 5. DÉPENDANCES AUTORISÉES

- `react`, `react-dom`, `lucide-react`, `tesseract.js`, `clsx`, `tailwind-merge`.
- Pas de bibliothèque UI lourde supplémentaire sans accord dans `docs/DECISIONS.md`.

---

## 6. CRITÈRES D'ACCEPTATION

1. Interface fluide à 60 FPS sur émulateur mobile Android.
2. Contraste visuel conforme WCAG AA sur les 3 états de verdict.
3. Rappel obligatoire de vérification du solde (*880# / *855#) visible en permanence.
4. Fonctionnement parfait en mode avion (le verdict local s'affiche immédiatement).
5. Extraction OCR fonctionnelle sur capture lisible en moins de 5 secondes.
