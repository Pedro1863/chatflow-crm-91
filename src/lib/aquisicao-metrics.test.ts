import { describe, it, expect } from "vitest";
import { computeAquisicaoMetrics } from "./aquisicao-metrics";

const DEZEMBRO = {
  from: new Date(2026, 11, 1, 0, 0, 0, 0),
  to: new Date(2026, 11, 31, 23, 59, 59, 999),
};

const customers = [
  { id: "c1", telefone: "5551999990001" },
  { id: "c2", telefone: "5551999998888" },
];

const base = {
  customers,
  from: DEZEMBRO.from,
  to: DEZEMBRO.to,
};

describe("computeAquisicaoMetrics", () => {
  it("conta como tentativas apenas as que entraram no funil dentro do período", () => {
    const metrics = computeAquisicaoMetrics({
      ...base,
      leads: [
        { id: "l1", telefone: "5551999990001", data_entrada: "2026-12-05T10:00:00Z" },
        { id: "l2", telefone: "5551999990002", data_entrada: "2026-12-10T10:00:00Z" },
        { id: "l3", telefone: "5551999990003", data_entrada: "2026-11-15T10:00:00Z" },
      ],
      orders: [
        { customer_id: "c1", data_pedido: "2026-12-12T10:00:00Z" },
        { customer_id: "c2", data_pedido: "2026-12-15T10:00:00Z" },
        { customer_id: "c1", data_pedido: "2026-11-20T10:00:00Z" },
      ],
    });

    // l3 (novembro) fica fora; a venda de novembro fica fora.
    expect(metrics.totalTentativas).toBe(3);
    expect(metrics.totalVendas).toBe(2);
    expect(metrics.taxaTentativas).toBeCloseTo(66.6667, 3);
  });

  it("não soma duas vezes a venda que já tem tentativa no funil", () => {
    const metrics = computeAquisicaoMetrics({
      ...base,
      leads: [{ id: "l1", telefone: "5551999990001", data_entrada: "2026-12-05T10:00:00Z" }],
      orders: [{ customer_id: "c1", data_pedido: "2026-12-12T10:00:00Z" }],
    });

    expect(metrics.totalTentativas).toBe(1);
    expect(metrics.totalVendas).toBe(1);
    expect(metrics.taxaTentativas).toBeCloseTo(100, 6);
  });

  it("junta funil e compradores do período sem repetir a mesma pessoa", () => {
    const metrics = computeAquisicaoMetrics({
      ...base,
      leads: [
        { id: "l1", telefone: "5551999990001", data_entrada: "2026-12-05T10:00:00Z" },
        { id: "l2", telefone: "5551999990002", data_entrada: "2026-12-10T10:00:00Z" },
        { id: "l3", telefone: "5551999990003", data_entrada: "2026-11-15T10:00:00Z" },
      ],
      orders: [
        { customer_id: "c1", data_pedido: "2026-12-12T10:00:00Z" },
        { customer_id: "c2", data_pedido: "2026-12-15T10:00:00Z" },
      ],
    });

    // 2 leads de dezembro + 1 comprador sem tentativa no funil = 3 pessoas.
    expect(metrics.leadsUnicos).toBe(3);
    expect(metrics.totalCustomers).toBe(2);
    expect(metrics.taxaConversao).toBeCloseTo(66.6667, 3);
  });

  it("reconhece o mesmo telefone escrito de formas diferentes", () => {
    const metrics = computeAquisicaoMetrics({
      customers: [{ id: "c1", telefone: "(55) 51 99999-0001" }],
      from: DEZEMBRO.from,
      to: DEZEMBRO.to,
      leads: [{ id: "l1", telefone: "5551999990001", data_entrada: "2026-12-05T10:00:00Z" }],
      orders: [{ customer_id: "c1", data_pedido: "2026-12-12T10:00:00Z" }],
    });

    expect(metrics.leadsUnicos).toBe(1);
    expect(metrics.totalTentativas).toBe(1);
  });

  it("devolve zero sem dividir por zero quando o período está vazio", () => {
    const metrics = computeAquisicaoMetrics({
      ...base,
      leads: [{ id: "l1", telefone: "5551999990001", data_entrada: "2026-11-05T10:00:00Z" }],
      orders: [],
    });

    expect(metrics.totalTentativas).toBe(0);
    expect(metrics.leadsUnicos).toBe(0);
    expect(metrics.taxaConversao).toBe(0);
    expect(metrics.taxaTentativas).toBe(0);
  });
});
