"use client";

import { useActionState, useEffect, useState } from "react";
import { FREE_DELIVERY_FROM, IMAGE_MAX_BYTES, IMAGE_MIME_TYPES, formatINR, type StoreSettings } from "@shopease/shared";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { saveSettings } from "@/lib/actions";

const input =
  "mt-1 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";

function Field({ label, name, error, hint, children }: { label: string; name: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

export default function SettingsForm({ settings, logoSrc }: { settings: StoreSettings; logoSrc?: string }) {
  const [state, formAction, pending] = useActionState(saveSettings, {});
  const { m } = useI18n();
  const t = m.settings;
  const errors = state.fieldErrors ?? {};

  // Live preview of the bill header
  const [name, setName] = useState(settings.storeName);
  const [address, setAddress] = useState(settings.address);
  const [gst, setGst] = useState(settings.gstNumber);
  const [preview, setPreview] = useState<string | undefined>();
  const [removeLogo, setRemoveLogo] = useState(false);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const logo = preview ?? (removeLogo ? undefined : logoSrc);

  return (
    <form action={formAction} className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-5 rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-200 lg:col-span-2">
        <h2 className="font-semibold">{t.brand}</h2>
        <Field label={t.storeName} name="storeName" error={errors.storeName}>
          <input id="storeName" name="storeName" required defaultValue={settings.storeName} onChange={(e) => setName(e.target.value)} className={input} />
        </Field>
        <Field label={t.logo} name="image" error={errors.image}>
          <input
            id="image"
            name="image"
            type="file"
            accept={IMAGE_MIME_TYPES.join(",")}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file && file.size > IMAGE_MAX_BYTES) {
                alert(t.logoTooLarge);
                e.target.value = "";
                setPreview(undefined);
                return;
              }
              setPreview(file ? URL.createObjectURL(file) : undefined);
            }}
            className="mt-1 block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
          />
        </Field>
        {logoSrc && !preview && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="removeImage" checked={removeLogo} onChange={(e) => setRemoveLogo(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-rose-600" />
            {t.removeLogo}
          </label>
        )}

        <h2 className="border-t border-gray-100 pt-5 font-semibold">{t.contact}</h2>
        <Field label={t.address} name="address" error={errors.address}>
          <textarea id="address" name="address" rows={3} defaultValue={settings.address} onChange={(e) => setAddress(e.target.value)} className={input} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t.phone} name="phone" error={errors.phone}>
            <input id="phone" name="phone" inputMode="tel" defaultValue={settings.phone} className={input} />
          </Field>
          <Field label={t.email} name="email" error={errors.email}>
            <input id="email" name="email" type="email" defaultValue={settings.email} className={input} />
          </Field>
        </div>

        <h2 className="border-t border-gray-100 pt-5 font-semibold">{t.taxAndBill}</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t.gstNumber} name="gstNumber" error={errors.gstNumber} hint={t.gstHint}>
            <input id="gstNumber" name="gstNumber" maxLength={15} defaultValue={settings.gstNumber}
              onChange={(e) => setGst(e.target.value.toUpperCase())} className={`${input} font-mono uppercase`} />
          </Field>
          <Field label={t.taxRate} name="taxRate" error={errors.taxRate} hint={t.taxRateHint}>
            <input id="taxRate" name="taxRate" type="number" min={0} max={28} step="0.01" defaultValue={settings.taxRate} className={input} />
          </Field>
        </div>
        <Field label={t.deliveryCharge} name="deliveryCharge" error={errors.deliveryCharge} hint={fmt(t.deliveryChargeHint, { amount: formatINR(FREE_DELIVERY_FROM) })}>
          <input id="deliveryCharge" name="deliveryCharge" type="number" min={0} step="0.01" defaultValue={settings.deliveryCharge ?? 0} className={input} />
        </Field>
        <Field label={t.billFooter} name="billFooter" error={errors.billFooter}>
          <input id="billFooter" name="billFooter" maxLength={200} defaultValue={settings.billFooter} className={input} />
        </Field>
      </div>

      <div className="space-y-4">
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-200">
          <p className="text-sm font-medium text-gray-500">{t.headerPreview}</p>
          <div className="mt-3 flex items-start gap-3 rounded-lg p-3 ring-1 ring-gray-200">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" className="h-14 w-14 rounded-lg object-contain" />
            ) : (
              <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-gray-100 text-2xl" aria-hidden>🏪</span>
            )}
            <div className="min-w-0">
              <p className="font-bold">{name || t.storeNamePlaceholder}</p>
              {address && <p className="whitespace-pre-line text-xs text-gray-600">{address}</p>}
              {gst && <p className="text-xs font-medium">GSTIN: {gst}</p>}
            </div>
          </div>
        </div>

        {state.error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{state.error}</p>}

        <button type="submit" disabled={pending}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
          {pending ? m.common.saving : t.save}
        </button>
      </div>
    </form>
  );
}
