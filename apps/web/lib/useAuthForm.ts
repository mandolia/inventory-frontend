"use client";

import { useState, type FormEvent } from "react";
import { ApiError } from "@/lib/axios";

type Issue = { path: PropertyKey[]; message: string };
type Errors = Record<string, string>;
/** The part of a zod schema that is needed here. */
type Schema<T> = { safeParse(values: unknown): { success: true; data: T } | { success: false; error: { issues: Issue[] } } };

function byField(issues: Issue[]): Errors {
  const errors: Errors = {};
  for (const { path, message } of issues) errors[String(path[0] ?? "form")] ??= message;
  return errors;
}

/**
 * State and submit handler of an account form: checks the fields with `schema`, then calls `send`.
 * `errors` holds messages by field name, and under "form" those that belong to no field.
 */
export function useAuthForm<T>(schema: Schema<T>, send: (values: T) => Promise<void>, extra: Record<string, string> = {}) {
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = { ...extra, ...Object.fromEntries(new FormData(e.currentTarget)) } as Record<string, string>;
    const parsed = schema.safeParse(fields);
    const found = parsed.success ? {} : byField(parsed.error.issues);
    if ("confirm" in fields && fields.confirm !== fields.password) found.confirm = "Passwords do not match";
    setErrors(found);
    if (!parsed.success || Object.keys(found).length > 0) return;

    setLoading(true);
    try {
      await send(parsed.data);
    } catch (err) {
      const issues = err instanceof ApiError ? (err.data as { issues?: Issue[] } | null)?.issues : undefined;
      setErrors(issues ? byField(issues) : { form: err instanceof ApiError ? err.message : "Something went wrong. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  return { errors, loading, onSubmit };
}
