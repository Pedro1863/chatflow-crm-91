import { beforeEach, describe, expect, it, vi } from 'vitest';
import { reconcileDevicePush, setPushUser } from './web-push';

const mocks = vi.hoisted(() => ({ invoke: vi.fn(), getSubscription: vi.fn(), subscribe: vi.fn(), postMessage: vi.fn(), register: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: mocks.invoke } } }));
const subscription = { toJSON: () => ({ endpoint: 'https://fcm.googleapis.com/new', keys: { p256dh: 'key', auth: 'auth' } }) };
const status = { enabled: true, show_preview: true, configured: true, is_admin: true };

beforeEach(() => {
 vi.clearAllMocks();
 localStorage.clear();
 vi.stubGlobal('Notification', { permission: 'granted' });
 const registration = { active: { scriptURL: 'http://localhost:3000/crm-push-sw.js', postMessage: mocks.postMessage }, pushManager: { getSubscription: mocks.getSubscription, subscribe: mocks.subscribe } };
 Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { getRegistrations: vi.fn().mockResolvedValue([registration]), register: mocks.register } });
 mocks.register.mockResolvedValue(registration);
 mocks.getSubscription.mockResolvedValue(subscription);
 mocks.subscribe.mockResolvedValue(subscription);
 mocks.invoke.mockImplementation(async (_name, { body }) => ({ data: body.action === 'status' ? status : body.action === 'public-key' ? { public_key: 'AQ' } : {}, error: null }));
});

describe('push recovery', () => {
 it('restores an expired server registration only for a device previously enabled by the user', async () => {
  setPushUser('staff');
  mocks.invoke.mockResolvedValueOnce({ data: { ...status, enabled: false }, error: null });
  expect((await reconcileDevicePush('staff')).enabled).toBe(true);
  expect(mocks.invoke).toHaveBeenCalledWith('web-push', { body: expect.objectContaining({ action: 'subscribe' }) });
 });
 it('recreates a lost browser subscription without asking for permission again', async () => {
  setPushUser('staff');
  mocks.getSubscription.mockResolvedValue(null);
  expect((await reconcileDevicePush('staff')).enabled).toBe(true);
  expect(mocks.subscribe).toHaveBeenCalledTimes(1);
 });
 it('does not reenable a device explicitly disabled by its user', async () => {
  mocks.invoke.mockResolvedValueOnce({ data: { ...status, enabled: false }, error: null });
  expect((await reconcileDevicePush('staff')).enabled).toBe(false);
  expect(mocks.register).not.toHaveBeenCalled();
  expect(mocks.invoke).toHaveBeenCalledTimes(1);
 });
 it('does not override blocked permission or another account opt-in', async () => {
  setPushUser('staff');
  vi.stubGlobal('Notification', { permission: 'denied' });
  expect((await reconcileDevicePush('staff')).enabled).toBe(false);
  expect(mocks.register).not.toHaveBeenCalled();
  vi.stubGlobal('Notification', { permission: 'granted' });
  expect((await reconcileDevicePush('other')).enabled).toBe(false);
  expect(mocks.register).not.toHaveBeenCalled();
 });
 it('synchronizes a replacement endpoint with the authenticated server', async () => {
  setPushUser('staff');
  await reconcileDevicePush('staff');
  expect(mocks.invoke).toHaveBeenCalledWith('web-push', { body: expect.objectContaining({ action: 'subscribe', endpoint: 'https://fcm.googleapis.com/new' }) });
 });
 it('preserves the prior opt-in when checking fails offline', async () => {
  setPushUser('staff');
  mocks.invoke.mockResolvedValueOnce({ data: null, error: new Error('offline') });
  await expect(reconcileDevicePush('staff')).rejects.toThrow('offline');
  expect(localStorage.getItem('safira:push-enabled-user')).toBe('staff');
 });
});