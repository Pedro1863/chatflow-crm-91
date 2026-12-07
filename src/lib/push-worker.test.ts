// @vitest-environment node
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { MessageChannel } from 'node:worker_threads';
import { IDBFactory } from 'fake-indexeddb';

const source = readFileSync('public/crm-push-sw.js', 'utf8');
function worker() {
 const handlers = new Map<string, (event: any) => void>();
 const showNotification = vi.fn().mockResolvedValue(undefined);
 const setAppBadge = vi.fn().mockResolvedValue(undefined);
 const notification = { data: { contactId: 'c' }, close: vi.fn() };
 const focusedClient = { visibilityState: 'visible', focused: true, postMessage: (_data: unknown, ports: any[]) => { ports[0].postMessage({ userId: 'u', visible: true }); ports[0].close(); } };
 const clients = { matchAll: vi.fn().mockResolvedValue([]), openWindow: vi.fn().mockResolvedValue(undefined), claim: vi.fn().mockResolvedValue(undefined) };
 const self = { location: { origin: 'https://crm.example.test' }, navigator: { setAppBadge }, registration: { showNotification, getNotifications: vi.fn().mockResolvedValue([notification]) }, clients, skipWaiting: vi.fn(), addEventListener: (type: string, handler: (event: any) => void) => handlers.set(type, handler) };
 runInNewContext(source, { self, indexedDB: new IDBFactory(), URL, MessageChannel, setTimeout, clearTimeout });
 async function emit(type: string, event: any) {
  let work = Promise.resolve();
  handlers.get(type)?.({ ...event, waitUntil: (promise: Promise<void>) => { work = promise; } });
  await work;
 }
 return { emit, showNotification, setAppBadge, notification, clients, focusedClient };
}
const payload = { userId: 'u', messageId: 'm', contactId: 'c', title: 'Safira CRM', body: 'Mensagem', url: '/?conversa=c&push=1', badge: 3 };

describe('background push worker', () => {
 it('deduplicates the same message after separate push events', async () => {
  const w = worker();
  await w.emit('message', { data: { type: 'PUSH_OWNER', userId: 'u' } });
  await w.emit('push', { data: { json: () => payload } });
  await w.emit('push', { data: { json: () => payload } });
  expect(w.showNotification).toHaveBeenCalledTimes(1);
  expect(w.setAppBadge).toHaveBeenCalledWith(3);
 });
 it('does not expose another account notification', async () => {
  const w = worker();
  await w.emit('message', { data: { type: 'PUSH_OWNER', userId: 'other' } });
  await w.emit('push', { data: { json: () => payload } });
  expect(w.showNotification).not.toHaveBeenCalled();
 });
 it('keeps foreground push visible for iOS but silent to avoid duplicate alerts', async () => {
  const w = worker();
  w.clients.matchAll.mockResolvedValue([w.focusedClient]);
  await w.emit('message', { data: { type: 'PUSH_OWNER', userId: 'u' } });
  await w.emit('push', { data: { json: () => payload } });
  expect(w.showNotification).toHaveBeenCalledTimes(1);
  expect(w.showNotification.mock.calls[0][1].silent).toBe(true);
 });
 it('clears only notifications for the read conversation and updates badge', async () => {
  const w = worker();
  await w.emit('message', { data: { type: 'PUSH_READ', contactId: 'c', badge: 0 } });
  expect(w.notification.close).toHaveBeenCalledTimes(1);
  expect(w.setAppBadge).toHaveBeenCalledWith(0);
 });
 it('rejects off-origin notification links', async () => {
  const w = worker();
  await w.emit('message', { data: { type: 'PUSH_OWNER', userId: 'u' } });
  await w.emit('push', { data: { json: () => ({ ...payload, url: 'https://evil.example.test/' }) } });
  expect(w.showNotification).not.toHaveBeenCalled();
 });
 it('opens the authorized conversation on the CRM origin', async () => {
  const w = worker();
  await w.emit('message', { data: { type: 'PUSH_OWNER', userId: 'u' } });
  await w.emit('notificationclick', { notification: { close: vi.fn(), data: { userId: 'u', url: '/?conversa=c&push=1' } } });
  expect(w.clients.openWindow).toHaveBeenCalledWith('https://crm.example.test/?conversa=c&push=1');
 });
});
