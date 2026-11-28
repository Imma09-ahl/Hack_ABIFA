/**
 * ============================================================================
 * BOUCLIER MOMO - FONCTION SERVERLESS BACKEND (/api/analyze)
 * RÔLE : Signature et stub d'entrée côté serveur.
 * NOTE : L'implémentation complète des connecteurs d'IA et de la validation
 * sera développée sur la branche feat/api-ai.
 * ============================================================================
 */

import type { ApiAnalyzeRequest, ApiAnalyzeResponse } from '../src/shared';

/**
 * Stub de la fonction serverless d'analyse (aucune logique métier implémentée).
 */
export async function handleAnalyze(_payload: ApiAnalyzeRequest): Promise<ApiAnalyzeResponse> {
  throw new Error('Non implémenté : sera développé sur la branche feat/api-ai');
}
