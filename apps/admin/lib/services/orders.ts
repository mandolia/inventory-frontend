import "server-only";
import type { Order, OrderStatus, OrderStatusInput, Paginated } from "@shopease/shared";
import { http } from "@/lib/axios";

const orderPath = (id: string) => `/api/admin/orders/${encodeURIComponent(id)}`;

/** GET /api/admin/orders?page&limit&q&status&customer — newest first. */
export async function getOrdersPage(params: { page: number; limit: number; q?: string; status?: string; customer?: string }): Promise<Paginated<Order>> {
  const query = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""));
  const res = await http.get<Order[]>("/api/admin/orders", query);
  return { items: res.data, meta: res.meta! };
}

/** GET /api/admin/orders/:id */
export async function getOrder(id: string) {
  return (await http.get<Order>(orderPath(id))).data;
}

/** PATCH /api/admin/orders/:id/status — cancelling puts the items back in stock */
export function setOrderStatus(id: string, status: OrderStatus) {
  return http.patch<Order, OrderStatusInput>(`${orderPath(id)}/status`, { status });
}
