import "server-only";
import type { CustomerDetails, CustomerItem, Paginated, StatusInput } from "@shopease/shared";
import { http } from "@/lib/axios";

const customerPath = (id: string) => `/api/admin/customers/${encodeURIComponent(id)}`;

/** GET /api/admin/customers?page&limit&q&status — newest first. */
export async function getCustomersPage(params: { page: number; limit: number; q?: string; status?: string }): Promise<Paginated<CustomerItem>> {
  const query = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""));
  const res = await http.get<CustomerItem[]>("/api/admin/customers", query);
  return { items: res.data, meta: res.meta! };
}

/** GET /api/admin/customers/:id — with addresses */
export async function getCustomer(id: string) {
  return (await http.get<CustomerDetails>(customerPath(id))).data;
}

/** PATCH /api/admin/customers/:id/status — allows or blocks login; blocking also logs out */
export function setCustomerStatus(id: string, isActive: boolean) {
  return http.patch<{ id: string; isActive: boolean }, StatusInput>(`${customerPath(id)}/status`, { isActive });
}
