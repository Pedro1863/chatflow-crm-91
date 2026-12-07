export const PUSH_WORKER_PATH = "/crm-push-sw.js";

export function conversationPath(id: string): string {
  return `/?conversa=${encodeURIComponent(id)}&push=1`;
}

export function needsHomeScreen(userAgent: string, standalone: boolean, touchPoints = 0): boolean {
  return (/iPad|iPhone|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1)) && !standalone;
}

export function notificationPreview(name: string | null, message: string, hidden: boolean) {
  return hidden
    ? { title: "Safira CRM", body: "Você recebeu uma nova mensagem." }
    : { title: `Safira CRM · ${name || "Nova mensagem"}`, body: message.slice(0, 160) };
}

export function incomingEligible(direction: string): boolean {
  return direction === "entrada";
}