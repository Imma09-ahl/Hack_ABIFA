import { SIGNAL_CATEGORIES, SIGNAL_SEVERITIES } from '../shared/signals';

export interface DomainMatchResult {
  isOfficial: boolean;
  officialOperator?: 'MTN' | 'MOOV';
  isSuspicious: boolean;
  similarityScore: number;
  signals: Array<{
    code: string;
    category: typeof SIGNAL_CATEGORIES[keyof typeof SIGNAL_CATEGORIES];
    severity: typeof SIGNAL_SEVERITIES[keyof typeof SIGNAL_SEVERITIES];
    title: string;
    description: string;
    evidence?: string;
  }>;
}

const OFFICIAL_DOMAINS = {
  MTN: [
    'mtn.bj',
    'momobusiness.mtn.bj',
    'mobilemoney.mtn.bj',
    'mtnmomo.bj',
    'mtn-benin.com',
  ],
  MOOV: [
    'moov-africa.bj',
    'moovmoney.bj',
    'moov.bj',
    'moov-africa.com',
  ],
} as const;

const SUSPICIOUS_TLDS = [
  '.tk', '.ml', '.ga', '.cf', '.gq', '.xyz', '.top', '.club', '.online',
  '.site', '.website', '.space', '.tech', '.info', '.cc', '.pw',
];

const FREE_HOSTING_DOMAINS = [
  'github.io',
  'gitlab.io',
  'netlify.app',
  'vercel.app',
  'herokuapp.com',
  'firebaseapp.com',
  'web.app',
  'pages.dev',
  '000webhostapp.com',
  'infinityfree.com',
  'freehosting.com',
  'byethost.com',
  'awardspace.com',
  'freewebhostingarea.com',
  'sites.google.com',
  'blogspot.com',
  'wordpress.com',
  'wixsite.com',
  'weebly.com',
];

const TYPOSQUATTING_PATTERNS = [
  { official: 'mtn.bj', variants: ['mtn-bj.com', 'mtnbj.com', 'mtn-benin.com', 'mtn-benin.bj', 'mtnmomo.bj', 'mtn-mobilemoney.bj', 'mtnmobilemoney.bj', 'mtn-service.bj', 'mtn-service.com'] },
  { official: 'momobusiness.mtn.bj', variants: ['momobusiness-mtn.bj', 'momobusiness.mtn-bj.com', 'momo-business.mtn.bj', 'momo-business-mtn.bj'] },
  { official: 'moov-africa.bj', variants: ['moovafrica.bj', 'moov-africa-bj.com', 'moovafrica-bj.com', 'moov-money.bj', 'moovmoney-bj.com'] },
  { official: 'moovmoney.bj', variants: ['moov-money.bj', 'moovmoney-bj.com', 'moov-money-bj.com', 'moovmoney.benin', 'moov-money.benin'] },
];

function extractDomain(url: string): string {
  try {
    const cleanUrl = url.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0].split('?')[0].split('#')[0];
    return cleanUrl.toLowerCase();
  } catch {
    return '';
  }
}

function calculateSimilarity(str1: string, str2: string): number {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;
  
  if (longer.length === 0) return 1.0;
  
  const editDistance = levenshteinDistance(longer, shorter);
  return (longer.length - editDistance) / longer.length;
}

function levenshteinDistance(str1: string, str2: string): number {
  const matrix: number[][] = [];
  
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }
  
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }
  
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  
  return matrix[str2.length][str1.length];
}

function isSubdomainOf(domain: string, officialDomain: string): boolean {
  return domain === officialDomain || domain.endsWith('.' + officialDomain);
}

