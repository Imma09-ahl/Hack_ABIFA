import { VERDICT_LEVELS, ANALYSIS_SOURCES, type VerdictLevel, type AnalysisSource } from '../shared/verdict';
import { MANDATORY_SAFETY_REMINDERS, DEFAULT_ACTION_RECOMMENDATIONS } from '../shared/constants';
import { type FraudSignal } from '../shared/signals';

export interface VerdictInput {
  requestId: string;
  signals: FraudSignal[];
  analysisType: 'sms' | 'link' | 'screenshot';
  source: AnalysisSource;
  userMode?: 'standard' | 'agent';
}

export interface VerdictOutput {
  verdict: VerdictLevel;
  confidence: number;
  summary: string;
  reasons: Array<{ title: string; detail: string; signalCode?: string }>;
  signals: FraudSignal[];
  recommendations: string[];
  officialCheckReminder: string;
  analyzedAt: string;
}

const SEVERITY_WEIGHTS = {
  critical: 1.0,
  high: 0.7,
  medium: 0.4,
  low: 0.1,
} as const;

const CATEGORY_WEIGHTS = {
  ussd: 1.0,
  financial: 0.9,
  link: 0.8,
  manipulation: 0.7,
  sender: 0.6,
  content_syntax: 0.3,
} as const;

function calculateSignalScore(signal: FraudSignal): number {
  const severityWeight = SEVERITY_WEIGHTS[signal.severity as keyof typeof SEVERITY_WEIGHTS] || 0;
  const categoryWeight = CATEGORY_WEIGHTS[signal.category as keyof typeof CATEGORY_WEIGHTS] || 0.3;
  return severityWeight * categoryWeight;
}

function hasCriticalSignal(signals: FraudSignal[]): boolean {
  return signals.some(s => s.severity === 'critical');
}

function hasHighSignal(signals: FraudSignal[]): boolean {
  return signals.some(s => s.severity === 'high');
}

function getUniqueCategories(signals: FraudSignal[]): Set<string> {
  return new Set(signals.map(s => s.category));
}

export function computeVerdict(input: VerdictInput): VerdictOutput {
  const { requestId, signals, analysisType, source, userMode } = input;
  const analyzedAt = new Date().toISOString();
  
  const officialCheckReminder = MANDATORY_SAFETY_REMINDERS.GENERAL;
  
  if (signals.length === 0) {
    return {
      verdict: VERDICT_LEVELS.NOTHING_SUSPICIOUS,
      confidence: 0.6,
      summary: 'Aucun signal d\'arnaque connu détecté dans ce contenu.',
      reasons: [{
        title: 'Analyse sans anomalie',
        detail: 'Les vérifications locales n\'ont révélé aucun motif frauduleux connu.',
      }],
      signals: [],
      recommendations: DEFAULT_ACTION_RECOMMENDATIONS.nothing_suspicious_detected,
      officialCheckReminder,
      analyzedAt,
    };
  }
  
  const totalScore = signals.reduce((sum, signal) => sum + calculateSignalScore(signal), 0);
  const uniqueCategories = getUniqueCategories(signals);
  const categoryCount = uniqueCategories.size;
  
  const hasCritical = hasCriticalSignal(signals);
  const hasHigh = hasHighSignal(signals);
  
  let verdict: VerdictLevel;
  let confidence: number;
  let summary: string;
  const reasons: VerdictOutput['reasons'] = [];
  
  if (hasCritical) {
    verdict = VERDICT_LEVELS.DANGER;
    confidence = Math.min(0.9, 0.7 + totalScore * 0.1);
    summary = '⚠️ DANGER : Éléments frauduleux certains détectés. Ne suivez aucune instruction de ce message.';
    reasons.push({
      title: 'Signal critique détecté',
      detail: 'Au moins un élément de fraude certain a été identifié (ex: demande de code secret, code USSD de transfert, faux trop-perçu).',
      signalCode: signals.find(s => s.severity === 'critical')?.code,
    });
  } else if (hasHigh || (categoryCount >= 2 && totalScore > 0.5)) {
    verdict = VERDICT_LEVELS.DOUTE;
    confidence = Math.min(0.8, 0.5 + totalScore * 0.15);
    summary = '⚠️ DOUTE : Anomalies détectées. Prudence extrême recommandée avant toute action.';
    reasons.push({
      title: 'Signaux suspects multiples',
      detail: `${signals.length} signal(s) détecté(s) dans ${categoryCount} catégorie(s) différente(s). La combinaison suggère une tentative d'arnaque.`,
      signalCode: signals[0]?.code,
    });
  } else {
    verdict = VERDICT_LEVELS.NOTHING_SUSPICIOUS;
    confidence = Math.max(0.4, 0.7 - totalScore * 0.2);
    summary = 'Aucun signal d\'arnaque courant détecté, mais restez vigilant.';
    reasons.push({
      title: 'Signaux de faible intensité',
      detail: 'Quelques indices mineurs ont été notés, mais aucun ne caractérise formellement une arnaque connue.',
      signalCode: signals[0]?.code,
    });
  }
  
  for (const signal of signals.slice(0, 3)) {
    reasons.push({
      title: signal.title,
      detail: signal.description,
      signalCode: signal.code,
    });
  }
  
  const baseRecommendations = DEFAULT_ACTION_RECOMMENDATIONS[verdict] || DEFAULT_ACTION_RECOMMENDATIONS.nothing_suspicious_detected;
  const recommendations = [...baseRecommendations];
  
  if (userMode === 'agent') {
    recommendations.unshift('En tant qu\'agent, ne validez aucune opération sans confirmation du client via son propre téléphone.');
  }
  
  return {
    verdict,
    confidence: Math.round(confidence * 100) / 100,
    summary,
    reasons: reasons.slice(0, 5),
    signals,
    recommendations,
    officialCheckReminder,
    analyzedAt,
  };
}

export function createLocalAnalysisResult(input: VerdictInput): VerdictOutput {
  return computeVerdict({ ...input, source: ANALYSIS_SOURCES.LOCAL });
}

export function shouldQueueForAI(verdict: VerdictOutput): boolean {
  return verdict.verdict === VERDICT_LEVELS.DOUTE || verdict.confidence < 0.7;
}