/**
 * ============================================================================
 * BOUCLIER MOMO - CONTRATS PARTAGÉS GELÉS
 * Définition des trois niveaux de verdict et sources d'analyse
 * RÈGLE : Ne pas modifier sans accord collégial documenté dans docs/DECISIONS.md
 * ============================================================================
 */

/**
 * Les trois uniques niveaux de verdict autorisés par Bouclier MoMo.
 * - 'danger' : Éléments frauduleux certains ou indices critiques détectés.
 * - 'doute' : Anomalies ou incertitudes nécessitant une prudence extrême.
 * - 'nothing_suspicious_detected' : Aucun signal connu détecté, MAIS NE CERTIFIE PAS la transaction.
 */
export const VERDICT_LEVELS = {
  DANGER: 'danger',
  DOUTE: 'doute',
  NOTHING_SUSPICIOUS: 'nothing_suspicious_detected',
} as const;

export type VerdictLevel = (typeof VERDICT_LEVELS)[keyof typeof VERDICT_LEVELS];

/**
 * Origine de l'analyse produite :
 * - 'local' : Produit instantanément sur le terminal (moteur heuristique/regex local, 100% hors-ligne).
 * - 'ai' : Produit ou affiné par le modèle IA via l'API sécurisée.
 * - 'hybrid' : Fusion sécurisée d'un verdict local confirmé ou complété par l'IA.
 */
export const ANALYSIS_SOURCES = {
  LOCAL: 'local',
  AI: 'ai',
  HYBRID: 'hybrid',
} as const;

export type AnalysisSource = (typeof ANALYSIS_SOURCES)[keyof typeof ANALYSIS_SOURCES];
