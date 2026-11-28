/**
 * ============================================================================
 * BOUCLIER MOMO - CONTRATS PARTAGÉS GELÉS
 * Contrats d'échanges réseau Frontend <-> Fonctions Backend / Serverless
 * RÈGLE : Ne pas modifier sans accord collégial documenté dans docs/DECISIONS.md
 * ============================================================================
 */

import { AnalysisRequest } from './request';
import { AnalysisResult } from './response';
import { VerdictLevel } from './verdict';

/**
 * Payload envoyé par le client vers l'endpoint d'analyse (/api/analyze)
 */
export interface ApiAnalyzeRequest {
  /** La demande d'analyse complète */
  request: AnalysisRequest;
  /** Le résultat local déjà calculé par le client (sert de baseline et de garde-fou) */
  localResult?: AnalysisResult;
}

/**
 * Réponse renvoyée par l'API backend en cas de succès
 */
export interface ApiAnalyzeSuccessResponse {
  success: true;
  data: AnalysisResult;
}

/**
 * Réponse d'erreur standardisée renvoyée par l'API
 */
export interface ApiErrorResponse {
  success: false;
  error: {
    /** Code d'erreur normalisé (ex: INVALID_PAYLOAD, AI_TIMEOUT, RATE_LIMIT) */
    code: string;
    /** Message lisible pour les développeurs / logs */
    message: string;
    /** Verdict de repli recommandé si l'erreur empêche l'IA d'aboutir */
    fallbackVerdict?: VerdictLevel;
  };
}

/**
 * Type union représentant toute réponse de l'API
 */
export type ApiAnalyzeResponse = ApiAnalyzeSuccessResponse | ApiErrorResponse;