export function analyzeDomain(url: string): DomainMatchResult {
  const domain = extractDomain(url);
  const signals: DomainMatchResult['signals'] = [];
  
  if (!domain) {
    return {
      isOfficial: false,
      isSuspicious: true,
      similarityScore: 0,
      signals: [{
        code: 'INVALID_DOMAIN',
        category: SIGNAL_CATEGORIES.LINK,
        severity: SIGNAL_SEVERITIES.HIGH,
        title: 'Domaine invalide',
        description: 'Impossible d\'extraire un domaine valide de l\'URL',
        evidence: url,
      }],
    };
  }

  let isOfficial = false;
  let officialOperator: 'MTN' | 'MOOV' | undefined;
  let maxSimilarity = 0;

  for (const [operator, domains] of Object.entries(OFFICIAL_DOMAINS)) {
    for (const officialDomain of domains) {
      if (isSubdomainOf(domain, officialDomain)) {
        isOfficial = true;
        officialOperator = operator as 'MTN' | 'MOOV';
        maxSimilarity = 1.0;
      }
      
      const similarity = calculateSimilarity(domain, officialDomain);
      maxSimilarity = Math.max(maxSimilarity, similarity);
      
      if (similarity > 0.7 && similarity < 1.0) {
        signals.push({
          code: 'TYPOQUATTING_DETECTED',
          category: SIGNAL_CATEGORIES.LINK,
          severity: SIGNAL_SEVERITIES.CRITICAL,
          title: 'Typosquatting détecté',
          description: `Le domaine "${domain}" ressemble fortement au domaine officiel "${officialDomain}" (similarité: ${Math.round(similarity * 100)}%)`,
          evidence: `Domaine suspect: ${domain} | Officiel: ${officialDomain}`,
        });
      }
    }
  }

  for (const { official, variants } of TYPOSQUATTING_PATTERNS) {
    if (variants.includes(domain)) {
      signals.push({
        code: 'KNOWN_TYPOSQUATTING',
        category: SIGNAL_CATEGORIES.LINK,
        severity: SIGNAL_SEVERITIES.CRITICAL,
        title: 'Domaine de typosquatting connu',
        description: `Le domaine "${domain}" est un domaine de typosquatting connu imitant "${official}"`,
        evidence: domain,
      });
      maxSimilarity = Math.max(maxSimilarity, 0.9);
    }
  }

  if (!isOfficial) {
    for (const tld of SUSPICIOUS_TLDS) {
      if (domain.endsWith(tld)) {
        signals.push({
          code: 'SUSPICIOUS_TLD',
          category: SIGNAL_CATEGORIES.LINK,
          severity: SIGNAL_SEVERITIES.HIGH,
          title: 'Extension de domaine suspecte',
          description: `L'extension "${tld}" est fréquemment utilisée pour des sites de phishing`,
          evidence: domain,
        });
        maxSimilarity = Math.max(maxSimilarity, 0.8);
      }
    }

    for (const hosting of FREE_HOSTING_DOMAINS) {
      if (domain === hosting || domain.endsWith('.' + hosting)) {
        signals.push({
          code: 'FREE_HOSTING_DOMAIN',
          category: SIGNAL_CATEGORIES.LINK,
          severity: SIGNAL_SEVERITIES.MEDIUM,
          title: 'Hébergement gratuit suspect',
          description: `Le domaine utilise un hébergement gratuit (${hosting}) souvent utilisé pour du phishing`,
          evidence: domain,
        });
        maxSimilarity = Math.max(maxSimilarity, 0.7);
      }
    }

    const subdomainCount = domain.split('.').length - 1;
    if (subdomainCount > 2) {
      signals.push({
        code: 'EXCESSIVE_SUBDOMAINS',
        category: SIGNAL_CATEGORIES.LINK,
        severity: SIGNAL_SEVERITIES.MEDIUM,
        title: 'Sous-domaines excessifs',
        description: `Le domaine possède ${subdomainCount} niveaux de sous-domaines (technique de masquage)`,
        evidence: domain,
      });
      maxSimilarity = Math.max(maxSimilarity, 0.6);
    }
  }

  return {
    isOfficial,
    officialOperator,
    isSuspicious: signals.length > 0,
    similarityScore: maxSimilarity,
    signals,
  };
}

export function isOfficialDomain(domain: string): { isOfficial: boolean; operator?: 'MTN' | 'MOOV' } {
  const cleanDomain = extractDomain(domain);
  
  for (const [operator, domains] of Object.entries(OFFICIAL_DOMAINS)) {
    for (const officialDomain of domains) {
      if (isSubdomainOf(cleanDomain, officialDomain)) {
        return { isOfficial: true, operator: operator as 'MTN' | 'MOOV' };
      }
    }
  }
  
  return { isOfficial: false };
}