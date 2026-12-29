"use client";

import { useEffect, useState } from "react";
import { IMAGE_MAX_BYTES, IMAGE_MIME_TYPES, profileInputSchema } from "@shopease/shared";
import { shrinkImage } from "@shopease/shared/shrinkImage";
import AuthField from "@/components/AuthField";
import Avatar from "@/components/Avatar";
import { updateProfile } from "@/lib/services/account";
import { updateCustomer, useCustomer } from "@/lib/session";
import { useAuthForm } from "@/lib/useAuthForm";

/** Name and picture of the logged-in customer. */
export default function ProfileForm() {
  const customer = useCustomer();
  /** The new picture, null to remove the current one, undefined to keep it. */
  const [picture, setPicture] = useState<{ file: File; url: string } | null | undefined>();
  const [pictureError, setPictureError] = useState("");
  const [saved, setSaved] = useState(false);
  const url = picture?.url;
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  const { errors, loading, onSubmit } = useAuthForm(profileInputSchema, async ({ name }) => {
    const payload = new FormData();
    payload.append("name", name);
    if (picture) payload.append("image", picture.file, picture.file.name);
    else if (picture === null) payload.append("removeImage", "true");
    updateCustomer((await updateProfile(payload)).data);
    setPicture(undefined);
    setSaved(true);
  });

  async function choose(original: File) {
    setSaved(false);
    setPictureError("");
    const file = (IMAGE_MIME_TYPES as readonly string[]).includes(original.type) ? await shrinkImage(original) : null;
    if (!file) setPictureError("Choose a JPEG, PNG, WebP or GIF picture");
    else if (file.size > IMAGE_MAX_BYTES) setPictureError(`The picture must be ${IMAGE_MAX_BYTES / 1024 / 1024} MB or smaller`);
    else setPicture({ file, url: URL.createObjectURL(file) });
  }

  if (!customer) return null;
  const problem = pictureError || errors.image || errors.form;
  return (
    <form method="post" onSubmit={onSubmit} onChange={() => setSaved(false)} className="max-w-lg space-y-6 rounded-2xl p-6 ring-1 ring-gray-200" noValidate>
      <div className="flex items-center gap-5">
        <Avatar customer={customer} src={picture === undefined ? undefined : (url ?? null)} className="h-24 w-24 text-3xl" />
        <div className="space-y-2 text-sm">
          <label className="inline-block cursor-pointer rounded-lg px-4 py-2 font-medium text-gray-700 ring-1 ring-gray-300 focus-within:ring-2 focus-within:ring-indigo-500 hover:bg-gray-50">
            Change picture
            {/* No name: the file is sent by hand, after shrinking. */}
            <input type="file" accept={IMAGE_MIME_TYPES.join(",")} className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void choose(file);
              }} />
          </label>
          {(picture || (customer.image && picture !== null)) && (
            <button type="button" onClick={() => { setPicture(customer.image ? null : undefined); setSaved(false); }} className="block font-medium text-rose-600 hover:underline">
              Remove picture
            </button>
          )}
        </div>
      </div>
      <AuthField name="name" label="Full name" autoComplete="name" defaultValue={customer.name} error={errors.name} />
      <div>
        <p className="text-sm font-medium text-gray-700">Email</p>
        <p className="mt-1 break-all text-gray-600">{customer.email}</p>
      </div>
      {problem && <p role="alert" className="text-sm text-rose-600">{problem}</p>}
      {saved && <p role="status" className="text-sm text-emerald-700">✓ Profile saved</p>}
      <button type="submit" disabled={loading} className="rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
        {loading ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
