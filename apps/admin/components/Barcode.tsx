"use client";

import JsBarcode from "jsbarcode";
import { useEffect, useRef } from "react";
import { formatINR, isValidEan13 } from "@shopease/shared";
import { fmt } from "@/i18n/config";
import { useI18n } from "@/i18n/client";

/** Renders `value` as a barcode: EAN-13 when it is a valid 13-digit EAN, otherwise Code 128. */
export function BarcodeSvg({ value, height = 60 }: { value: string; height?: number }) {
  const { m } = useI18n();
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!ref.current || !value) return;
    try {
      JsBarcode(ref.current, value, {
        format: isValidEan13(value) ? "EAN13" : "CODE128",
        height,
        width: 2,
        fontSize: 14,
        margin: 8,
      });
    } catch {
      // Not encodable. Should not happen: Code 128 covers every value the schema allows.
      ref.current.replaceChildren();
    }
  }, [value, height]);

  if (!value) return null;
  return <svg ref={ref} className="max-w-full" role="img" aria-label={fmt(m.products.barcodeAria, { value })} />;
}

/** Opens a print dialog with a product label: name, price and barcode. */
export function PrintLabelButton({ value, name, price }: { value: string; name: string; price?: number }) {
  const { m } = useI18n();
  const ref = useRef<HTMLDivElement>(null);

  function print() {
    const svg = ref.current?.querySelector("svg")?.outerHTML;
    if (!svg) return;
    const win = window.open("", "_blank", "width=420,height=320");
    if (!win) return alert(m.common.allowPopups);
    const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
    win.document.write(`<!DOCTYPE html><html><head><title>Label</title><style>
      @page { size: auto; margin: 4mm; }
      body { font-family: system-ui, sans-serif; text-align: center; margin: 0; }
      .name { font-weight: 600; font-size: 14px; margin-top: 4px; }
      .price { font-size: 16px; font-weight: 700; }
    </style></head><body>
      <div class="name">${esc(name || "Product")}</div>
      ${price ? `<div class="price">${esc(formatINR(price))}</div>` : ""}
      ${svg}
      <script>window.onload = () => { window.print(); window.close(); };</script>
    </body></html>`);
    win.document.close();
  }

  return (
    <>
      {/* Hidden copy used as the label's source. */}
      <div ref={ref} className="hidden"><BarcodeSvg value={value} /></div>
      <button type="button" onClick={print} disabled={!value}
        className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50 disabled:opacity-50">
        {m.products.printLabel}
      </button>
    </>
  );
}
