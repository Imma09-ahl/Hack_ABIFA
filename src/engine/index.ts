export { normalizeText, extractUrls, extractUssdCodes, extractPhoneNumbers } from './textNormalizer';
export type { NormalizedText } from './textNormalizer';

export { analyzeDomain, isOfficialDomain } from './domainMatcher';
export type { DomainMatchResult } from './domainMatcher';

export { analyzeLink, analyzeAllLinks, getMostSevereLinkSignal } from './linkAnalyzer';
export type { LinkAnalysisResult } from './linkAnalyzer';

export { analyzeMessage } from './messageAnalyzer';
export type { MessageAnalysisResult } from './messageAnalyzer';

export { computeVerdict, createLocalAnalysisResult, shouldQueueForAI } from './verdictEngine';
export type { VerdictInput, VerdictOutput } from './verdictEngine';