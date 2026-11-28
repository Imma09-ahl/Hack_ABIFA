import { SIGNAL_CATEGORIES, SIGNAL_SEVERITIES } from '../shared/signals';
import { BENIN_OFFICIAL_CHANNELS } from '../shared/constants';
import { normalizeText, extractUssdCodes, extractPhoneNumbers } from './textNormalizer';
import { analyzeAllLinks } from './linkAnalyzer';

export interface MessageAnalysisResult {
  signals: Array<{
    code: string;
    category: typeof SIGNAL_CATEGORIES[keyof typeof SIGNAL_CATEGORIES];
    severity: typeof SIGNAL_SEVERITIES[keyof typeof SIGNAL_SEVERITIES];
    title: string;
    description: string;
    evidence?: string;
  }>;
  normalizedText: string;
  detectedLanguage: 'fr' | 'fon' | 'yoruba' | 'unknown';
}

const OFFICIAL_SENDERS = [
  ...BENIN_OFFICIAL_CHANNELS.MTN_BENIN.OFFICIAL_SENDER_TAGS,
  ...BENIN_OFFICIAL_CHANNELS.MOOV_BENIN.OFFICIAL_SENDER_TAGS,
];

const SENDER_PATTERNS = {
  official: /^(?:MTN\s*MoMo|MTN|Moov\s*Money|Moov\s*Money|MobileMoney)$/i,
  shortCode: /^\d{3,5}$/,
  individualNumber: /^(?:\+229|00229|0)[1-9]\d{7}$/,
};

