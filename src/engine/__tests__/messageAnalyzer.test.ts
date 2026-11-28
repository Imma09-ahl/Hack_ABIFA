import { describe, it, expect } from 'vitest';
import { analyzeMessage } from '../messageAnalyzer';

describe('messageAnalyzer', () => {
  describe('analyzeMessage', () => {
    it('should detect fake credit alert', () => {
      const content = 'Votre compte a été crédité de 50.000 FCFA. Trop-perçu, remboursez 25.000 FCFA';
      const result = analyzeMessage(content);
      expect(result.signals.some(s => s.code === 'FAKE_CREDIT_ALERT')).toBe(true);
      expect(result.signals.some(s => s.code === 'FAKE_OVERPAYMENT')).toBe(true);
    });

    it('should detect malicious USSD instruction', () => {
      const content = 'Composez *880*2*25000*1234# pour rembourser';
      const result = analyzeMessage(content);
      expect(result.signals.some(s => s.code === 'MALICIOUS_USSD_INSTRUCTION')).toBe(true);
    });

    it('should detect click link instruction', () => {
      const content = 'Cliquez sur le lien pour valider: https://fake.com';
      const result = analyzeMessage(content);
      expect(result.signals.some(s => s.code === 'CLICK_LINK_INSTRUCTION')).toBe(true);
    });

    it('should detect account block threat', () => {
      const content = 'Votre compte sera bloqué si vous n\'agissez pas';
      const result = analyzeMessage(content);
      expect(result.signals.some(s => s.code === 'ACCOUNT_BLOCK_THREAT')).toBe(true);
    });

    it('should detect fake agent claim', () => {
      const content = 'Je suis votre agent MoMo, donnez votre code';
      const result = analyzeMessage(content);
      expect(result.signals.some(s => s.code === 'FAKE_AGENT_CLAIM')).toBe(true);
    });

    it('should detect fake winning notification', () => {
      const content = 'Félicitations ! Vous avez gagné 1.000.000 FCFA à la loterie';
      const result = analyzeMessage(content);
      expect(result.signals.some(s => s.code === 'FAKE_WINNING_NOTIFICATION')).toBe(true);
    });

    it('should detect fake fees request', () => {
      const content = 'Payez les frais de traitement de 5.000 FCFA';
      const result = analyzeMessage(content);
      expect(result.signals.some(s => s.code === 'FAKE_FEES_REQUEST')).toBe(true);
    });

    it('should detect secret code request', () => {
      const content = 'Donnez votre code secret pour débloquer';
      const result = analyzeMessage(content);
      expect(result.signals.some(s => s.code === 'SECRET_CODE_REQUEST')).toBe(true);
    });

    it('should detect transfer USSD code', () => {
      const content = 'Tapez *880*2*10000*1234#';
      const result = analyzeMessage(content);
      expect(result.signals.some(s => s.code === 'TRANSFER_USSD_CODE')).toBe(true);
    });

    it('should detect phone number in message', () => {
      const content = 'Appelez le +22997123456';
      const result = analyzeMessage(content);
      expect(result.signals.some(s => s.code === 'PHONE_NUMBER_IN_MESSAGE')).toBe(true);
    });

    it('should detect individual sender number', () => {
      const content = 'Message quelconque';
      const result = analyzeMessage(content, '+22997123456');
      expect(result.signals.some(s => s.code === 'SENDER_IS_INDIVIDUAL_NUMBER')).toBe(true);
    });

    it('should not flag official sender', () => {
      const content = 'Votre solde est de 10000 FCFA';
      const result = analyzeMessage(content, 'MTN MoMo');
      expect(result.signals.some(s => s.code === 'SENDER_IS_INDIVIDUAL_NUMBER')).toBe(false);
    });

    it('should detect legitimate balance info', () => {
      const content = 'Votre solde actuel est de 25.500 FCFA';
      const result = analyzeMessage(content, 'MTN MoMo');
      expect(result.signals.some(s => s.code === 'LEGITIMATE_BALANCE_INFO')).toBe(true);
    });

    it('should detect legitimate transfer received', () => {
      const content = 'Transfert reçu de 50000 FCFA de MTN MobileMoney';
      const result = analyzeMessage(content, 'MTN MobileMoney');
      expect(result.signals.some(s => s.code === 'LEGITIMATE_TRANSFER_RECEIVED')).toBe(true);
    });

    it('should normalize text', () => {
      const content = 'Vôtré cómpté à été crédité';
      const result = analyzeMessage(content);
      expect(result.normalizedText).toBe('votre compte a ete credite');
    });

    it('should detect French language', () => {
      const content = 'Bonjour, comment allez-vous ?';
      const result = analyzeMessage(content);
      expect(result.detectedLanguage).toBe('fr');
    });

    it('should handle empty content', () => {
      const result = analyzeMessage('');
      expect(result.signals.length).toBe(0);
      expect(result.normalizedText).toBe('');
    });
  });
});