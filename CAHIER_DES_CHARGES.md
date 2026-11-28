# CAHIER DES CHARGES - MVP BOUCLIER MOMO
**Protection et Prévention Anti-Arnaque Mobile Money au Bénin (MTN & Moov)**

---

## 1. VISION ET OBJECTIF DU PROJET

**Bouclier MoMo** est une application web progressive (PWA) conçue spécifiquement pour le contexte béninois afin d'aider les citoyens et agents marchands à identifier instantanément les tentatives d'escroquerie par SMS, liens web frauduleux et faux reçus de transaction Mobile Money.

L'objectif cardinal du système est de fournir une **aide à la décision préventive et immédiate** avant que l'utilisateur ne valide une transaction USSD, n'envoie de l'argent ou ne remette du cash physique à un escroc.

---

## 2. RÈGLES MÉTIER FONDAMENTALES (NON NÉGOCIABLES)

1. **Trois verdicts stricts et immuables** :
   - `danger` : Fraude manifeste ou forte présomption d'arnaque (ex: usurpation de numéro, demande de code secret, faux crédit avec demande de remboursement).
   - `doute` : Incohérences, formulation suspecte ou expéditeur inconnu nécessitant une vérification manuelle approfondie.
   - `nothing_suspicious_detected` : Aucun schéma d'arnaque connu détecté à l'instant T.
2. **Aucune certification financière** : L'application n'est pas connectée aux comptes bancaires ni aux opérateurs. Elle **ne certifie jamais** qu'une transaction est valide ou qu'un solde a été crédité.
3. **Priorité et résilience locale (Offline-First)** : Le moteur d'analyse local doit fonctionner à 100% sans connexion Internet.
4. **L'IA affine, elle ne remplace pas** : L'IA côté serveur apporte une analyse contextuelle enrichie, mais elle n'a **JAMAIS** le droit d'abaisser un verdict local `danger` vers `nothing_suspicious_detected`.
5. **Confidentialité absolue et zéro rétention** : Aucun SMS, lien, capture d'écran, métadonnée ou numéro de téléphone utilisateur n'est stocké en base de données ni conservé sur le serveur après analyse.
6. **Isolation des secrets** : Aucune clé d'API (Gemini, OpenAI, etc.) ne doit transiter ou être exposée sur le frontend.
7. **Rappel officiel systématique** : Chaque résultat d'analyse doit obligatoirement inviter l'utilisateur à vérifier son solde réel par les canaux officiels USSD (*880# pour MTN Bénin, *855# pour Moov Bénin).
8. **Langage clair et accessible** : Interface et explications rédigées en français simple, percutant et compréhensible par tout utilisateur quel que soit son niveau d'alphabétisation numérique.

---

## 3. FONCTIONNALITÉS DU MVP

### P1 : Vérification d'un message SMS
- **Description** : L'utilisateur colle ou saisit le texte d'un SMS reçu et peut préciser le numéro ou le nom de l'expéditeur.
- **Analyse locale** :
  - Détection de l'expéditeur (numéro individuel à 10 chiffres ex: `01xxxxxxxx` au lieu du canal opérateur officiel `MTN MoMo` ou `MoovMoney`).
  - Détection des mots-clés d'urgence, de loterie factice, de faux blocage de compte.
  - Détection de fausses syntaxes de transaction ou de solde manquant.
  - Détection de demandes d'envoi ou de rétrocession de fonds (« Erreur de transfert, renvoyez l'argent »).
- **Critères d'acceptation** :
  - Verdict rendu en moins de 100 ms en local.
  - Affichage clair du verdict, du résumé et des signaux repérés.

### P2 : Vérification d'un lien (URL)
- **Description** : L'utilisateur soumet un lien reçu par SMS, WhatsApp ou les réseaux sociaux.
- **Analyse locale** :
  - Extraction du nom de domaine.
  - Vérification par rapport à la liste blanche officielle des opérateurs (`mtn.bj`, `moov-africa.bj`, `momobusiness.mtn.bj`).
  - Détection des techniques d'usurpation (typosquattage ex: `mtn-benin-promo.com`, sous-domaines trompeurs, raccourcisseurs d'URL suspects comme bit.ly, tinyurl).
- **Critères d'acceptation** :
  - Si le domaine n'appartient pas à la liste blanche officielle et mime l'opérateur -> Verdict `danger`.
  - Recommandation explicite de ne jamais saisir de code secret sur une page web.

