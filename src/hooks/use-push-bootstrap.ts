import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { pushEnabledUser, pushRegistration, reconcileDevicePush, syncPushRead, PUSH_CHANGED } from '@/lib/web-push';

export function usePushBootstrap() {
 useEffect(() => {
  if (!('serviceWorker' in navigator)) return;
  const onMessage = async (event: MessageEvent) => {
   if (event.data?.type !== 'PUSH_VISIBILITY') return;
   const { data: { session } } = await supabase.auth.getSession();
   event.ports[0]?.postMessage({ userId: session?.user.id || null, visible: document.visibilityState === 'visible' && document.hasFocus() });
  };
  let syncing = false;
  const sync = async () => {
   if (syncing) return;
   syncing = true;
   try {
    const registration = await pushRegistration();
    const { data: { session } } = await supabase.auth.getSession();
    const localOwner = pushEnabledUser();
    if (!session || (localOwner && localOwner !== session.user.id)) {
     registration?.active?.postMessage({ type: 'PUSH_OWNER', userId: null });
     return;
    }
    const status = await reconcileDevicePush(session.user.id);
    if (!status.enabled) {
     registration?.active?.postMessage({ type: 'PUSH_OWNER', userId: null });
     return;
    }
    const activeContact = document.querySelector('[data-active-conversation]')?.getAttribute('data-active-conversation');
    if (activeContact && document.visibilityState === 'visible') await syncPushRead(activeContact);
   } catch { /* Offline does not unsubscribe an existing valid device. */ }
   finally { syncing = false; }
  };
  navigator.serviceWorker.addEventListener('message', onMessage);
  window.addEventListener(PUSH_CHANGED, sync);
  window.addEventListener('focus', sync);
  window.addEventListener('online', sync);
  document.addEventListener('visibilitychange', sync);
  const { data: { subscription } } = supabase.auth.onAuthStateChange(() => { setTimeout(sync, 0); });
  void sync();
  return () => {
   navigator.serviceWorker.removeEventListener('message', onMessage);
   window.removeEventListener(PUSH_CHANGED, sync);
   window.removeEventListener('focus', sync);
   window.removeEventListener('online', sync);
   document.removeEventListener('visibilitychange', sync);
   subscription.unsubscribe();
  };
 }, []);
}
