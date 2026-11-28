/**
 * ============================================================================
 * BOUCLIER MOMO - CONTRATS PARTAGÉS GELÉS
 * Schémas de validation à l'exécution avec Zod
 * Valide les requêtes, les réponses d'analyse et les sorties d'IA
 * RÈGLE : Ne pas modifier sans accord collégial documenté dans docs/DECISIONS.md
 * ============================================================================
 */

import { z } from 'zod';
import { VERDICT_LEVELS, ANALYSIS_SOURCES } from './verdict';
import { SIGNAL_CATEGORIES, SIGNAL_SEVERITIES } from './signals';
import { ANALYSIS_TYPES, USER_MODES } from './request';
import { QUEUE_ITEM_STATUS } from './queue';

/**
 * Schéma Zod du verdict
 */
export const VerdictLevelSchema = z.enum([
  VERDICT_LEVELS.DANGER,
  VERDICT_LEVELS.DOUTE,
  VERDICT_LEVELS.NOTHING_SUSPICIOUS,
]);

/**
 * Schéma Zod de la source
 */
export const AnalysisSourceSchema = z.enum([
  ANALYSIS_SOURCES.LOCAL,
  ANALYSIS_SOURCES.AI,
  ANALYSIS_SOURCES.HYBRID,
]);

/**
 * Schéma d'un signal de fraude
 */
export const FraudSignalSchema = z.object({
  code: z.string().min(1),
  category: z.enum([
    SIGNAL_CATEGORIES.SENDER,
    SIGNAL_CATEGORIES.CONTENT_SYNTAX,
    SIGNAL_CATEGORIES.FINANCIAL,
    SIGNAL_CATEGORIES.MANIPULATION,
    SIGNAL_CATEGORIES.LINK,
    SIGNAL_CATEGORIES.USSD,
  ]),
  severity: z.enum([
    SIGNAL_SEVERITIES.CRITICAL,
    SIGNAL_SEVERITIES.HIGH,
    SIGNAL_SEVERITIES.MEDIUM,
    SIGNAL_SEVERITIES.LOW,
  ]),
  title: z.string().min(1),
  description: z.string().min(1),
  evidence: z.string().optional(),
});

/**
 * Schéma d'une raison de verdict
 */
export const VerdictReasonSchema = z.object({
  title: z.string().min(1),
  detail: z.string().min(1),
  signalCode: z.string().optional(),
});

/**
 * Schéma de métadonnées de requête
 */
export const RequestMetadataSchema = z.object({
  timestamp: z.string(),
  sender: z.string().optional(),
  userMode: z.enum([USER_MODES.STANDARD, USER_MODES.AGENT]).optional(),
  imageMeta: z
    .object({
      mimeType: z.string().optional(),
      fileSizeBytes: z.number().optional(),
      extractedTextLength: z.number().optional(),
    })
    .optional(),
});

/**
 * Schéma d'une requête d'analyse
 */
export const AnalysisRequestSchema = z.object({
  id: z.string().uuid().or(z.string().min(8)),
  type: z.enum([ANALYSIS_TYPES.SMS, ANALYSIS_TYPES.LINK, ANALYSIS_TYPES.SCREENSHOT]),
  content: z.string().min(1, 'Le contenu à analyser ne peut pas être vide'),
  metadata: RequestMetadataSchema,
});

/**
 * Schéma de sortie d'analyse (et de validation de l'IA)
 */
export const AnalysisResultSchema = z.object({
  requestId: z.string(),
  verdict: VerdictLevelSchema,
  source: AnalysisSourceSchema,
  confidence: z.number().min(0).max(1),
  summary: z.string().min(5),
  reasons: z.array(VerdictReasonSchema),
  signals: z.array(FraudSignalSchema),
  recommendations: z.array(z.string()).min(1),
  officialCheckReminder: z.string().min(10),
  analyzedAt: z.string(),
});

/**
 * Schéma de payload pour l'API Backend
 */
export const ApiAnalyzeRequestSchema = z.object({
  request: AnalysisRequestSchema,
  localResult: AnalysisResultSchema.optional(),
});

/**
 * Schéma de réponse d'erreur de l'API
 */
export const ApiErrorResponseSchema = z.object({
  success: z.literal(false),
  error: z.object({
    code: z.string(),
    message: z.string(),
    fallbackVerdict: VerdictLevelSchema.optional(),
  }),
});

/**
 * Schéma de réponse avec succès de l'API
 */
export const ApiAnalyzeSuccessResponseSchema = z.object({
  success: z.literal(true),
  data: AnalysisResultSchema,
});

/**
 * Schéma complet de l'API
 */
export const ApiAnalyzeResponseSchema = z.discriminatedUnion('success', [
  ApiAnalyzeSuccessResponseSchema,
  ApiErrorResponseSchema,
]);

/**
 * Schéma de file d'attente hors-ligne
 */
export const OfflineQueueItemSchema = z.object({
  id: z.string(),
  request: AnalysisRequestSchema,
  localResult: AnalysisResultSchema,
  aiResult: AnalysisResultSchema.optional(),
  status: z.enum([
    QUEUE_ITEM_STATUS.PENDING,
    QUEUE_ITEM_STATUS.SYNCING,
    QUEUE_ITEM_STATUS.SYNCED,
    QUEUE_ITEM_STATUS.FAILED,
  ]),
  createdAt: z.string(),
  updatedAt: z.string(),
  attempts: z.number().int().min(0),
  lastError: z.string().optional(),
});
