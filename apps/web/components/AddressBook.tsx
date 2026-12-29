"use client";

import { useState } from "react";
import { MAX_ADDRESSES, type Address } from "@shopease/shared";
import AddressForm from "@/components/AddressForm";
import AddressText from "@/components/AddressText";
import { deleteAddress, getAddresses, updateAddress } from "@/lib/services/account";
import { errorText, useLoad } from "@/lib/useLoad";

/** The customer's delivery addresses: add, edit, delete and choose the default. */
export default function AddressBook() {
  const { body, error, setData } = useLoad(getAddresses, undefined);
  /** Id of the address being edited, or "new". */
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  async function change(send: () => Promise<{ data: Address[] }>) {
    setBusy(true);
    setProblem("");
    try {
      setData((await send()).data);
    } catch (err) {
      setProblem(errorText(err));
    } finally {
      setBusy(false);
    }
  }
  const saved = (addresses: Address[]) => { setData(addresses); setEditing(null); };

  if (error) return <p role="alert" className="rounded-lg bg-rose-50 p-4 text-rose-700">{error}</p>;
  if (!body) return <div className="h-48 animate-pulse rounded-2xl bg-gray-100" />;
  const addresses = body.data;
  const action = "font-medium text-indigo-600 hover:underline disabled:opacity-50";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold">Delivery addresses</h2>
        {editing !== "new" && addresses.length > 0 && addresses.length < MAX_ADDRESSES && (
          <button type="button" onClick={() => setEditing("new")} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">+ Add address</button>
        )}
      </div>
      {problem && <p role="alert" className="text-sm text-rose-600">{problem}</p>}
      {(editing === "new" || addresses.length === 0) && (
        <AddressForm onSaved={saved} onCancel={addresses.length ? () => setEditing(null) : undefined} />
      )}
      <ul className="grid gap-4 lg:grid-cols-2">
        {addresses.map((a) => (
          <li key={a.id} className={editing === a.id ? "lg:col-span-2" : "flex flex-col rounded-2xl p-5 ring-1 ring-gray-200"}>
            {editing === a.id ? (
              <AddressForm address={a} onSaved={saved} onCancel={() => setEditing(null)} />
            ) : (
              <>
                <p className="mb-2 flex gap-2 text-xs font-medium">
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-gray-700">{a.label}</span>
                  {a.isDefault && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700">Default</span>}
                </p>
                <AddressText address={a} />
                <div className="mt-auto flex gap-4 pt-4 text-sm">
                  <button type="button" onClick={() => setEditing(a.id)} className={action}>Edit</button>
                  {!a.isDefault && (
                    <button type="button" disabled={busy} onClick={() => change(() => updateAddress(a.id, { ...a, isDefault: true }))} className={action}>Make default</button>
                  )}
                  <button type="button" disabled={busy} onClick={() => { if (confirm("Delete this address?")) void change(() => deleteAddress(a.id)); }}
                    className="font-medium text-rose-600 hover:underline disabled:opacity-50">Delete</button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
