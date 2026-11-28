/**
 * ============================================================================
 * BOUCLIER MOMO - CONTRATS PARTAGÉS GELÉS
 * Structure des demandes d'analyse (SMS, Lien, Capture)
 * RÈGLE : Ne pas modifier sans accord collégial documenté dans docs/DECISIONS.md
 * ============================================================================
 */

export const ANALYSIS_TYPES = {
  SMS: 'sms',
  LINK: 'link',
  SCREENSHOT: 'screenshot',
} as const;

export type AnalysisType = (typeof ANALYSIS_TYPES)[keyof typeof ANALYSIS_TYPES];

export const USER_MODES = {
  STANDARD: 'standard', // Utilisateur particulier
  AGENT: 'agent',       // Agent MoMo / point de vente / vendeur
} as const;

export type UserMode = (typeof USER_MODES)[keyof typeof USER_MODES];

/**
 * Métadonnées contextuelles optionnelles accompagnant la demande
 */
export interface RequestMetadata {
  /** Horodatage de soumission (ISO 8601) */
  timestamp: string;
  /** Expéditeur déclaré ou détecté (ex: +22997000000 ou "MTN MobileMoney") */
  sender?: string;
  /** Mode d'utilisation (particulier ou agent marchand) */
  userMode?: UserMode;
  /** Nom du fichier ou type d'image si analyse de capture */
  imageMeta?: {
    mimeType?: string;
    fileSizeBytes?: number;
    extractedTextLength?: number;
  };
}

/**
 * Contrat d'une demande d'analyse unifiée
 */
export interface AnalysisRequest {
  /** Identifiant unique de la requête (UUID v4) */
  id: string;
  /** Type d'élément à analyser */
  type: AnalysisType;
  /** Contenu textuel brut (SMS, URL, ou texte extrait de l'OCR) */
  content: string;
  /** Métadonnées contextuelles */
  metadata: RequestMetadata;
}
