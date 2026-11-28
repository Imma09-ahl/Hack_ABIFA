/**
 * ============================================================================
 * BOUCLIER MOMO - CONFIGURATION SUPABASE (SQUELETTE DE CONFIGURATION)
 * RÔLE : Préparer la structure de configuration du client Supabase sans intégration fonctionnelle.
 * NOTE : Aucune logique métier ni appel n'est actif dans cette phase d'initialisation.
 * ============================================================================
 */

export interface SupabaseConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  isConfigured: boolean;
}

export const supabaseConfig: SupabaseConfig = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL || '',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  get isConfigured() {
    return Boolean(this.supabaseUrl && this.supabaseAnonKey);
  },
};
