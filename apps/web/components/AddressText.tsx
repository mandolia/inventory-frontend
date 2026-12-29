import { addressLines, type Address } from "@shopease/shared";

/** Name, address lines and phone number. */
export default function AddressText({ address }: { address: Omit<Address, "id" | "isDefault"> }) {
  return (
    <address className="text-sm not-italic text-gray-600">
      <span className="block font-medium text-gray-900">{address.fullName}</span>
      {addressLines(address).map((line, i) => <span key={i} className="block break-words">{line}</span>)}
      <span className="block">Phone: {address.phone}</span>
    </address>
  );
}