### P3 : Vérification d'une capture d'écran
- **Description** : L'utilisateur télécharge ou prend en photo une capture d'écran d'un prétendu reçu de transfert ou d'un message reçu.
- **Analyse** :
  - Traitement OCR local dans le navigateur via Tesseract.js.
  - Extraction du texte de la capture sans envoi de l'image vers un serveur externe.
  - Injection du texte extrait dans le pipeline d'analyse standard.
- **Critères d'acceptation** :
  - Indicateur de progression clair pendant la reconnaissance optique.
  - Possibilité pour l'utilisateur de relire ou ajuster le texte extrait avant analyse.
  - En cas de capture floue ou illisible, bascule vers le verdict `doute` avec conseil de saisie manuelle.

### P4 : Utilisation hors-ligne et synchronisation différée
- **Description** : En l'absence de réseau 3G/4G/Wi-Fi, l'application fonctionne intégralement grâce au Service Worker PWA et au moteur heuristique local.
- **Fonctionnement** :
  - Le verdict local immédiat est affiché avec la mention `Source : Analyse locale hors-ligne`.
  - La demande est enregistrée dans une file d'attente IndexedDB (`pending`).
  - Dès détection du retour de la connexion réseau, la synchronisation vers l'API IA s'exécute en tâche de fond pour affiner le résultat si l'utilisateur le souhaite.
- **Critères d'acceptation** :
  - L'application s'ouvre et s'exécute même en mode avion.
  - Aucune perte de données de session locale.

### P5 : Mode Agent / Vendeur Marchand
- **Description** : Bascule dédiée pour les revendeurs et agents MoMo soumis aux arnaques spécifiques de « faux crédit / faux dépôt ».
- **Spécificités** :
  - Alertes renforcées sur les stratagèmes de faux messages de confirmation reçus pendant que le client attend du cash.
  - Checklist rapide en 3 étapes :
    1. Ne pas regarder le téléphone du client.
    2. Ne pas se fier au SMS reçu sur son propre téléphone.
    3. Taper *880# ou *855# sur son terminal pour vérifier le solde avant toute remise de cash.

### P6 : Première ouverture et Onboarding
- **Description** : Accueil rapide et didactique présentant les 3 verdicts et la règle d'or du solde USSD.
- **Critères d'acceptation** :
  - Message clair rappelant que l'outil est une aide préventive béninoise non affiliée aux opérateurs.
  - Bouton d'installation PWA ("Ajouter à l'écran d'accueil").

### P7 : Gestion des erreurs et résilience
- **Description** : Face à des pannes réseau, timeouts de l'IA (seuil fixé à 8 secondes) ou textes atypiques, l'application ne plante jamais.
- **Critères d'acceptation** :
  - Timeout d'appel API géré gracieusement avec bascule sur le résultat du moteur local.
  - Messages d'erreur explicites sans jargon technique ("Connexion instable, verdict local maintenu").

### P8 : Mode Démo de secours (Showcase)
- **Description** : Permet de tester et démontrer l'outil sans consommer de quota API ni nécessiter de connexion.
- **Contenu** : Exemples préenregistrés typiques du Bénin :
  - Exemple 1 (Danger) : Faux SMS de transfert de 75 000 FCFA avec numéro ordinaire d'expéditeur.
  - Exemple 2 (Danger) : Lien de phishing promettant 50 Go de forfait gratuit MTN.
  - Exemple 3 (Doute) : Message avec montant tronqué et syntaxe inhabituelle.
  - Exemple 4 (Safe détecté) : Vraie structure de message de notification de dépôt.

---

## 4. FONCTIONNALITÉS HORS PÉRIMÈTRE (NON RETENUES DANS LE MVP)

- Pas de connexion directe avec les passerelles opérateurs MTN/Moov (APIs non publiques).
- Pas de lecture automatique des SMS sur le téléphone (nécessiterait une application native Android Java/Kotlin et des permissions SMS sensibles).
- Pas de base de données relationnelle ou NoSQL sur serveur.
- Pas de comptes utilisateurs, inscriptions ou mots de passe.
- Pas de traçage ou profilage publicitaire des utilisateurs.
- Pas d'automatisation de plainte judiciaire auprès de la Police Républicaine (OCRC) dans cette première version (un lien informatif vers le numéro vert sera proposé).
