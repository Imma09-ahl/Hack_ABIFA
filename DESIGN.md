# SYSTÈME DE DESIGN & CHARTE GRAPHIQUE - BOUCLIER MOMO (DESIGN.md)

---

## 1. VISION ET INTENTION DE DESIGN

Bouclier MoMo est un outil de **sécurité civile préventive**. Son design doit inspirer :
- **Confiance et autorité bienveillante** (sans paraître punitif).
- **Clarté chirurgicale** : l'utilisateur stressé ou pressé devant un point de vente MoMo doit comprendre la situation en un coup d'œil de 2 secondes.
- **Ergonomie mobile-first sous soleil tropical** : contrastes élevés, typographie lisible sur des écrans d'entrée de gamme Android, zones de frappe tactiles généreuses (minimum 48x48 px).

---

## 2. PALETTE DE COULEURS

### A. Couleurs d'Identité (Marque Bouclier MoMo & Opérateurs Bénin)
- **Jaune MoMo** : `#FFCC00` (accent d'action, bouton principal, rappel MTN MoMo)
- **Bleu Moov** : `#004F9F` (accent secondaire, rappel Moov Money)
- **Fond sombre protecteur (Dark Slate)** : `#0F172A` (fond principal, préserve la batterie OLED sur mobile)
- **Fond de surface / Cartes** : `#1E293B` (slate-800)
- **Bordures d'éléments** : `#334155` (slate-700)
- **Texte principal** : `#F8FAFC` (slate-50)
- **Texte secondaire / Métadonnées** : `#94A3B8` (slate-400)

---

### B. Couleurs Fonctionnelles des Trois Verdicts

Chaque verdict dispose d'une identité chromatique sans équivoque :

#### 1. Verdict `danger` (Alerte Maximale)
- **Couleur principale** : `#DC2626` (Rouge vibrant)
- **Fond de carte** : `#450A0A` (Rouge sombre 950) avec bordure `#EF4444` (Rouge 500)
- **Icône associée** : `ShieldAlert` ou `AlertOctagon`
- **Ressenti** : STOP IMMÉDIAT. Ne pas poursuivre, arnaque très probable.

#### 2. Verdict `doute` (Prudence & Vérification)
- **Couleur principale** : `#D97706` (Ambre / Orange vif)
- **Fond de carte** : `#451A03` (Ambre sombre 950) avec bordure `#F59E0B` (Ambre 500)
- **Icône associée** : `AlertTriangle`
- **Ressenti** : SUSPICION. Incohérence repérée, vérifiez avant de payer.

#### 3. Verdict `nothing_suspicious_detected` (Rien d'Anormal Détecté)
- **Couleur principale** : `#059669` (Émeraude / Vert sécurisant)
- **Fond de carte** : `#022C22` (Vert sombre 950) avec bordure `#10B981` (Vert 500)
- **Icône associée** : `ShieldCheck`
- **Ressenti** : VIGILANCE NORMALE. Aucun signal détecté, mais rappel : Bouclier MoMo ne certifie pas la transaction.

---

## 3. TYPOGRAPHIE

- **Police principale** : `Inter`, complétée par la pile système native (`system-ui`, `-apple-system`, `Roboto`, `sans-serif`).
- **Échelle typographique** :
  - **Titre H1 (Header)** : `text-2xl` à `text-3xl`, `font-extrabold`, `tracking-tight`.
  - **Badge de Verdict** : `text-xl` à `text-2xl`, `font-black`, `uppercase`, `tracking-wide`.
  - **Corps de texte** : `text-base` (16px pour éviter le zoom automatique sur iOS/Android), `leading-relaxed`.
  - **Mentions légales & rappels USSD** : `text-xs` à `text-sm`, `font-medium`, `text-slate-400`.

---

## 4. COMPOSANTS DE BASE

### Boutons
- **Bouton d'action primaire ("Vérifier ce message")** :
  - Fond : `#FFCC00` (Jaune MoMo)
  - Texte : `#0F172A` (Noir profond pour contraste maximal)
  - Style : `font-bold rounded-xl py-3.5 px-6 shadow-lg active:scale-95 transition-transform`
  - Hauteur minimale : `48px`.
- **Bouton secondaire ("Effacer" / "Changer d'onglet")** :
  - Fond : `bg-slate-850 hover:bg-slate-800`
  - Bordure : `border border-slate-700`
  - Texte : `text-slate-200`

### Champs de Saisie (Input & Textarea)
- **Saisie de SMS** :
  - Zone de texte multiligne avec placeholder didactique : *"Collez ici le SMS reçu ou décrivez la situation..."*.
  - Fond sombre contrasté : `bg-slate-950/80 border-slate-700 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20`.
  - Bouton "Coller depuis le presse-papier" intégré en un clic.
- **Saisie de lien** :
  - Champ mono-ligne avec validation d'URL visuelle.
- **Dépôt de capture d'écran** :
  - Zone drag & drop et déclencheur d'appareil photo / galerie avec icône d'image et indication de taille max (10 Mo).

### Cartes de Résultat
- Présentation en 3 blocs verticaux :
  1. **En-tête de verdict** : Grand badge coloré + icône + niveau de confiance.
  2. **Raisons pédagogiques** : Puces courtes expliquant exactement ce qui cloche (ex: *"Ce message provient d'un numéro ordinaire 0197... et non de MTN MoMo"*).
  3. **Pillule d'action USSD** : Bloc mis en évidence rappelant les codes officiels `*880#` et `*855#`.

---

## 5. RESPONSIVE DESIGN & CONTRAINTES MOBILES

- **Conteneur d'affichage** : Largeur maximale `max-w-md` ou `max-w-lg` centrée, reproduisant fidèlement l'expérience d'une application native mobile.
- **Navigation par onglets (Bottom ou Top Navigation)** :
  - Onglet 1 : SMS
  - Onglet 2 : Lien Web
  - Onglet 3 : Capture d'écran (OCR)
  - Mode Agent / Vendeur accessible via un toggle bien visible dans l'en-tête.

---

## 6. ACCESSIBILITÉ (A11Y) & INCLUSIVITÉ

- **Ratio de contraste** : Minimum 4.5:1 sur les textes normaux, 7:1 sur les alertes critiques (conforme WCAG AA/AAA).
- **Non-dépendance à la seule couleur** : Tout état d'alerte (`danger`, `doute`, `safe`) est systématiquement accompagné :
  - D'une icône explicite.
  - D'un label textuel écrit en toutes lettres ("ARNAQUE PROBABLE", "ATTENTION DOUTE", "RIEN DE SUSPECT").
- **Attributs ARIA** : Rôles `alert`, `status` et labels `aria-label` sur toutes les interactions sans texte explicite.
