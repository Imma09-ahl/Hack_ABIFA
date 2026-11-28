import { SIGNAL_CATEGORIES, SIGNAL_SEVERITIES } from '../shared/signals';
import { analyzeDomain } from './domainMatcher';
import { extractUrls } from './textNormalizer';

export interface LinkAnalysisResult {
  url: string;
  isSuspicious: boolean;
  signals: Array<{
    code: string;
    category: typeof SIGNAL_CATEGORIES[keyof typeof SIGNAL_CATEGORIES];
    severity: typeof SIGNAL_SEVERITIES[keyof typeof SIGNAL_SEVERITIES];
    title: string;
    description: string;
    evidence?: string;
  }>;
}

const URL_SHORTENERS = [
  'bit.ly', 'tinyurl.com', 'short.link', 'cutt.ly', 'rebrand.ly',
  't.co', 'goo.gl', 'ow.ly', 'is.gd', 'v.gd', 'tiny.cc',
  'shorturl.at', 'rb.gy', 'short.io', 'urlzs.com', 'clck.ru',
];

const SUSPICIOUS_PATH_KEYWORDS = [
  'verify', 'validation', 'confirm', 'update', 'security', 'login',
  'signin', 'account', 'password', 'pin', 'otp', 'reset', 'unlock',
  'activate', 'verify-account', 'validate', 'authentication', 'momo',
  'mobile-money', 'mtn-momo', 'moov-money', 'credit', 'refund',
  'transaction', 'transfer', 'payment', 'wallet', 'balance',
];

const IP_ADDRESS_REGEX = /^(?:https?:\/\/)?(?:\d{1,3}\.){3}\d{1,3}(?:\:\d+)?/;

export function analyzeLink(url: string): LinkAnalysisResult {
  const signals: LinkAnalysisResult['signals'] = [];
  let isSuspicious = false;

  const domainResult = analyzeDomain(url);
  if (domainResult.isSuspicious) {
    isSuspicious = true;
    signals.push(...domainResult.signals);
  }

  if (domainResult.isOfficial) {
    return { url, isSuspicious: false, signals: [] };
  }

  for (const shortener of URL_SHORTENERS) {
    if (url.includes(shortener)) {
      isSuspicious = true;
      signals.push({
        code: 'URL_SHORTENER',
        category: SIGNAL_CATEGORIES.LINK,
        severity: SIGNAL_SEVERITIES.HIGH,
        title: 'Raccourcisseur d\'URL détecté',
        description: `L'URL utilise un raccourcisseur (${shortener}) qui masque la destination réelle`,
        evidence: url,
      });
      break;
    }
  }

  if (IP_ADDRESS_REGEX.test(url)) {
    isSuspicious = true;
    signals.push({
      code: 'IP_ADDRESS_URL',
      category: SIGNAL_CATEGORIES.LINK,
      severity: SIGNAL_SEVERITIES.CRITICAL,
      title: 'Adresse IP directe dans l\'URL',
      description: 'L\'URL utilise une adresse IP au lieu d\'un nom de domaine (technique de phishing)',
      evidence: url,
    });
  }

  try {
    const urlObj = new URL(url.startsWith('http') ? url : 'http://' + url);
    const path = urlObj.pathname.toLowerCase();
    
    for (const keyword of SUSPICIOUS_PATH_KEYWORDS) {
      if (path.includes(keyword)) {
        isSuspicious = true;
        signals.push({
          code: 'SUSPICIOUS_PATH_KEYWORD',
          category: SIGNAL_CATEGORIES.LINK,
          severity: SIGNAL_SEVERITIES.MEDIUM,
          title: 'Mot-clé suspect dans l\'URL',
          description: `Le chemin de l'URL contient "${keyword}" (tentative de phishing crédentielle)`,
          evidence: url,
        });
        break;
      }
    }

    const queryParams = urlObj.searchParams;
    const suspiciousParams = ['token', 'otp', 'pin', 'password', 'credential', 'session', 'auth', 'redirect', 'return_url'];
    for (const param of suspiciousParams) {
      if (queryParams.has(param)) {
        isSuspicious = true;
        signals.push({
          code: 'SUSPICIOUS_QUERY_PARAM',
          category: SIGNAL_CATEGORIES.LINK,
          severity: SIGNAL_SEVERITIES.HIGH,
          title: 'Paramètre de requête suspect',
          description: `L'URL contient un paramètre "${param}" souvent utilisé pour voler des identifiants`,
          evidence: url,
        });
        break;
      }
    }
  } catch {
    signals.push({
      code: 'MALFORMED_URL',
      category: SIGNAL_CATEGORIES.LINK,
      severity: SIGNAL_SEVERITIES.MEDIUM,
      title: 'URL malformée',
      description: 'Impossible de parser l\'URL correctement',
      evidence: url,
    });
    isSuspicious = true;
  }

  const httpsMissing = !url.startsWith('https://') && !url.startsWith('http://localhost');
  if (httpsMissing && !domainResult.isOfficial) {
    signals.push({
      code: 'NO_HTTPS',
      category: SIGNAL_CATEGORIES.LINK,
      severity: SIGNAL_SEVERITIES.LOW,
      title: 'Pas de HTTPS',
      description: 'Le site n\'utilise pas HTTPS (connexion non sécurisée)',
      evidence: url,
    });
  }

  return { url, isSuspicious, signals };
}

export function analyzeAllLinks(text: string): LinkAnalysisResult[] {
  const urls = extractUrls(text);
  return urls.map(analyzeLink);
}

export function getMostSevereLinkSignal(results: LinkAnalysisResult[]): LinkAnalysisResult['signals'][0] | null {
  const allSignals = results.flatMap(r => r.signals);
  if (allSignals.length === 0) return null;
  
  const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
  return allSignals.reduce((max, signal) => 
    severityOrder[signal.severity as keyof typeof severityOrder] > severityOrder[max.severity as keyof typeof severityOrder] 
      ? signal : max
  );
}