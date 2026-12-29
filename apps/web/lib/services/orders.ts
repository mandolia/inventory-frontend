import type { Order, OrderInput } from "@shopease/shared";
import { http } from "@/lib/axios";

/** GET /api/orders — one page of the customer's orders, newest first (`meta` has the page count). */
export function getOrders(page: number) {
  return http.get<Order[]>("/api/orders", { page, limit: 10 });
}

/** GET /api/orders/:id */
export function getOrder(id: string) {
  return http.get<Order>(`/api/orders/${encodeURIComponent(id)}`);
}

/** POST /api/orders — cash on delivery */
export function placeOrder(payload: OrderInput) {
  return http.post<Order, OrderInput>("/api/orders", payload);
}

/** POST /api/orders/:id/cancel */
export function cancelOrder(id: string) {
  return http.post<Order>(`/api/orders/${encodeURIComponent(id)}/cancel`);
}
