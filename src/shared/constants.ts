/**
 * ============================================================================
 * BOUCLIER MOMO - CONTRATS PARTAGÉS GELÉS
 * Constantes officielles Mobile Money Bénin et rappels obligatoires
 * RÈGLE : Ne pas modifier sans accord collégial documenté dans docs/DECISIONS.md
 * ============================================================================
 */

/**
 * Canaux USSD et contacts officiels au Bénin
 */
export const BENIN_OFFICIAL_CHANNELS = {
  MTN_BENIN: {
    NAME: 'MTN Mobile Money Bénin',
    SHORT_NAME: 'MTN MoMo',
    USSD_BALANCE_CODE: '*880#',
    USSD_SHORT_BALANCE: '*880# option 6 (Mon Compte)',
    CUSTOMER_CARE_PHONE: '111',
    OFFICIAL_SENDER_TAGS: ['MTN MoMo', 'MTN', 'MobileMoney'],
    OFFICIAL_DOMAINS: ['mtn.bj', 'momobusiness.mtn.bj'],
  },
  MOOV_BENIN: {
    NAME: 'Moov Money Bénin',
    SHORT_NAME: 'Moov Money',
    USSD_BALANCE_CODE: '*855#',
    USSD_SHORT_BALANCE: '*855# option 5 (Solde)',
    CUSTOMER_CARE_PHONE: '111',
    OFFICIAL_SENDER_TAGS: ['MoovMoney', 'Moov Money', 'Moov'],
    OFFICIAL_DOMAINS: ['moov-africa.bj', 'moovmoney.bj'],
  },
} as const;

/**
 * Rappels de sécurité obligatoires inclus dans chaque réponse d'analyse
 */
export const MANDATORY_SAFETY_REMINDERS = {
  GENERAL:
    'Rappel de sécurité : Ne vous fiez jamais au seul SMS reçu. Vérifiez toujours votre solde réel via votre code secret officiel (*880# pour MTN ou *855# pour Moov). Bouclier MoMo ne valide aucune transaction.',
  SUSPICIOUS:
    'Alerte : Ne confirmez aucun transfert et ne composez aucun code USSD suggéré par un inconnu. Consultez votre solde directement par *880# ou *855#.',
  SAFE_DETECTED:
    'Aucun signal d’arnaque courant n’a été détecté dans ce texte. ATTENTION : Cela ne certifie pas la transaction. Vérifiez toujours votre solde réel via *880# (MTN) ou *855# (Moov) avant de remettre du cash ou un bien.',
} as const;

/**
 * Recommandations d'actions par défaut selon le verdict
 */
export const DEFAULT_ACTION_RECOMMENDATIONS = {
  danger: [
    'Ne composez AUCUN code USSD communiqué dans ce message ou par votre interlocuteur.',
    'Ne cliquez sur AUCUN lien présent dans ce message.',
    'Ne remettez aucun bien, aucune marchandise et aucun cash.',
    'Vérifiez immédiatement votre solde officiel via *880# (MTN) ou *855# (Moov).',
  ],
  doute: [
    'Suspendez toute opération financière immédiate.',
    'Vérifiez si l’expéditeur est un vrai numéro privé (01xxxxxxxx) ou le canal officiel opérateur.',
    'Consultez votre solde réel via votre menu USSD officiel avant de poursuivre.',
  ],
  nothing_suspicious_detected: [
    'Ce message ressemble à une notification standard, mais la prudence reste de mise.',
    'Vérifiez votre solde officiel (*880# ou *855#) pour constater l’arrivée effective des fonds.',
    'Rappelez-vous : Bouclier MoMo ne certifie jamais aucune transaction bancaire ou Mobile Money.',
  ],
} as const;
