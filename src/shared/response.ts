/**
 * ============================================================================
 * BOUCLIER MOMO - CONTRATS PARTAGÉS GELÉS
 * Structure des réponses et verdicts d'analyse
 * RÈGLE : Ne pas modifier sans accord collégial documenté dans docs/DECISIONS.md
 * ============================================================================
 */

import { VerdictLevel, AnalysisSource } from './verdict';
import { FraudSignal } from './signals';

/**
 * Motif explicatif accessible d'un verdict
 */
export interface VerdictReason {
  /** Titre explicatif en français clair */
  title: string;
  /** Explication simple sans jargon technique */
  detail: string;
  /** Code de signal associé si pertinent */
  signalCode?: string;
}

/**
 * Contrat complet de résultat d'analyse
 */
export interface AnalysisResult {
  /** Identifiant de la requête analysée */
  requestId: string;
  /** Niveau de verdict retenu */
  verdict: VerdictLevel;
  /** Source ayant produit ou consolidé ce résultat */
  source: AnalysisSource;
  /** Score de confiance (entre 0.0 et 1.0) */
  confidence: number;
  /** Résumé court et percutant en français accessible */
  summary: string;
  /** Liste des raisons ayant motivé le verdict */
  reasons: VerdictReason[];
  /** Signaux de fraude détectés (peut être vide si nothing_suspicious_detected) */
  signals: FraudSignal[];
  /** Conseils d'action immédiats pour l'utilisateur */
  recommendations: string[];
  /** Rappel de sécurité OBLIGATOIRE sur les canaux officiels */
  officialCheckReminder: string;
  /** Date et heure de l'analyse (ISO 8601) */
  analyzedAt: string;
}
