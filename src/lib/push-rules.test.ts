import { describe, it, expect } from "vitest";
import { conversationPath, needsHomeScreen, notificationPreview, incomingEligible } from "./push-rules";

describe("regras de notificações", () => {
  it("notifica somente mensagens recebidas", () => {
    expect(incomingEligible("entrada")).toBe(true);
    expect(incomingEligible("saida")).toBe(false);
  });
  it("oculta nome e conteúdo no modo privado", () => {
    expect(notificationPreview("Ana", "Pedido confidencial", true)).toEqual({ title: "Safira CRM", body: "Você recebeu uma nova mensagem." });
  });
  it("inclui contato e prévia quando autorizado", () => {
    expect(notificationPreview("Ana", "Olá", false)).toEqual({ title: "Safira CRM · Ana", body: "Olá" });
  });
  it("exige tela inicial no iPhone, mas não no Android", () => {
    expect(needsHomeScreen("iPhone OS 16_4", false)).toBe(true);
    expect(needsHomeScreen("iPhone OS 16_4", true)).toBe(false);
    expect(needsHomeScreen("Android", false)).toBe(false);
    expect(needsHomeScreen("Macintosh", false, 5)).toBe(true);
  });
  it("abre a conversa com verificação de acesso", () => {
    expect(conversationPath("abc-123")).toBe("/?conversa=abc-123&push=1");
  });
});