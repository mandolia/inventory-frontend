"use client";

import { ADDRESS_LABELS, INDIAN_STATES, addressInputSchema, type Address } from "@shopease/shared";
import { inputClass } from "@/components/AuthCard";
import AuthField from "@/components/AuthField";
import { addAddress, updateAddress } from "@/lib/services/account";
import { useCustomer } from "@/lib/session";
import { useAuthForm } from "@/lib/useAuthForm";

const formSchema = {
  safeParse: (values: unknown) => {
    const fields = values as Record<string, string>;
    return addressInputSchema.safeParse({ ...fields, isDefault: fields.isDefault === "on" });
  },
};

type Props = {
  /** The address to change; a new one is added without it. */
  address?: Address;
  /** Gets the customer's new list of addresses. */
  onSaved: (addresses: Address[]) => void;
  onCancel?: () => void;
};

export default function AddressForm({ address, onSaved, onCancel }: Props) {
  const customer = useCustomer();
  const { errors, loading, onSubmit } = useAuthForm(formSchema, async (values) => {
    onSaved((await (address ? updateAddress(address.id, values) : addAddress(values))).data);
  });

  return (
    <form method="post" onSubmit={onSubmit} className="space-y-4 rounded-2xl p-5 ring-1 ring-gray-200" noValidate>
      <h2 className="font-semibold">{address ? "Edit address" : "New address"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <AuthField name="fullName" label="Full name" autoComplete="name" defaultValue={address?.fullName ?? customer?.name} error={errors.fullName} />
        <AuthField name="phone" label="Mobile number" type="tel" autoComplete="tel" placeholder="98765 43210" defaultValue={address?.phone} error={errors.phone} />
      </div>
      <AuthField name="line1" label="House number and street" autoComplete="address-line1" defaultValue={address?.line1} error={errors.line1} />
      <AuthField name="line2" label="Area, landmark (optional)" autoComplete="address-line2" defaultValue={address?.line2} error={errors.line2} />
      <div className="grid gap-4 sm:grid-cols-3">
        <AuthField name="pincode" label="PIN code" inputMode="numeric" autoComplete="postal-code" maxLength={6} defaultValue={address?.pincode} error={errors.pincode} />
        <AuthField name="city" label="City" autoComplete="address-level2" defaultValue={address?.city} error={errors.city} />
        <div>
          <label htmlFor="state" className="block text-sm font-medium text-gray-700">State</label>
          <select id="state" name="state" autoComplete="address-level1" defaultValue={address?.state ?? ""} aria-invalid={!!errors.state} className={`${inputClass} bg-white`}>
            <option value="" disabled>Choose…</option>
            {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
          </select>
          {errors.state && <p className="mt-1 text-sm text-rose-600">{errors.state}</p>}
        </div>
      </div>
      <fieldset className="flex flex-wrap gap-4 text-sm">
        <legend className="mb-1 font-medium text-gray-700">Type</legend>
        {ADDRESS_LABELS.map((l) => (
          <label key={l} className="flex items-center gap-2">
            <input type="radio" name="label" value={l} defaultChecked={l === (address?.label ?? "Home")} /> {l}
          </label>
        ))}
      </fieldset>
      {!address?.isDefault && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isDefault" /> Use as my default address
        </label>
      )}
      {errors.form && <p role="alert" className="text-sm text-rose-600">{errors.form}</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={loading} className="rounded-lg bg-indigo-600 px-5 py-2 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
          {loading ? "Saving…" : "Save address"}
        </button>
        {onCancel && <button type="button" onClick={onCancel} className="rounded-lg px-5 py-2 font-medium text-gray-600 hover:bg-gray-100">Cancel</button>}
      </div>
    </form>
  );
}
