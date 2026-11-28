import React from 'react';

/**
 * Composant racine minimal pour le montage de l'application.
 * NOTE : L'interface utilisateur complète sera développée sur la branche feat/pwa-ui.
 */
export const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-amber-400">Bouclier MoMo Bénin</h1>
        <p className="text-sm text-slate-400 mt-2">Socle initialisé sur la branche main.</p>
      </div>
    </div>
  );
};

export default App;
