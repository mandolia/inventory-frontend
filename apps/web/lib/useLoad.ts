"use client";

import { useEffect, useState } from "react";
import type { ApiResponse } from "@shopease/shared";
import { ApiError } from "@/lib/axios";
import { endSession } from "@/lib/session";

/** Text to show for a failed request. Also logs out when the login is no longer valid. */
export function errorText(err: unknown): string {
  if (err instanceof ApiError && err.statusCode === 401) endSession();
  return err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
}

/**
 * Loads data in the browser. `load` must be a function defined outside the component; it runs again when `arg` changes.
 * `body` is undefined until the data for the current `arg` is there.
 */
export function useLoad<T, A extends string | number | undefined>(load: (arg: A) => Promise<ApiResponse<T>>, arg: A) {
  const [state, setState] = useState<{ arg: A; body?: ApiResponse<T>; error?: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    load(arg)
      .then((body) => { if (!cancelled) setState({ arg, body }); })
      .catch((err) => { if (!cancelled) setState({ arg, error: errorText(err) }); });
    return () => { cancelled = true; };
  }, [load, arg]);

  const current = state?.arg === arg ? state : null;
  return {
    body: current?.body,
    error: current?.error,
    /** Shows newer data, e.g. the answer to a change. */
    setData: (data: T) => setState((s) => (s?.body ? { ...s, body: { ...s.body, data } } : s)),
  };
}
