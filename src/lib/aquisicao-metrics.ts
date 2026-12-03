import { normalizeBrazilPhoneE164 } from "@/lib/phone";

export type AquisicaoLead = {
  id?: string;
  telefone: string;
  data_entrada: string | null;
};

export type AquisicaoOrder = {
  customer_id: string;
  data_pedido: string;
};

export type AquisicaoCustomer = {
  id: string;
  telefone: string;
};

export type AquisicaoMetrics = {
  /** Telefones únicos que entraram no funil no período + compradores do período, sem contar duas vezes. */
  leadsUnicos: number;
  /** Clientes distintos com pedido no período. */
  totalCustomers: number;
  /** Percentual de leadsUnicos que compraram no período. */
  taxaConversao: number;
  /** Pedidos dentro do período. */
  totalVendas: number;
  /** Tentativas de venda do período: as do funil + vendas que não passaram pelo funil. */
  totalTentativas: number;
  /** Percentual de totalTentativas que virou venda. */
  taxaTentativas: number;
};

function dentroDoPeriodo(raw: string | null, from: Date, to: Date): boolean {
  if (!raw) return false;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return false;
  return d >= from && d <= to;
}

/**
 * Chave usada para juntar a mesma pessoa vinda do funil e vinda dos pedidos.
 * Sem telefone utilizável, o próprio id garante que ela conte uma única vez.
 */
function chaveDaPessoa(telefone: string | null | undefined, id: string): string {
  const normalizado = normalizeBrazilPhoneE164(telefone);
  return normalizado ? normalizado : `id:${id}`;
}

export function computeAquisicaoMetrics(input: {
  leads: AquisicaoLead[];
  orders: AquisicaoOrder[];
  customers: AquisicaoCustomer[];
  from: Date;
  to: Date;
}): AquisicaoMetrics {
  const { leads, orders, customers, from, to } = input;

  const telefonePorCliente = new Map(
    customers.map((c) => [c.id, chaveDaPessoa(c.telefone, c.id)]),
  );

  const leadsNoPeriodo = leads.filter((l) => dentroDoPeriodo(l.data_entrada, from, to));
  const phonesDeLead = new Set(
    leadsNoPeriodo.map((l) => chaveDaPessoa(l.telefone, l.id ?? l.telefone)),
  );

  const ordersNoPeriodo = orders.filter((o) => dentroDoPeriodo(o.data_pedido, from, to));

  const compradores = new Set<string>();
  for (const o of ordersNoPeriodo) {
    compradores.add(telefonePorCliente.get(o.customer_id) ?? `id:${o.customer_id}`);
  }

  // Vendas que já têm uma tentativa no funil do período não entram de novo na conta.
  const vendasSemTentativaNoFunil = ordersNoPeriodo.filter((o) => {
    const chave = telefonePorCliente.get(o.customer_id) ?? `id:${o.customer_id}`;
    return !phonesDeLead.has(chave);
  }).length;

  const leadsUnicos = new Set([...phonesDeLead, ...compradores]).size;
  const totalCustomers = compradores.size;
  const totalVendas = ordersNoPeriodo.length;
  const totalTentativas = leadsNoPeriodo.length + vendasSemTentativaNoFunil;

  return {
    leadsUnicos,
    totalCustomers,
    taxaConversao: leadsUnicos > 0 ? (totalCustomers / leadsUnicos) * 100 : 0,
    totalVendas,
    totalTentativas,
    taxaTentativas: totalTentativas > 0 ? (totalVendas / totalTentativas) * 100 : 0,
  };
}
