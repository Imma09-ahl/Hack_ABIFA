import { describe, it, expect } from 'vitest';
import {
  VERDICT_LEVELS,
  ANALYSIS_SOURCES,
  AnalysisRequestSchema,
  AnalysisResultSchema,
  ApiAnalyzeRequestSchema,
  MANDATORY_SAFETY_REMINDERS,
  BENIN_OFFICIAL_CHANNELS,
} from '../../src/shared';

describe('Contrats Partagés Gelés (src/shared)', () => {
  it('doit exposer exactement les 3 niveaux de verdict obligatoires', () => {
    expect(VERDICT_LEVELS.DANGER).toBe('danger');
    expect(VERDICT_LEVELS.DOUTE).toBe('doute');
    expect(VERDICT_LEVELS.NOTHING_SUSPICIOUS).toBe('nothing_suspicious_detected');
    expect(Object.keys(VERDICT_LEVELS)).toHaveLength(3);
  });

  it('doit valider une demande d’analyse conforme avec Zod', () => {
    const validRequest = {
      id: '123e4567-e89b-12d3-a456-426614174000',
      type: 'sms' as const,
      content: 'Vous avez recu 50000 FCFA de 97000000. Composez *880*1# pour valider.',
      metadata: {
        timestamp: new Date().toISOString(),
        sender: '+22997000000',
        userMode: 'standard' as const,
      },
    };

    const parsed = AnalysisRequestSchema.safeParse(validRequest);
    expect(parsed.success).toBe(true);
  });

  it('doit rejeter une demande d’analyse avec un contenu vide', () => {
    const invalidRequest = {
      id: 'req-001',
      type: 'sms' as const,
      content: '',
      metadata: {
        timestamp: new Date().toISOString(),
      },
    };

    const parsed = AnalysisRequestSchema.safeParse(invalidRequest);
    expect(parsed.success).toBe(false);
  });

  it('doit valider un résultat d’analyse complet avec Zod', () => {
    const validResult = {
      requestId: '123e4567-e89b-12d3-a456-426614174000',
      verdict: VERDICT_LEVELS.DANGER,
      source: ANALYSIS_SOURCES.LOCAL,
      confidence: 0.95,
      summary: 'Arnaque suspectée : tentative de manipulation par faux transfert.',
      reasons: [
        {
          title: 'Expéditeur suspect',
          detail: 'Le SMS provient d’un numéro ordinaire et non de l’opérateur.',
        },
      ],
      signals: [
        {
          code: 'SENDER_IS_INDIVIDUAL_NUMBER',
          category: 'sender' as const,
          severity: 'high' as const,
          title: 'Numéro expéditeur non officiel',
          description: 'Les vrais messages MTN et Moov proviennent du nom officiel de l’opérateur.',
        },
      ],
      recommendations: [
        'Ne composez aucun code USSD.',
        'Vérifiez votre solde via *880# (MTN) ou *855# (Moov).',
      ],
      officialCheckReminder: MANDATORY_SAFETY_REMINDERS.GENERAL,
      analyzedAt: new Date().toISOString(),
    };

    const parsed = AnalysisResultSchema.safeParse(validResult);
    expect(parsed.success).toBe(true);
  });

  it('doit vérifier que les canaux officiels Bénin (MTN et Moov) sont corrects', () => {
    expect(BENIN_OFFICIAL_CHANNELS.MTN_BENIN.USSD_BALANCE_CODE).toBe('*880#');
    expect(BENIN_OFFICIAL_CHANNELS.MOOV_BENIN.USSD_BALANCE_CODE).toBe('*855#');
  });

  it('doit valider le schéma de requête API', () => {
    const apiPayload = {
      request: {
        id: '123e4567-e89b-12d3-a456-426614174000',
        type: 'link' as const,
        content: 'http://mtn-promo-gain.free.bj/login',
        metadata: {
          timestamp: new Date().toISOString(),
        },
      },
    };

    const parsed = ApiAnalyzeRequestSchema.safeParse(apiPayload);
    expect(parsed.success).toBe(true);
  });
});
