import { describe, it, expect } from 'vitest';
import { analyzeLink, analyzeAllLinks, getMostSevereLinkSignal } from '../linkAnalyzer';

describe('linkAnalyzer', () => {
  describe('analyzeLink', () => {
    it('should mark official domains as safe', () => {
      const result = analyzeLink('https://mtn.bj');
      expect(result.isSuspicious).toBe(false);
      expect(result.signals.length).toBe(0);
    });

    it('should detect URL shorteners', () => {
      const result = analyzeLink('https://bit.ly/abc123');
      expect(result.isSuspicious).toBe(true);
      expect(result.signals.some(s => s.code === 'URL_SHORTENER')).toBe(true);
    });

    it('should detect IP address URLs', () => {
      const result = analyzeLink('http://192.168.1.1/login');
      expect(result.isSuspicious).toBe(true);
      expect(result.signals.some(s => s.code === 'IP_ADDRESS_URL')).toBe(true);
    });

    it('should detect suspicious path keywords', () => {
      const result = analyzeLink('https://example.com/verify-account');
      expect(result.isSuspicious).toBe(true);
      expect(result.signals.some(s => s.code === 'SUSPICIOUS_PATH_KEYWORD')).toBe(true);
    });

    it('should detect suspicious query parameters', () => {
      const result = analyzeLink('https://example.com?token=abc&pin=1234');
      expect(result.isSuspicious).toBe(true);
      expect(result.signals.some(s => s.code === 'SUSPICIOUS_QUERY_PARAM')).toBe(true);
    });

    it('should detect typosquatting', () => {
      const result = analyzeLink('https://mtn-bj.com/login');
      expect(result.isSuspicious).toBe(true);
      expect(result.signals.some(s => s.code === 'TYPOQUATTING_DETECTED')).toBe(true);
    });

    it('should detect missing HTTPS for non-official domains', () => {
      const result = analyzeLink('http://example.com');
      expect(result.signals.some(s => s.code === 'NO_HTTPS')).toBe(true);
    });

    it('should handle malformed URLs', () => {
      const result = analyzeLink('not-a-valid-url');
      expect(result.isSuspicious).toBe(true);
      expect(result.signals.some(s => s.code === 'MALFORMED_URL')).toBe(true);
    });
  });

  describe('analyzeAllLinks', () => {
    it('should extract and analyze multiple URLs', () => {
      const text = 'Visitez https://bit.ly/abc et https://example.com/verify';
      const results = analyzeAllLinks(text);
      expect(results).toHaveLength(2);
      expect(results[0].isSuspicious).toBe(true);
      expect(results[1].isSuspicious).toBe(true);
    });

    it('should return empty array for text without URLs', () => {
      const text = 'Pas de lien ici';
      const results = analyzeAllLinks(text);
      expect(results).toHaveLength(0);
    });
  });

  describe('getMostSevereLinkSignal', () => {
    it('should return the most severe signal', () => {
      const results = [
        { url: 'a', isSuspicious: true, signals: [{ code: 'LOW', severity: 'low' as const }] },
        { url: 'b', isSuspicious: true, signals: [{ code: 'HIGH', severity: 'high' as const }] },
        { url: 'c', isSuspicious: true, signals: [{ code: 'CRITICAL', severity: 'critical' as const }] },
      ];
      const mostSevere = getMostSevereLinkSignal(results);
      expect(mostSevere?.code).toBe('CRITICAL');
    });

    it('should return null for empty results', () => {
      const mostSevere = getMostSevereLinkSignal([]);
      expect(mostSevere).toBeNull();
    });

    it('should return null for results without signals', () => {
      const results = [{ url: 'a', isSuspicious: false, signals: [] }];
      const mostSevere = getMostSevereLinkSignal(results);
      expect(mostSevere).toBeNull();
    });
  });
});