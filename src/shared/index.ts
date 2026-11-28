/**
 * ============================================================================
 * BOUCLIER MOMO - CONTRATS PARTAGÉS GELÉS (EXPORT CENTRAL)
 * Point d'entrée unique pour tous les contrats partagés entre :
 * - Le moteur local (branche feat/local-engine)
 * - L'API et l'IA (branche feat/api-ai)
 * - L'interface PWA (branche feat/pwa-ui)
 *
 * RÈGLE FONDAMENTALE : Les fichiers de src/shared/ constituent un contrat gelé.
 * Toute modification nécessite une décision collective sur la branche main.
 * ============================================================================
 */

export * from './verdict';
export * from './signals';
export * from './request';
export * from './response';
export * from './queue';
export * from './api';
export * from './constants';
export * from './schemas';
