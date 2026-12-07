// @vitest-environment node
import { it, expect } from 'vitest';
import webpush from 'web-push';
import { p256 } from '@noble/curves/nist.js';
import { createHash } from 'node:crypto';

it('derives a valid VAPID pair and encrypts message content with the established Web Push library', () => {
 const seed = createHash('sha256').update('non-secret-fixture-only').digest();
 const publicKey = Buffer.from(p256.getPublicKey(seed, false)).toString('base64url');
 webpush.setVapidDetails('https://crm.example.test', publicKey, seed.toString('base64url'));
 const client = webpush.generateVAPIDKeys();
 const request = webpush.generateRequestDetails({ endpoint: 'https://fcm.googleapis.com/fcm/send/test-fixture', keys: { p256dh: client.publicKey, auth: Buffer.alloc(16, 1).toString('base64url') } }, 'Confidential message');
 expect(request.headers['Content-Encoding']).toBe('aes128gcm');
 expect(request.headers.Authorization).toMatch(/^vapid /);
 expect(request.body?.toString()).not.toContain('Confidential message');
 expect(request.body?.byteLength).toBeGreaterThan(0);
});
