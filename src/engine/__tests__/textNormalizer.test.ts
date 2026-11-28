import { describe, it, expect } from 'vitest';
import { normalizeText, extractUrls, extractUssdCodes, extractPhoneNumbers } from '../textNormalizer';

describe('textNormalizer', () => {
  describe('normalizeText', () => {
    it('should normalize accents', () => {
      const result = normalizeText('éèêë àâä îï ôö ùûü ç ñ');
      expect(result.normalized).toBe('eeee aaaa ii oo uuuu c n');
      expect(result.signals.some(s => s.code === 'NORMALIZATION_ACCENTS')).toBe(true);
    });

    it('should detect zero-width characters', () => {
      const text = 'test\u200B\u200Cmessage';
      const result = normalizeText(text);
      expect(result.signals.some(s => s.code === 'ZERO_WIDTH_CHARS')).toBe(true);
    });

    it('should detect emoji spam', () => {
      const text = 'Gagnez 💰💵💸 maintenant !';
      const result = normalizeText(text);
      expect(result.signals.some(s => s.code === 'EMOJI_SPAM')).toBe(true);
    });

    it('should detect fake lottery keywords', () => {
      const text = 'Vous avez gagné à la loterie !';
      const result = normalizeText(text);
      expect(result.signals.some(s => s.code === 'FAKE_LOTTERY')).toBe(true);
    });

    it('should detect urgency pressure', () => {
      const text = 'Urgent ! Agissez maintenant !';
      const result = normalizeText(text);
      expect(result.signals.some(s => s.code === 'URGENCY_PRESSURE')).toBe(true);
    });

    it('should detect fake refund request', () => {
      const text = 'Trop perçu, remboursez l\'erreur de crédit';
      const result = normalizeText(text);
      expect(result.signals.some(s => s.code === 'FAKE_REFUND_REQUEST')).toBe(true);
    });

    it('should detect fake loan offer', () => {
      const text = 'Prêt rapide sans justificatif';
      const result = normalizeText(text);
      expect(result.signals.some(s => s.code === 'FAKE_LOAN_OFFER')).toBe(true);
    });

    it('should detect secret code request', () => {
      const text = 'Donnez votre code secret';
      const result = normalizeText(text);
      expect(result.signals.some(s => s.code === 'SECRET_CODE_REQUEST')).toBe(true);
    });

    it('should detect transfer request', () => {
      const text = 'Transférez l\'argent maintenant';
      const result = normalizeText(text);
      expect(result.signals.some(s => s.code === 'TRANSFER_REQUEST')).toBe(true);
    });

    it('should detect fake fees', () => {
      const text = 'Payez les frais de traitement';
      const result = normalizeText(text);
      expect(result.signals.some(s => s.code === 'FAKE_FEES')).toBe(true);
    });

    it('should detect fake agent', () => {
      const text = 'Je suis votre agent Mobile Money';
      const result = normalizeText(text);
      expect(result.signals.some(s => s.code === 'FAKE_AGENT')).toBe(true);
    });

    it('should handle excessive whitespace', () => {
      const text = 'test   message';
      const result = normalizeText(text);
      expect(result.signals.some(s => s.code === 'EXCESSIVE_WHITESPACE')).toBe(true);
    });

    it('should return empty signals for clean text', () => {
      const text = 'Bonjour, comment allez-vous ?';
      const result = normalizeText(text);
      expect(result.signals.length).toBe(0);
    });
  });

  describe('extractUrls', () => {
    it('should extract https URLs', () => {
      const text = 'Visitez https://example.com pour plus d\'infos';
      const urls = extractUrls(text);
      expect(urls).toContain('https://example.com');
    });

    it('should extract www URLs', () => {
      const text = 'Allez sur www.test.com';
      const urls = extractUrls(text);
      expect(urls).toContain('www.test.com');
    });

    it('should extract multiple URLs', () => {
      const text = 'https://a.com et https://b.com';
      const urls = extractUrls(text);
      expect(urls).toHaveLength(2);
    });

    it('should return empty array for no URLs', () => {
      const text = 'Pas de lien ici';
      const urls = extractUrls(text);
      expect(urls).toHaveLength(0);
    });
  });

  describe('extractUssdCodes', () => {
    it('should extract USSD codes', () => {
      const text = 'Composez *880# pour votre solde';
      const codes = extractUssdCodes(text);
      expect(codes).toContain('*880#');
    });

    it('should extract transfer USSD codes', () => {
      const text = 'Tapez *880*2*10000*1234#';
      const codes = extractUssdCodes(text);
      expect(codes).toContain('*880*2*10000*1234#');
    });

    it('should return empty array for no USSD', () => {
      const text = 'Pas de code USSD';
      const codes = extractUssdCodes(text);
      expect(codes).toHaveLength(0);
    });
  });

  describe('extractPhoneNumbers', () => {
    it('should extract Benin phone numbers', () => {
      const text = 'Appelez le +22997123456';
      const numbers = extractPhoneNumbers(text);
      expect(numbers).toContain('+22997123456');
    });

    it('should extract local format', () => {
      const text = 'Contactez le 0123456789';
      const numbers = extractPhoneNumbers(text);
      expect(numbers).toContain('0123456789');
    });

    it('should return empty array for no phone numbers', () => {
      const text = 'Pas de numéro';
      const numbers = extractPhoneNumbers(text);
      expect(numbers).toHaveLength(0);
    });
  });
});