/**
 * ============================================================================
 * BOUCLIER MOMO - CONTRATS PARTAGÉS GELÉS
 * File d'attente locale pour synchronisation hors-ligne (IndexedDB)
 * RÈGLE : Ne pas modifier sans accord collégial documenté dans docs/DECISIONS.md
 * ============================================================================
 */

import { AnalysisRequest } from './request';
import { AnalysisResult } from './response';

export const QUEUE_ITEM_STATUS = {
  PENDING: 'pending',     // En attente de reconnexion réseau
  SYNCING: 'syncing',     // Appel API en cours
  SYNCED: 'synced',       // Résultat IA obtenu et stocké localement
  FAILED: 'failed',       // Échec après le nombre maximum de tentatives
} as const;

export type QueueItemStatus = (typeof QUEUE_ITEM_STATUS)[keyof typeof QUEUE_ITEM_STATUS];

/**
 * Entrée stockée dans la file d'attente IndexedDB
 */
export interface OfflineQueueItem {
  /** Identifiant unique de l'élément dans la file */
  id: string;
  /** Requête originale soumise par l'utilisateur */
  request: AnalysisRequest;
  /** Verdict local immédiat fourni à l'utilisateur sans réseau */
  localResult: AnalysisResult;
  /** Résultat affiné par l'IA une fois la connexion rétablie (optionnel) */
  aiResult?: AnalysisResult;
  /** Statut actuel dans la file */
  status: QueueItemStatus;
  /** Date d'ajout dans la file (ISO 8601) */
  createdAt: string;
  /** Date de dernière tentative de synchronisation (ISO 8601) */
  updatedAt: string;
  /** Nombre de tentatives effectuées */
  attempts: number;
  /** Dernier message d'erreur réseau / timeout rencontré */
  lastError?: string;
}

/**
 * État global de synchronisation pour l'UI
 */
export interface SyncStatus {
  isOnline: boolean;
  pendingCount: number;
  syncingCount: number;
  failedCount: number;
  lastSyncAt?: string;
}
