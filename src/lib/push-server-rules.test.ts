import { describe, it, expect } from 'vitest';
import { isSafePushEndpoint, pushPayload, classifyPushFailure } from '../../supabase/functions/web-push/rules';

describe('server push rules', () => {
 it('expires only subscriptions rejected with 404 or 410', () => {
  expect(classifyPushFailure(404)).toBe('expired');
  expect(classifyPushFailure(410)).toBe('expired');
  expect(classifyPushFailure(429)).toBe('failed');
  expect(classifyPushFailure(500)).toBe('failed');
  expect(classifyPushFailure(0)).toBe('failed');
 });
 it('accepts the iOS, Android and Firefox push services', () => {
  expect(isSafePushEndpoint('https://web.push.apple.com/a')).toBe(true);
  expect(isSafePushEndpoint('https://fcm.googleapis.com/fcm/send/a')).toBe(true);
  expect(isSafePushEndpoint('https://updates.push.services.mozilla.com/a')).toBe(true);
 });
 it('rejects arbitrary hosts, local addresses, credentials, ports and HTTP', () => {
  for (const url of ['http://fcm.googleapis.com/a', 'https://localhost/a', 'https://fcm.googleapis.com.evil.test/a', 'https://user:pass@fcm.googleapis.com/a', 'https://fcm.googleapis.com:8443/a', 'https://127.0.0.1/a']) expect(isSafePushEndpoint(url)).toBe(false);
 });
 it('never sends a contact name or message in private mode', () => {
  const payload = pushPayload('Ana', 'Confidencial', false, 'contact', 'user', 'message', 2);
  expect(payload.title).toBe('Safira CRM');
  expect(payload.body).toBe('Você recebeu uma nova mensagem.');
  expect(payload.badge).toBe(2);
  expect(payload.url).toBe('/?conversa=contact&push=1');
 });
});
