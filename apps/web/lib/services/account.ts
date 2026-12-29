import type { Address, AddressInput, Customer } from "@shopease/shared";
import { http } from "@/lib/axios";

/** PUT /api/account — multipart: name, image?, removeImage? */
export function updateProfile(payload: FormData) {
  return http.put<Customer, FormData>("/api/account", payload, { headers: { "Content-Type": "multipart/form-data" } });
}

/* Every address request answers with the whole list, the default address first. */

export function getAddresses() {
  return http.get<Address[]>("/api/account/addresses");
}

export function addAddress(payload: AddressInput) {
  return http.post<Address[], AddressInput>("/api/account/addresses", payload);
}

export function updateAddress(id: string, payload: AddressInput) {
  return http.put<Address[], AddressInput>(`/api/account/addresses/${id}`, payload);
}

export function deleteAddress(id: string) {
  return http.delete<Address[]>(`/api/account/addresses/${id}`);
}
