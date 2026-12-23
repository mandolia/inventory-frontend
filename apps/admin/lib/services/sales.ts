import "server-only";
import type { Paginated, Sale, SaleInput } from "@shopease/shared";
import { http } from "@/lib/axios";

/** GET /api/sales?from&to&q — newest first. `from` / `to` are inclusive timestamps. */
export async function getSales(filter: { from?: Date; to?: Date; q?: string } = {}) {
  const params = {
    ...(filter.from && { from: filter.from.toISOString() }),
    ...(filter.to && { to: filter.to.toISOString() }),
    ...(filter.q && { q: filter.q }),
  };
  return (await http.get<Sale[]>("/api/sales", params)).data;
}

/** GET /api/sales/:id (id or bill number) */
export async function getSale(id: string) {
  return (await http.get<Sale>(`/api/sales/${encodeURIComponent(id)}`)).data;
}

/** POST /api/sales — reduces stock and returns the saved bill */
export function createSale(payload: SaleInput) {
  return http.post<Sale, SaleInput>("/api/sales", payload);
}

/** Start of today (server time), for "today's sales". */
export function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/** GET /api/sales?page&limit… — one page of bills; `meta.summary` has revenue, bills and items for the whole filter. */
export async function getSalesPage(filter: { from?: Date; to?: Date; q?: string; page: number; limit: number }): Promise<Paginated<Sale>> {
  const res = await http.get<Sale[]>("/api/sales", {
    page: filter.page,
    limit: filter.limit,
    ...(filter.from && { from: filter.from.toISOString() }),
    ...(filter.to && { to: filter.to.toISOString() }),
    ...(filter.q && { q: filter.q }),
  });
  return { items: res.data, meta: res.meta! };
}
