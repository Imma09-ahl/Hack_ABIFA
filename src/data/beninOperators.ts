/**
 * ============================================================================
 * BOUCLIER MOMO - DONNÉES DE RÉFÉRENCE OPÉRATEURS BÉNIN
 * Référence pour le moteur local et l'interface utilisateur
 * ============================================================================
 */

export interface OperatorProfile {
  id: 'mtn' | 'moov';
  name: string;
  brandColor: string;
  ussdCheckBalance: string;
  customerServiceNumber: string;
  officialTags: string[];
  officialDomains: string[];
}

export const BENIN_OPERATORS: Record<'mtn' | 'moov', OperatorProfile> = {
  mtn: {
    id: 'mtn',
    name: 'MTN Mobile Money Bénin',
    brandColor: '#FFCC00',
    ussdCheckBalance: '*880#',
    customerServiceNumber: '111',
    officialTags: ['MTN MoMo', 'MTN', 'MobileMoney'],
    officialDomains: ['mtn.bj', 'momobusiness.mtn.bj'],
  },
  moov: {
    id: 'moov',
    name: 'Moov Money Bénin',
    brandColor: '#004F9F',
    ussdCheckBalance: '*855#',
    customerServiceNumber: '111',
    officialTags: ['MoovMoney', 'Moov Money', 'Moov'],
    officialDomains: ['moov-africa.bj', 'moovmoney.bj'],
  },
};
