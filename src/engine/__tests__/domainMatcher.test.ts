import { describe, it, expect } from 'vitest';
import { analyzeDomain, isOfficialDomain } from '../domainMatcher';

describe('domainMatcher', () => {
  describe('analyzeDomain', () => {
    it('should identify official MTN domains', () => {
      const result = analyzeDomain('https://mtn.bj');
      expect(result.isOfficial).toBe(true);
      expect(result.officialOperator).toBe('MTN');
      expect(result.isSuspicious).toBe(false);
    });

    it('should identify official MTN subdomains', () => {
      const result = analyzeDomain('https://mobilemoney.mtn.bj');
      expect(result.isOfficial).toBe(true);
      expect(result.officialOperator).toBe('MTN');
    });

    it('should identify official Moov domains', () => {
      const result = analyzeDomain('https://moovmoney.bj');
      expect(result.isOfficial).toBe(true);
      expect(result.officialOperator).toBe('MOOV');
    });

    it('should identify official Moov subdomains', () => {
      const result = analyzeDomain('https://moov-africa.bj');
      expect(result.isOfficial).toBe(true);
      expect(result.officialOperator).toBe('MOOV');
    });

    it('should detect typosquatting', () => {
      const result = analyzeDomain('https://mtn-bj.com');
      expect(result.isOfficial).toBe(false);
      expect(result.isSuspicious).toBe(true);
      expect(result.signals.some(s => s.code === 'TYPOQUATTING_DETECTED')).toBe(true);
    });

    it('should detect known typosquatting domains', () => {
      const result = analyzeDomain('https://mtnbj.com');
      expect(result.isSuspicious).toBe(true);
      expect(result.signals.some(s => s.code === 'KNOWN_TYPOSQUATTING')).toBe(true);
    });

    it('should detect suspicious TLDs', () => {
      const result = analyzeDomain('https://phishing-site.tk');
      expect(result.isSuspicious).toBe(true);
      expect(result.signals.some(s => s.code === 'SUSPICIOUS_TLD')).toBe(true);
    });

    it('should detect free hosting domains', () => {
      const result = analyzeDomain('https://fake-site.github.io');
      expect(result.isSuspicious).toBe(true);
      expect(result.signals.some(s => s.code === 'FREE_HOSTING_DOMAIN')).toBe(true);
    });

    it('should detect excessive subdomains', () => {
      const result = analyzeDomain('https://a.b.c.d.e.f.example.com');
      expect(result.isSuspicious).toBe(true);
      expect(result.signals.some(s => s.code === 'EXCESSIVE_SUBDOMAINS')).toBe(true);
    });

    it('should handle invalid URLs', () => {
      const result = analyzeDomain('not-a-url');
      expect(result.isSuspicious).toBe(true);
      expect(result.signals.some(s => s.code === 'INVALID_DOMAIN')).toBe(true);
    });

    it('should handle empty string', () => {
      const result = analyzeDomain('');
      expect(result.isSuspicious).toBe(true);
    });
  });

  describe('isOfficialDomain', () => {
    it('should return true for official MTN domain', () => {
      const result = isOfficialDomain('https://mtn.bj');
      expect(result.isOfficial).toBe(true);
      expect(result.operator).toBe('MTN');
    });

    it('should return true for official Moov domain', () => {
      const result = isOfficialDomain('https://moovmoney.bj');
      expect(result.isOfficial).toBe(true);
      expect(result.operator).toBe('MOOV');
    });

    it('should return false for unofficial domain', () => {
      const result = isOfficialDomain('https://fake-site.com');
      expect(result.isOfficial).toBe(false);
      expect(result.operator).toBeUndefined();
    });
  });
});