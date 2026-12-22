'use client';

import React from 'react';
import { VAPID_PUBLIC_KEY, urlBase64ToUint8Array } from '@/lib/pushClient';
import { useConvexAuth, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';

// Returns the browser's push subscription, creating it if needed. A
// subscription made with another VAPID key can't receive our pushes, so it
// is replaced.
async function getOrCreateSubscription(): Promise<PushSubscription | null> {
  const registration = await Promise.race([
    navigator.serviceWorker.ready,
    new Promise<null>((resolve) => setTimeout(() => resolve(null), 10000)),
  ]);
  if (!registration) return null;

  const serverKey = urlBase64ToUint8Array(VAPID_PUBLIC_KEY);
  let sub = await registration.pushManager.getSubscription();
  if (sub) {
    const current = sub.options?.applicationServerKey;
    const same =
      !current ||
      (current.byteLength === serverKey.byteLength &&
        new Uint8Array(current).every((b, i) => b === serverKey[i]));
    if (!same) {
      await sub.unsubscribe().catch(() => {});
      sub = null;
    }
  }
  if (!sub) {
    sub = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: serverKey as unknown as BufferSource,
    });
  }
  return sub;
}

export type PushPermissionStatus = 'default' | 'granted' | 'denied' | 'unsupported';

export function useWebPush() {
  const [isSupported, setIsSupported] = React.useState<boolean>(false);
  const [permission, setPermission] = React.useState<PushPermissionStatus>('default');
  const [subscription, setSubscription] = React.useState<PushSubscription | null>(null);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);

  const registerTokenMutation = useMutation(api.push.registerToken);
  const unregisterTokenMutation = useMutation(api.push.unregisterToken);

  const { isAuthenticated } = useConvexAuth();

  React.useEffect(() => {
    if (typeof window === 'undefined') return;

    const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
    setIsSupported(supported);

    if (!supported) {
      setPermission('unsupported');
      return;
    }

    setPermission(Notification.permission as PushPermissionStatus);

    // registerToken needs a signed-in user: running before the Convex auth
    // token is ready silently registers nothing, so wait for it.
    if (!isAuthenticated || Notification.permission !== 'granted') return;

    let cancelled = false;
    // Users who granted permission earlier (before push subscriptions
    // existed) never see the permission modal again, so create the push
    // subscription here instead of only on the modal's button.
    getOrCreateSubscription()
      .then((sub) => {
        if (cancelled || !sub) return;
        setSubscription(sub);
        registerTokenMutation({ token: JSON.stringify(sub), platform: 'web' }).catch((e) =>
          console.warn('Convex push token registration error:', e)
        );
      })
      .catch((e) => console.warn('Web push subscription error:', e));

    return () => {
      cancelled = true;
    };
  }, [registerTokenMutation, isAuthenticated]);

  const subscribe = async (): Promise<boolean> => {
    if (!isSupported) {
      setStatusMessage('Les notifications push ne sont pas supportées par ce navigateur.');
      return false;
    }

    setLoading(true);
    setStatusMessage(null);

    try {
      // 1. Request notification permission
      const result = await Notification.requestPermission();
      setPermission(result as PushPermissionStatus);

      if (result !== 'granted') {
        setStatusMessage('Autorisation refusée par l\'utilisateur.');
        setLoading(false);
        return false;
      }

      // 2-3. Wait for the Service Worker and subscribe to the push manager
      const sub = await getOrCreateSubscription();
      if (!sub) throw new Error('Service worker indisponible.');

      setSubscription(sub);
      const subStr = JSON.stringify(sub);

      // 4. Register in Convex pushTokens table
      try {
        await registerTokenMutation({ token: subStr, platform: 'web' });
      } catch (e) {
        console.warn('Convex push token registration error:', e);
      }

      // 5. Send subscription to server
      await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription: sub }),
      });

      setStatusMessage('Notifications activées avec succès.');
      setLoading(false);
      return true;
    } catch (err: any) {
      console.error('Erreur souscription web-push:', err);
      setStatusMessage(err.message || 'Échec de l\'activation des notifications.');
      setLoading(false);
      return false;
    }
  };

  const unsubscribe = async (): Promise<boolean> => {
    if (!subscription) return true;

    setLoading(true);
    try {
      const subStr = JSON.stringify(subscription);
      await unregisterTokenMutation({ token: subStr }).catch(() => {});
      await subscription.unsubscribe();
      setSubscription(null);
      setStatusMessage('Notifications désactivées.');
      setLoading(false);
      return true;
    } catch (err: any) {
      console.error('Erreur désinscription web-push:', err);
      setStatusMessage('Erreur lors de la désactivation.');
      setLoading(false);
      return false;
    }
  };

  const sendTestNotification = async (title?: string, message?: string): Promise<boolean> => {
    if (!subscription) {
      setStatusMessage('Veuillez activer les notifications avant de tester.');
      return false;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/push/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription,
          title: title || 'MCAD — Notification reçue',
          message: message || 'Le service web-push fonctionne parfaitement sur votre appareil.',
          url: '/dashboard',
        }),
      });

      const data = await res.json();
      if (data.success) {
        setStatusMessage('Notification envoyée avec succès.');
        setLoading(false);
        return true;
      } else {
        setStatusMessage(data.error || 'Erreur lors de l\'envoi.');
        setLoading(false);
        return false;
      }
    } catch (err: any) {
      console.error('Erreur envoi notification test:', err);
      setStatusMessage('Impossible de contacter le serveur de notifications.');
      setLoading(false);
      return false;
    }
  };

  return {
    isSupported,
    permission,
    isSubscribed: !!subscription,
    subscription,
    loading,
    statusMessage,
    subscribe,
    unsubscribe,
    sendTestNotification,
  };
}