const FRAUD_PATTERNS = [
  {
    pattern: /\b(?:vous\s+avez\s+reçu|votre\s+compte\s+a\s+été\s+crédité|crédit\s+de|montant\s+de)\s+\d+[.,]?\d*\s*(?:FCFA|F\s*CFA|francs?)\b/gi,
    code: 'FAKE_CREDIT_ALERT',
    category: 'financial' as const,
    severity: 'critical' as const,
    title: 'Fausse alerte de crédit',
    description: 'Message simulant une réception d\'argent pour vous inciter à rembourser',
  },
  {
    pattern: /\b(?:trop.perçu|trop\s+perçu|erreur\s+de\s+crédit|crédit\s+erroné|remboursez|renvoyez)\b/gi,
    code: 'FAKE_OVERPAYMENT',
    category: 'financial' as const,
    severity: 'critical' as const,
    title: 'Faux trop-perçu',
    description: 'Arnaque classique : on vous dit qu\'on vous a envoyé trop d\'argent par erreur',
  },
  {
    pattern: /\b(?:composez|tapez|entrez)\s*(?:\*|\#)\d+[\*\#]\d+[\*\#]\d*(?:\#|\*)\b/gi,
    code: 'MALICIOUS_USSD_INSTRUCTION',
    category: 'ussd' as const,
    severity: 'critical' as const,
    title: 'Instruction USSD malveillante',
    description: 'On vous demande de composer un code USSD qui effectue un transfert',
  },
  {
    pattern: /\b(?:cliquez|appuyez|suivez)\s+(?:sur\s+)?(?:le\s+lien|ce\s+lien|ici)\b/gi,
    code: 'CLICK_LINK_INSTRUCTION',
    category: 'link' as const,
    severity: 'high' as const,
    title: 'Incitation à cliquer sur un lien',
    description: 'Message vous poussant à cliquer vers un site de phishing',
  },
  {
    pattern: /\b(?:votre\s+compte\s+(?:sera|va\s+être)\s+(?:bloqu[ée]|suspendu|fermé)|risque\s+de\s+blocage|blocage\s+imminent)\b/gi,
    code: 'ACCOUNT_BLOCK_THREAT',
    category: 'manipulation' as const,
    severity: 'high' as const,
    title: 'Menace de blocage de compte',
    description: 'Pression psychologique pour vous forcer à agir rapidement',
  },
  {
    pattern: /\b(?:agent\s+momo|agent\s+mobile\s+money|point\s+de\s+vente|distributeur\s+agréé)\b/gi,
    code: 'FAKE_AGENT_CLAIM',
    category: 'sender' as const,
    severity: 'medium' as const,
    title: 'Fausse qualité d\'agent',
    description: 'L\'expéditeur se fait passer pour un agent officiel',
  },
  {
    pattern: /\b(?:gagn[ée]|lotterie|loterie|tirage\s+au\s+sort|prix\s+gagné|récompense)\b/gi,
    code: 'FAKE_WINNING_NOTIFICATION',
    category: 'manipulation' as const,
    severity: 'high' as const,
    title: 'Fausse notification de gain',
    description: 'On vous annonce un gain fictif pour récupérer vos informations',
  },
  {
    pattern: /\b(?:frais\s+de\s+traitement|frais\s+de\s+transfert|commission|taxe\s+de\s+récupération)\b/gi,
    code: 'FAKE_FEES_REQUEST',
    category: 'financial' as const,
    severity: 'medium' as const,
    title: 'Demande de frais fictifs',
    description: 'On vous demande de payer des frais pour "débloquer" un gain ou un transfert',
  },
  {
    pattern: /\b(?:code\s*secret|code\s*confidentiel|mot\s*de\s*passe|PIN|identifiant)\b/gi,
    code: 'SECRET_CODE_REQUEST',
    category: 'ussd' as const,
    severity: 'critical' as const,
    title: 'Demande de code secret',
    description: 'Jamais un opérateur ne vous demandera votre code secret par SMS',
  },
];

const LEGITIMATE_PATTERNS = [
  {
    pattern: /\b(?:solde|balance)\s*(?:actuel|disponible|est\s+de)\s*:?\s*\d+[.,]?\d*\s*(?:FCFA|F\s*CFA|francs?)\b/gi,
    code: 'LEGITIMATE_BALANCE_INFO',
    category: 'content_syntax' as const,
    severity: 'low' as const,
    title: 'Information de solde légitime',
    description: 'Format typique d\'une vraie notification de solde',
  },
  {
    pattern: /\b(?:reçu|reception|transfert\s+reçu)\s+de\s+\d+[.,]?\d*\s*(?:FCFA|F\s*CFA|francs?)\s+de\s+(?:MTN|Moov|MobileMoney)\b/gi,
    code: 'LEGITIMATE_TRANSFER_RECEIVED',
    category: 'content_syntax' as const,
    severity: 'low' as const,
    title: 'Notification de transfert légitime',
    description: 'Format standard de confirmation de réception',
  },
];

function detectLanguage(text: string): 'fr' | 'fon' | 'yoruba' | 'unknown' {
  const lowerText = text.toLowerCase();
  
  const fonWords = ['wè', 'kò', 'ɖò', 'gbè', 'dà', 'mí', 'wó', 'ùn', 'kpɔ́', 'vlɛ̀'];
  const yorubaWords = ['ṣé', 'bí', 'ní', 'wá', 'lọ', 'ra', 'mú', 'jẹ', 'kò', 'ṣí'];
  
  let fonCount = 0;
  let yorubaCount = 0;
  
  for (const word of fonWords) {
    if (lowerText.includes(word)) fonCount++;
  }
  for (const word of yorubaWords) {
    if (lowerText.includes(word)) yorubaCount++;
  }
  
  if (fonCount > yorubaCount && fonCount > 0) return 'fon';
  if (yorubaCount > fonCount && yorubaCount > 0) return 'yoruba';
  if (/[àâäéèêëîïôöùûüç]/i.test(text)) return 'fr';
  return 'unknown';
}

function analyzeSender(sender: string): MessageAnalysisResult['signals'] {
  const signals: MessageAnalysisResult['signals'] = [];
  
  if (OFFICIAL_SENDERS.some(s => sender.toLowerCase().includes(s.toLowerCase()))) {
    return signals;
  }
  
  if (SENDER_PATTERNS.individualNumber.test(sender)) {
    signals.push({
      code: 'SENDER_IS_INDIVIDUAL_NUMBER',
      category: SIGNAL_CATEGORIES.SENDER,
      severity: SIGNAL_SEVERITIES.HIGH,
      title: 'Expéditeur : numéro individuel',
      description: 'Les vrais SMS MTN/Moov viennent d\'un tag officiel (ex: "MTN MoMo"), pas d\'un numéro de téléphone',
      evidence: sender,
    });
  } else if (!SENDER_PATTERNS.shortCode.test(sender) && !SENDER_PATTERNS.official.test(sender)) {
    signals.push({
      code: 'SENDER_UNKNOWN_FORMAT',
      category: SIGNAL_CATEGORIES.SENDER,
      severity: SIGNAL_SEVERITIES.MEDIUM,
      title: 'Format d\'expéditeur inhabituel',
      description: 'L\'expéditeur ne correspond pas aux formats officiels connus',
      evidence: sender,
    });
  }
  
  return signals;
}

export function analyzeMessage(content: string, sender?: string): MessageAnalysisResult {
  const allSignals: MessageAnalysisResult['signals'] = [];
  
  if (sender) {
    allSignals.push(...analyzeSender(sender));
  }
  
  const { normalized, signals: normSignals } = normalizeText(content);
  allSignals.push(...normSignals);
  
  for (const { pattern, code, category, severity, title, description } of FRAUD_PATTERNS) {
    const matches = content.match(pattern);
    if (matches) {
      allSignals.push({
        code,
        category: SIGNAL_CATEGORIES[category.toUpperCase() as keyof typeof SIGNAL_CATEGORIES],
        severity: SIGNAL_SEVERITIES[severity.toUpperCase() as keyof typeof SIGNAL_SEVERITIES],
        title,
        description,
        evidence: matches.slice(0, 3).join(' | '),
      });
    }
  }
  
  for (const { pattern, code, category, severity, title, description } of LEGITIMATE_PATTERNS) {
    const matches = content.match(pattern);
    if (matches) {
      allSignals.push({
        code,
        category: SIGNAL_CATEGORIES[category.toUpperCase() as keyof typeof SIGNAL_CATEGORIES],
        severity: SIGNAL_SEVERITIES[severity.toUpperCase() as keyof typeof SIGNAL_SEVERITIES],
        title,
        description,
        evidence: matches.slice(0, 2).join(' | '),
      });
    }
  }
  
  const ussdCodes = extractUssdCodes(content);
  if (ussdCodes.length > 0) {
    for (const code of ussdCodes) {
      if (code.includes('*880*') || code.includes('*855*')) {
        const hasTransferPattern = /\*\d+\*\d+\*/.test(code);
        if (hasTransferPattern) {
          allSignals.push({
            code: 'TRANSFER_USSD_CODE',
            category: SIGNAL_CATEGORIES.USSD,
            severity: SIGNAL_SEVERITIES.CRITICAL,
            title: 'Code USSD de transfert détecté',
            description: 'Ce code USSD effectue un transfert d\'argent (pas une consultation de solde)',
            evidence: code,
          });
        }
      }
    }
  }
  
  const phoneNumbers = extractPhoneNumbers(content);
  if (phoneNumbers.length > 0) {
    allSignals.push({
      code: 'PHONE_NUMBER_IN_MESSAGE',
      category: SIGNAL_CATEGORIES.SENDER,
      severity: SIGNAL_SEVERITIES.MEDIUM,
      title: 'Numéro de téléphone dans le message',
      description: 'Présence d\'un numéro de téléphone (possible numéro de rappel frauduleux)',
      evidence: phoneNumbers.join(', '),
    });
  }
  
  const linkResults = analyzeAllLinks(content);
  for (const linkResult of linkResults) {
    if (linkResult.isSuspicious) {
      allSignals.push(...linkResult.signals);
    }
  }
  
  return {
    signals: allSignals,
    normalizedText: normalized,
    detectedLanguage: detectLanguage(content),
  };
}