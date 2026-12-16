import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { PUSH_WORKER_PATH, needsHomeScreen } from './push-rules';

export interface PushStatus { enabled: boolean; show_preview: boolean; configured: boolean; is_admin: boolean }
export const PUSH_CHANGED = 'crm:push-changed';
const DEVICE_KEY = 'safira:push-device-id';
const ENABLED_KEY = 'safira:push-enabled-user';
export function pushPreviewEnabled() { return localStorage.getItem('safira:push-preview') !== 'hidden'; }
export function setPushPreview(show: boolean) { localStorage.setItem('safira:push-preview', show ? 'visible' : 'hidden'); }
export function deviceId() {
 let id = localStorage.getItem(DEVICE_KEY);
 if (!id) { id = crypto.randomUUID(); localStorage.setItem(DEVICE_KEY, id); }
 return id;
}
export function pushEnabledUser() { return localStorage.getItem(ENABLED_KEY); }
export function setPushUser(userId: string | null) {
 if (userId) localStorage.setItem(ENABLED_KEY, userId); else localStorage.removeItem(ENABLED_KEY);
 window.dispatchEvent(new Event(PUSH_CHANGED));
}
export function pushSupportMessage() {
 if (window.top !== window.self) return 'Abra o CRM em uma aba própria para ativar notificações.';
 if (!window.isSecureContext) return 'Notificações precisam de um endereço HTTPS.';
 const standalone = matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
 if (needsHomeScreen(navigator.userAgent, standalone, navigator.maxTouchPoints)) return 'No iPhone (iOS 16.4 ou superior), abra pelo Safari, toque em Compartilhar → Adicionar à Tela de Início e abra pelo ícone Safira.';
 if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) return 'Este navegador não oferece notificações push. Use um navegador atualizado.';
 return null;
}
export async function pushRequest<T>(body: Record<string, unknown>): Promise<T> {
 const { data, error } = await supabase.functions.invoke('web-push', { body });
 if (error) {
  let message = error.message;
  if (error instanceof FunctionsHttpError) {
   const detail = await error.context.json().catch(() => null);
   if (detail?.error) message = detail.error;
  }
  throw new Error(message);
 }
 return data as T;
}
export async function pushRegistration() {
 if (!('serviceWorker' in navigator)) return undefined;
 const registrations = await navigator.serviceWorker.getRegistrations();
 return registrations.find(reg => new URL(reg.active?.scriptURL || reg.installing?.scriptURL || reg.waiting?.scriptURL || location.href).pathname === PUSH_WORKER_PATH);
}
export async function enableDevicePush(userId: string, showPreview: boolean, permissionRequest: Promise<NotificationPermission>) {
 const permission = await permissionRequest;
 if (permission !== 'granted') throw new Error('Permissão não concedida. Verifique as notificações deste site nos ajustes do navegador.');
 const { public_key } = await pushRequest<{ public_key: string }>({ action: 'public-key' });
 const registration = await navigator.serviceWorker.register(PUSH_WORKER_PATH, { scope: '/', updateViaCache: 'none' });
 if (!registration.active) {
  await new Promise<void>((resolve, reject) => {
   const worker = registration.installing || registration.waiting;
   if (!worker) return reject(new Error('Não foi possível iniciar as notificações.'));
   const timeout = setTimeout(() => reject(new Error('As notificações demoraram para iniciar. Tente novamente.')), 15000);
   const check = () => { if (worker.state === 'activated') { clearTimeout(timeout); resolve(); } };
   worker.addEventListener('statechange', check); check();
  });
 }
 const bytes = Uint8Array.from(atob(public_key.replace(/-/g, '+').replace(/_/g, '/')), char => char.charCodeAt(0));
 const subscription = await registration.pushManager.getSubscription() || await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes });
 const data = subscription.toJSON();
 if (!data.endpoint || !data.keys) throw new Error('O navegador não forneceu uma inscrição válida.');
 await pushRequest({ action: 'subscribe', device_id: deviceId(), endpoint: data.endpoint, keys: data.keys, show_preview: showPreview });
 setPushUser(userId);
 registration.active?.postMessage({ type: 'PUSH_OWNER', userId });
}
let deviceWork: Promise<unknown> = Promise.resolve();
function deviceOperation<T>(operation: () => Promise<T>): Promise<T> {
 const next = deviceWork.then(operation, operation);
 deviceWork = next.catch(() => {});
 return next;
}
export function disableDevicePush() {
 return deviceOperation(disableCurrentDevicePush);
}
async function disableCurrentDevicePush() {
 await pushRequest({ action: 'unsubscribe', device_id: deviceId() });
 const registration = await pushRegistration();
 const subscription = await registration?.pushManager.getSubscription();
 await subscription?.unsubscribe();
 registration?.active?.postMessage({ type: 'PUSH_OWNER', userId: null });
 setPushUser(null);
 if ('clearAppBadge' in navigator) await (navigator as Navigator & { clearAppBadge: () => Promise<void> }).clearAppBadge().catch(() => {});
}
// Recover only a previously enabled device, never request permission outside a click.
export function reconcileDevicePush(userId: string): Promise<PushStatus> {
 return deviceOperation(() => reconcileCurrentDevicePush(userId));
}
async function reconcileCurrentDevicePush(userId: string): Promise<PushStatus> {
 const status = await pushRequest<PushStatus>({ action: 'status', device_id: deviceId() });
 const intended = pushEnabledUser();
 if (intended && intended !== userId) return { ...status, enabled: false };
 if (!status.enabled && intended !== userId) return status;
 if (!('Notification' in window) || Notification.permission !== 'granted') return { ...status, enabled: false };
 const registration = await pushRegistration();
 const subscription = await registration?.pushManager.getSubscription();
 if (!status.enabled || !subscription) {
  await enableDevicePush(userId, intended === userId ? pushPreviewEnabled() : status.show_preview, Promise.resolve('granted'));
 } else {
  // Browsers can replace an endpoint while retaining the permission and device ID.
  const data = subscription.toJSON();
  if (!data.endpoint || !data.keys) throw new Error('Não foi possível conferir a inscrição de notificações.');
  await pushRequest({ action: 'subscribe', device_id: deviceId(), endpoint: data.endpoint, keys: data.keys, show_preview: status.show_preview });
  if (intended !== userId) setPushUser(userId);
  registration?.active?.postMessage({ type: 'PUSH_OWNER', userId });
 }
 return { ...status, enabled: true };
}
export async function syncPushRead(contactId: string) {
 const { data: { session } } = await supabase.auth.getSession();
 if (!session || !pushEnabledUser()) return;
 const { badge } = await pushRequest<{ badge: number }>({ action: 'read', contato_id: contactId });
 const registration = await pushRegistration();
 registration?.active?.postMessage({ type: 'PUSH_READ', contactId, badge });
 if ('setAppBadge' in navigator) await (navigator as Navigator & { setAppBadge: (count: number) => Promise<void> }).setAppBadge(badge).catch(() => {});
}
