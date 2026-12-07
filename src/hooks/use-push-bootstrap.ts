import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { deviceId, pushEnabledUser, pushRegistration, pushRequest, setPushUser, syncPushRead, PUSH_CHANGED, type PushStatus } from '@/lib/web-push';

export function usePushBootstrap() {
 useEffect(() => {
  if (!('serviceWorker' in navigator)) return;
  const onMessage = async (event: MessageEvent) => {
   if (event.data?.type !== 'PUSH_VISIBILITY') return;
   const { data: { session } } = await supabase.auth.getSession();
   event.ports[0]?.postMessage({ userId: session?.user.id || null, visible: document.visibilityState === 'visible' && document.hasFocus() });
  };
  const sync = async () => {
   try {
    const registration = await pushRegistration();
    if (!registration) return;
    const { data: { session } } = await supabase.auth.getSession();
    const localOwner = pushEnabledUser();
    if (!session || localOwner !== session.user.id) {
     registration.active?.postMessage({ type: 'PUSH_OWNER', userId: null });
     return;
    }
    const status = await pushRequest<PushStatus>({ action: 'status', device_id: deviceId() });
    if (!status.enabled) {
     registration.active?.postMessage({ type: 'PUSH_OWNER', userId: null });
     setPushUser(null); return;
    }
    const subscription = await registration.pushManager.getSubscription();
    if (!subscription) { setPushUser(null); return; }
    registration.active?.postMessage({ type: 'PUSH_OWNER', userId: session.user.id });
    const activeContact = document.querySelector('[data-active-conversation]')?.getAttribute('data-active-conversation');
    if (activeContact && document.visibilityState === 'visible') await syncPushRead(activeContact);
   } catch { /* Offline does not unsubscribe an existing valid device. */ }
  };
  navigator.serviceWorker.addEventListener('message', onMessage);
  window.addEventListener(PUSH_CHANGED, sync);
  window.addEventListener('focus', sync);
  document.addEventListener('visibilitychange', sync);
  const { data: { subscription } } = supabase.auth.onAuthStateChange(() => { setTimeout(sync, 0); });
  void sync();
  return () => {
   navigator.serviceWorker.removeEventListener('message', onMessage);
   window.removeEventListener(PUSH_CHANGED, sync);
   window.removeEventListener('focus', sync);
   document.removeEventListener('visibilitychange', sync);
   subscription.unsubscribe();
  };
 }, []);
}
