export function isSafePushEndpoint(endpoint: string): boolean {
  try {
    const url = new URL(endpoint);
    const hosts = ['fcm.googleapis.com', 'updates.push.services.mozilla.com', 'push.apple.com', 'notify.windows.com', 'push.microsoft.com'];
    return url.protocol === 'https:' && !url.username && !url.password && (!url.port || url.port === '443') &&
      hosts.some(host => url.hostname === host || url.hostname.endsWith(`.${host}`));
  } catch { return false; }
}
export function classifyPushFailure(status: number): 'expired' | 'failed' {
  return status === 404 || status === 410 ? 'expired' : 'failed';
}
export function pushPayload(name: string | null, message: string, preview: boolean, contactId: string, userId: string, messageId: string, badge: number) {
  return {
    title: preview ? `Safira CRM · ${name || 'Nova mensagem'}` : 'Safira CRM',
    body: preview ? message.slice(0, 160) : 'Você recebeu uma nova mensagem.',
    url: `/?conversa=${encodeURIComponent(contactId)}&push=1`,
    contactId, userId, messageId, badge,
  };
}
