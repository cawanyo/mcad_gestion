'use client';

import React from 'react';
import { Bell, CheckCircle2, AlertCircle, Loader2, Share, SquarePlus } from 'lucide-react';
import { useWebPush, needsHomeScreenInstall } from '@/hooks/useWebPush';

const SNOOZE_KEY = 'mcad_notif_prompt_snoozed_at';
// "Plus tard" waits a day: the reminders only reach phones that said yes.
const SNOOZE_MS = 24 * 60 * 60 * 1000;

export const NotificationPermissionModal: React.FC = () => {
  const { isSupported, permission, subscribe, loading } = useWebPush();
  const [isOpen, setIsOpen] = React.useState(false);
  const [justGranted, setJustGranted] = React.useState(false);
  const [showDeniedHelp, setShowDeniedHelp] = React.useState(false);
  const [showInstallHelp, setShowInstallHelp] = React.useState(false);

  // Vérifie si les notifications sont autorisées chaque fois que l'utilisateur rentre dans l'application
  React.useEffect(() => {
    if (typeof window === 'undefined') return;

    const checkPermission = () => {
      const snoozed = Date.now() - Number(localStorage.getItem(SNOOZE_KEY) || 0) < SNOOZE_MS;
      if (needsHomeScreenInstall()) {
        setShowInstallHelp(true);
        setIsOpen(!snoozed);
        return;
      }
      if (!('Notification' in window)) return;
      const current = Notification.permission;
      // "Plus tard" holds for a day instead of reopening on every focus.
      const snoozedAt = Number(localStorage.getItem(SNOOZE_KEY) || 0);
      if (Date.now() - snoozedAt < SNOOZE_MS) {
        setIsOpen(false);
        return;
      }
      if (current !== 'granted') {
        setIsOpen(true);
        if (current === 'denied') {
          setShowDeniedHelp(true);
        } else {
          setShowDeniedHelp(false);
        }
      } else {
        setIsOpen(false);
      }
    };

    // Vérification initiale
    checkPermission();

    // Re-vérification lors du retour sur l'onglet/application
    window.addEventListener('focus', checkPermission);
    document.addEventListener('visibilitychange', checkPermission);

    return () => {
      window.removeEventListener('focus', checkPermission);
      document.removeEventListener('visibilitychange', checkPermission);
    };
  }, []);

  const handleRequestPermission = async () => {
    if (!isSupported) {
      return;
    }

    if (Notification.permission === 'denied') {
      setShowDeniedHelp(true);
      return;
    }

    const success = await subscribe();
    const updatedPermission = Notification.permission as NotificationPermission;
    if (success || updatedPermission === 'granted') {
      setJustGranted(true);
      setTimeout(() => {
        setIsOpen(false);
        setJustGranted(false);
      }, 1500);
    } else if (updatedPermission === 'denied') {
      setShowDeniedHelp(true);
    }
  };

  const handleDismiss = () => {
    try {
      localStorage.setItem(SNOOZE_KEY, String(Date.now()));
    } catch {}
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-zinc-200 rounded-2xl p-5 sm:p-6 max-w-sm w-full shadow-2xl text-center space-y-4 relative">
        {justGranted ? (
          <div className="py-6 space-y-3 animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-zinc-900">Notifications activées</h3>
            <p className="text-xs text-zinc-600">
              Rappel la veille de chaque service à 20 h.
            </p>
          </div>
        ) : (
          <>
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
              <Bell className="w-5 h-5" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-base font-semibold text-zinc-900">
                Activer les notifications
              </h2>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Vos affectations, et un rappel la veille de chaque service à 20 h.
              </p>
            </div>

            {showInstallHelp && (
              <ol className="text-left text-xs text-zinc-700 space-y-2 p-3 rounded-xl bg-zinc-50 border border-zinc-200">
                <li className="flex items-start gap-2">
                  <span className="font-semibold tabular-nums text-zinc-900">1.</span>
                  <span>Touchez <Share className="inline w-3.5 h-3.5 -mt-0.5" aria-label="Partager" /> en bas de Safari.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-semibold tabular-nums text-zinc-900">2.</span>
                  <span>Choisissez <SquarePlus className="inline w-3.5 h-3.5 -mt-0.5" aria-hidden /> « Sur l’écran d’accueil ».</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-semibold tabular-nums text-zinc-900">3.</span>
                  <span>Ouvrez MCAD depuis l’icône, puis activez les notifications.</span>
                </li>
              </ol>
            )}

            {showDeniedHelp && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-left text-[11px] text-amber-900 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-amber-950">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <span>Notifications bloquées</span>
                </div>
                <p className="text-[11px] leading-snug text-amber-900">
                  Autorisez-les via l'icône à gauche de la barre d'adresse.
                </p>
              </div>
            )}

            <div className="space-y-2 pt-1">
              {!showInstallHelp && (
              <button
                type="button"
                disabled={loading}
                onClick={handleRequestPermission}
                className="w-full h-10 px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Activation…</span>
                  </>
                ) : (
                  <>
                    <span>{showDeniedHelp ? 'Vérifier à nouveau' : 'Activer les notifications'}</span>
                  </>
                )}
              </button>
              )}

              <button
                type="button"
                onClick={handleDismiss}
                className="w-full h-9 text-sm text-zinc-500 hover:text-zinc-800 font-medium transition-colors"
              >
                {showDeniedHelp || showInstallHelp ? 'Compris' : 'Plus tard'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
