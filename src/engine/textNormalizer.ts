import { SIGNAL_CATEGORIES, SIGNAL_SEVERITIES } from '../shared/signals';

export interface NormalizedText {
  original: string;
  normalized: string;
  signals: Array<{
    code: string;
    category: typeof SIGNAL_CATEGORIES[keyof typeof SIGNAL_CATEGORIES];
    severity: typeof SIGNAL_SEVERITIES[keyof typeof SIGNAL_SEVERITIES];
    title: string;
    description: string;
    evidence?: string;
  }>;
}

const SUSPICIOUS_PATTERNS = [
  { pattern: /[éèêë]/g, replacement: 'e', description: 'Accents normalisés' },
  { pattern: /[àâä]/g, replacement: 'a', description: 'Accents normalisés' },
  { pattern: /[îï]/g, replacement: 'i', description: 'Accents normalisés' },
  { pattern: /[ôö]/g, replacement: 'o', description: 'Accents normalisés' },
  { pattern: /[ùûü]/g, replacement: 'u', description: 'Accents normalisés' },
  { pattern: /[ç]/g, replacement: 'c', description: 'Cédille normalisée' },
  { pattern: /[ñ]/g, replacement: 'n', description: 'Tilde normalisé' },
];

const OBSCURED_PATTERNS = [
  { pattern: /[\u200B-\u200F\uFEFF]/g, replacement: '', code: 'ZERO_WIDTH_CHARS', severity: 'high' as const, description: 'Caractères de largeur zéro détectés (obfuscation)' },
  { pattern: /[❗⚠️🚨💰💵💸🎁🎉✨]/g, replacement: '', code: 'EMOJI_SPAM', severity: 'medium' as const, description: 'Émojis suspects utilisés pour attirer l\'attention' },
  { pattern: /\s{3,}/g, replacement: ' ', code: 'EXCESSIVE_WHITESPACE', severity: 'low' as const, description: 'Espaces excessifs (tentative d\'obfuscation)' },
];

const FRAUD_KEYWORDS = [
  { pattern: /\b(?:gain|gagné|gagnez|lotterie|loterie|tirage|prix|récompense)\b/gi, code: 'FAKE_LOTTERY', category: 'manipulation' as const, severity: 'high' as const },
  { pattern: /\b(?:urgent|urgence|immédiat|maintenant|vite|rapidement)\b/gi, code: 'URGENCY_PRESSURE', category: 'manipulation' as const, severity: 'high' as const },
  { pattern: /\b(?:bloqu[ée]|suspendu|fermé|expiré|verrouillé)\b/gi, code: 'ACCOUNT_THREAT', category: 'manipulation' as const, severity: 'high' as const },
  { pattern: /\b(?:remboursement|trop.perçu|trop perçu|erreur de crédit|crédit erroné)\b/gi, code: 'FAKE_REFUND_REQUEST', category: 'financial' as const, severity: 'critical' as const },
  { pattern: /\b(?:prêt|pret|credit|crédit|emprunt|avance)\b/gi, code: 'FAKE_LOAN_OFFER', category: 'financial' as const, severity: 'high' as const },
  { pattern: /\b(?:code\s*secret|code\s*confidentiel|mot\s*de\s*passe|pin)\b/gi, code: 'SECRET_CODE_REQUEST', category: 'ussd' as const, severity: 'critical' as const },
  { pattern: /\b(?:transférez|transfere|envoyez|renvoyez|retournez)\b/gi, code: 'TRANSFER_REQUEST', category: 'financial' as const, severity: 'high' as const },
  { pattern: /\b(?:frais|frais\s*de\s*traitement|commission|taxe)\b/gi, code: 'FAKE_FEES', category: 'financial' as const, severity: 'medium' as const },
  { pattern: /\b(?:agent|marchand|point\s*de\s*vente|distributeur)\b/gi, code: 'FAKE_AGENT', category: 'sender' as const, severity: 'medium' as const },
];

export function normalizeText(text: string): NormalizedText {
  const signals: NormalizedText['signals'] = [];
  let normalized = text;

  for (const { pattern, replacement, description } of SUSPICIOUS_PATTERNS) {
    if (pattern.test(normalized)) {
      normalized = normalized.replace(pattern, replacement);
      signals.push({
        code: 'NORMALIZATION_ACCENTS',
        category: SIGNAL_CATEGORIES.CONTENT_SYNTAX,
        severity: SIGNAL_SEVERITIES.LOW,
        title: 'Normalisation des accents',
        description,
      });
    }
  }

  for (const { pattern, replacement, code, severity, description } of OBSCURED_PATTERNS) {
    const matches = normalized.match(pattern);
    if (matches) {
      normalized = normalized.replace(pattern, replacement);
      signals.push({
        code,
        category: SIGNAL_CATEGORIES.CONTENT_SYNTAX,
        severity: SIGNAL_SEVERITIES[severity.toUpperCase() as keyof typeof SIGNAL_SEVERITIES],
        title: 'Obfuscation détectée',
        description,
        evidence: matches.slice(0, 5).join(', '),
      });
    }
  }

  for (const { pattern, code, category, severity } of FRAUD_KEYWORDS) {
    const matches = normalized.match(pattern);
    if (matches) {
      signals.push({
        code,
        category: SIGNAL_CATEGORIES[category.toUpperCase() as keyof typeof SIGNAL_CATEGORIES],
        severity: SIGNAL_SEVERITIES[severity.toUpperCase() as keyof typeof SIGNAL_SEVERITIES],
        title: 'Mot-clé frauduleux détecté',
        description: `Le mot-clé "${matches[0]}" est couramment utilisé dans les arnaques Mobile Money`,
        evidence: matches.slice(0, 3).join(', '),
      });
    }
  }

  normalized = normalized
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

  return {
    original: text,
    normalized,
    signals,
  };
}

export function extractUrls(text: string): string[] {
  const urlRegex = /(?:https?:\/\/|www\.)[^\s<>"{}|\\^`\[\]]+/gi;
  return text.match(urlRegex) || [];
}

export function extractUssdCodes(text: string): string[] {
  const ussdRegex = /(?:\*|\#)[\d\*#]{3,}(?:\#|\*)/g;
  return text.match(ussdRegex) || [];
}

export function extractPhoneNumbers(text: string): string[] {
  const phoneRegex = /(?:\+229|00229|0)[1-9]\d{7}/g;
  return text.match(phoneRegex) || [];
}