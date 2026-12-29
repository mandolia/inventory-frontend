"use client";

import { useSyncExternalStore } from "react";
import type { Customer, CustomerSession } from "@shopease/shared";
import { ApiError, tokenStore } from "@/lib/axios";
import { me } from "@/lib/services/auth";

/** The logged-in customer, kept in localStorage next to the token so the header can show the name at once. */
const KEY = "shopease_customer";
const EVENT = "shopease-session-change";

// Parsed value is cached so useSyncExternalStore sees the same object until the data changes.
let cachedRaw: string | null = null;
let cachedCustomer: Customer | null = null;

function read(): Customer | null {
  const raw = localStorage.getItem(KEY);
  if (raw === cachedRaw) return cachedCustomer;
  cachedRaw = raw;
  try {
    const parsed = raw ? (JSON.parse(raw) as Partial<Customer> | null) : null;
    cachedCustomer = typeof parsed?.name === "string" && typeof parsed.email === "string" ? (parsed as Customer) : null;
  } catch {
    cachedCustomer = null;
  }
  return cachedCustomer;
}

function write(customer: Customer | null) {
  if (customer) localStorage.setItem(KEY, JSON.stringify(customer));
  else localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

export function startSession({ token, customer }: CustomerSession) {
  tokenStore.set(token);
  write(customer);
}

/** Shows changed details, e.g. after saving the profile. */
export function updateCustomer(customer: Customer) {
  write(customer);
}

export function endSession() {
  tokenStore.clear();
  write(null);
}

/** Asks the API whether the stored login still works, and ends it if not (expired, or the password was reset). */
export async function checkSession() {
  const token = tokenStore.get();
  if (!token) {
    if (read()) write(null);
    return;
  }
  try {
    const { data } = await me();
    if (tokenStore.get() === token) write(data);
  } catch (err) {
    // Only when the API says so: being offline must not log anyone out.
    if (err instanceof ApiError && err.statusCode === 401 && tokenStore.get() === token) endSession();
  }
}

function subscribe(onChange: () => void) {
  // Other tabs; the key is null when all storage was cleared.
  const onStorage = (e: StorageEvent) => { if (e.key === KEY || e.key === null) onChange(); };
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** The logged-in customer, null when logged out, or undefined while not known yet (rendering on the server). */
export function useSession(): Customer | null | undefined {
  return useSyncExternalStore<Customer | null | undefined>(subscribe, read, () => undefined);
}

/** The logged-in customer, or null. */
export function useCustomer(): Customer | null {
  return useSession() ?? null;
}

/* The page that asked for a login, to come back to it (kept for this tab only). */
const RETURN_KEY = "shopease_return";
export const setReturnPath = (path: string) => sessionStorage.setItem(RETURN_KEY, path);
export const getReturnPath = () => sessionStorage.getItem(RETURN_KEY) ?? "/";
export const clearReturnPath = () => sessionStorage.removeItem(RETURN_KEY);
