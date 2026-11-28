/**
 * ============================================================================
 * BOUCLIER MOMO - CONTRATS PARTAGÉS GELÉS
 * Définition des signaux de fraude Mobile Money (MTN & Moov Bénin)
 * RÈGLE : Ne pas modifier sans accord collégial documenté dans docs/DECISIONS.md
 * ============================================================================
 */

export const SIGNAL_SEVERITIES = {
  CRITICAL: 'critical',
  HIGH: 'high',
  MEDIUM: 'medium',
  LOW: 'low',
} as const;

export type SignalSeverity = (typeof SIGNAL_SEVERITIES)[keyof typeof SIGNAL_SEVERITIES];

export const SIGNAL_CATEGORIES = {
  SENDER: 'sender',               // Numéro court usurpé, numéro mobile ordinaire au lieu du tag officiel
  CONTENT_SYNTAX: 'content_syntax', // Mauvaise syntaxe SMS MTN/Moov, fautes de frappe délibérées
  FINANCIAL: 'financial',         // Faux crédit, trop-perçu avec demande de remboursement, solde inexistant
  MANIPULATION: 'manipulation',   // Urgence, menace de blocage de compte, loterie non sollicitée
  LINK: 'link',                   // Phishing, domaine non officiel, raccourcisseur d'URL suspect
  USSD: 'ussd',                   // Incitation à composer une syntaxe de transfert (*880*...#, *855*...#)
} as const;

export type SignalCategory = (typeof SIGNAL_CATEGORIES)[keyof typeof SIGNAL_CATEGORIES];

/**
 * Signal de fraude caractérisé
 */
export interface FraudSignal {
  /** Code normalisé unique du signal (ex: SENDER_IS_INDIVIDUAL_NUMBER, FAKE_CREDIT_ALERT) */
  code: string;
  /** Catégorie du signal */
  category: SignalCategory;
  /** Niveau de sévérité du signal */
  severity: SignalSeverity;
  /** Titre court en français simple */
  title: string;
  /** Description pédagogique expliquant le piège */
  description: string;
  /** Extrait ou motif suspect repéré dans le contenu (optionnel) */
  evidence?: string;
}
