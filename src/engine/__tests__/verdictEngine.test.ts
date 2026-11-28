import { describe, it, expect } from 'vitest';
import { computeVerdict, createLocalAnalysisResult, shouldQueueForAI, VERDICT_LEVELS } from '../verdictEngine';
import { SIGNAL_SEVERITIES, SIGNAL_CATEGORIES } from '../../shared/signals';

describe('verdictEngine', () => {
  const baseInput = {
    requestId: 'test-123',
    analysisType: 'sms' as const,
    source: 'local' as const,
  };

  const createSignal = (overrides: Partial<{
    code: string;
    category: typeof SIGNAL_CATEGORIES[keyof typeof SIGNAL_CATEGORIES];
    severity: typeof SIGNAL_SEVERITIES[keyof typeof SIGNAL_SEVERITIES];
  }> = {}) => ({
    code: overrides.code || 'TEST_SIGNAL',
    category: overrides.category || SIGNAL_CATEGORIES.CONTENT_SYNTAX,
    severity: overrides.severity || SIGNAL_SEVERITIES.LOW,
    title: 'Test Signal',
    description: 'Description de test',
  });

  it('should return nothing_suspicious_detected for no signals', () => {
    const result = computeVerdict({ ...baseInput, signals: [] });
    expect(result.verdict).toBe(VERDICT_LEVELS.NOTHING_SUSPICIOUS);
    expect(result.confidence).toBeGreaterThan(0);
    expect(result.signals).toHaveLength(0);
  });

  it('should return danger for critical signals', () => {
    const signals = [
      createSignal({ code: 'SECRET_CODE_REQUEST', category: SIGNAL_CATEGORIES.USSD, severity: SIGNAL_SEVERITIES.CRITICAL }),
    ];
    const result = computeVerdict({ ...baseInput, signals });
    expect(result.verdict).toBe(VERDICT_LEVELS.DANGER);
    expect(result.confidence).toBeGreaterThanOrEqual(0.7);
  });

  it('should return danger for transfer USSD code', () => {
    const signals = [
      createSignal({ code: 'TRANSFER_USSD_CODE', category: SIGNAL_CATEGORIES.USSD, severity: SIGNAL_SEVERITIES.CRITICAL }),
    ];
    const result = computeVerdict({ ...baseInput, signals });
    expect(result.verdict).toBe(VERDICT_LEVELS.DANGER);
  });

  it('should return danger for fake overpayment', () => {
    const signals = [
      createSignal({ code: 'FAKE_OVERPAYMENT', category: SIGNAL_CATEGORIES.FINANCIAL, severity: SIGNAL_SEVERITIES.CRITICAL }),
    ];
    const result = computeVerdict({ ...baseInput, signals });
    expect(result.verdict).toBe(VERDICT_LEVELS.DANGER);
  });

  it('should return doute for high signals', () => {
    const signals = [
      createSignal({ code: 'FAKE_LOAN_OFFER', category: SIGNAL_CATEGORIES.FINANCIAL, severity: SIGNAL_SEVERITIES.HIGH }),
    ];
    const result = computeVerdict({ ...baseInput, signals });
    expect(result.verdict).toBe(VERDICT_LEVELS.DOUTE);
  });

  it('should return doute for multiple categories', () => {
    const signals = [
      createSignal({ code: 'URGENCY_PRESSURE', category: SIGNAL_CATEGORIES.MANIPULATION, severity: SIGNAL_SEVERITIES.MEDIUM }),
      createSignal({ code: 'FAKE_AGENT', category: SIGNAL_CATEGORIES.SENDER, severity: SIGNAL_SEVERITIES.MEDIUM }),
    ];
    const result = computeVerdict({ ...baseInput, signals });
    expect(result.verdict).toBe(VERDICT_LEVELS.DOUTE);
  });

  it('should return nothing_suspicious_detected for only low signals', () => {
    const signals = [
      createSignal({ severity: SIGNAL_SEVERITIES.LOW }),
      createSignal({ severity: SIGNAL_SEVERITIES.LOW }),
    ];
    const result = computeVerdict({ ...baseInput, signals });
    expect(result.verdict).toBe(VERDICT_LEVELS.NOTHING_SUSPICIOUS);
  });

  it('should include official check reminder', () => {
    const result = computeVerdict({ ...baseInput, signals: [] });
    expect(result.officialCheckReminder).toContain('*880#');
    expect(result.officialCheckReminder).toContain('*855#');
  });

  it('should include recommendations based on verdict', () => {
    const dangerResult = computeVerdict({
      ...baseInput,
      signals: [createSignal({ severity: SIGNAL_SEVERITIES.CRITICAL })],
    });
    expect(dangerResult.recommendations.length).toBeGreaterThan(0);
    expect(dangerResult.recommendations.some(r => r.includes('USSD'))).toBe(true);
  });

  it('should add agent-specific recommendation', () => {
    const result = computeVerdict({
      ...baseInput,
      signals: [],
      userMode: 'agent',
    });
    expect(result.recommendations[0]).toContain('agent');
  });

  it('should create local analysis result', () => {
    const result = createLocalAnalysisResult({ ...baseInput, signals: [] });
    expect(result.source).toBe('local');
  });

  it('should queue for AI when verdict is doute', () => {
    const result = computeVerdict({
      ...baseInput,
      signals: [createSignal({ severity: SIGNAL_SEVERITIES.HIGH })],
    });
    expect(shouldQueueForAI(result)).toBe(true);
  });

  it('should queue for AI when confidence is low', () => {
    const result = computeVerdict({
      ...baseInput,
      signals: [createSignal({ severity: SIGNAL_SEVERITIES.MEDIUM })],
    });
    expect(shouldQueueForAI(result)).toBe(true);
  });

  it('should not queue for AI when confident danger', () => {
    const result = computeVerdict({
      ...baseInput,
      signals: [createSignal({ severity: SIGNAL_SEVERITIES.CRITICAL })],
    });
    expect(shouldQueueForAI(result)).toBe(false);
  });

  it('should limit reasons to 5', () => {
    const signals = Array.from({ length: 10 }, (_, i) => 
      createSignal({ code: `SIGNAL_${i}`, severity: SIGNAL_SEVERITIES.MEDIUM })
    );
    const result = computeVerdict({ ...baseInput, signals });
    expect(result.reasons.length).toBeLessThanOrEqual(5);
  });
});