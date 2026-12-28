"use client";

import { useEffect, useRef, useState } from "react";
import type { ColorItem } from "@shopease/shared";
import { useI18n } from "@/i18n/client";

type Props = {
  /** Id of the button, for its label. */
  id: string;
  /** Form field that carries the chosen colour's id. */
  name: string;
  /** Sorted by type and group: a heading is shown whenever it changes. */
  colors: ColorItem[];
  value: string;
  onChange: (id: string) => void;
};

const headingOf = (c: ColorItem) => (c.group ? `${c.type} · ${c.group}` : c.type);

function Swatch({ code }: { code?: string }) {
  return <span className="h-6 w-6 shrink-0 rounded ring-1 ring-gray-300" style={{ backgroundColor: code }} aria-hidden />;
}

/** Searchable dropdown that shows every colour next to its name and code (a <select> cannot). */
export default function ColorPicker({ id, name, colors, value, onChange }: Props) {
  const { m } = useI18n();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const chosen = colors.find((c) => c.id === value);
  const q = query.trim().toLowerCase();
  const matches = q ? colors.filter((c) => `${c.title} ${c.code} ${headingOf(c)}`.toLowerCase().includes(q)) : colors;
  // "None" comes first, except while searching.
  const options: (ColorItem | null)[] = q ? matches : [null, ...matches];
  const optionId = (index: number) => `${id}-option-${index}`;

  // Keeps the highlighted row in view.
  useEffect(() => {
    if (open) list.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function show() {
    setQuery("");
    setActive(Math.max(0, colors.findIndex((c) => c.id === value) + 1));
    setOpen(true);
  }

  function close() {
    setOpen(false);
    button.current?.focus();
  }

  function choose(option: ColorItem | null | undefined) {
    if (option === undefined) return;
    onChange(option?.id ?? "");
    close();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") setActive(Math.min(active + 1, options.length - 1));
    else if (e.key === "ArrowUp") setActive(Math.max(active - 1, 0));
    else if (e.key === "Enter") choose(options[active]); // must not submit the form
    else if (e.key === "Escape") close();
    else return;
    e.preventDefault();
  }

  return (
    <div className="relative mt-1" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <input type="hidden" name={name} value={value} />
      <button ref={button} id={id} type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => (open ? close() : show())}
        className="flex w-full items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-left text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200">
        <Swatch code={chosen?.code} />
        <span className="flex-1 truncate">{chosen ? chosen.title : m.common.none}</span>
        {chosen && <span className="font-mono text-xs text-gray-500">{chosen.code}</span>}
        <span aria-hidden className="text-gray-500">▾</span>
      </button>

      {open && (
        <div className="absolute z-20 mt-1 w-full rounded-lg bg-white shadow-lg ring-1 ring-gray-300">
          <input type="search" autoFocus value={query} onChange={(e) => { setQuery(e.target.value); setActive(0); }} onKeyDown={onKeyDown}
            role="combobox" aria-expanded aria-controls={`${id}-list`} aria-activedescendant={options.length > 0 ? optionId(active) : undefined}
            aria-label={m.colors.searchPlaceholder} placeholder={m.colors.searchPlaceholder}
            className="w-full rounded-t-lg border-b border-gray-200 px-3 py-2 text-sm focus:outline-none" />
          {/* tabIndex: clicking the scrollbar must not count as leaving the picker. */}
          <ul ref={list} id={`${id}-list`} role="listbox" tabIndex={-1} className="max-h-72 overflow-y-auto py-1 text-sm focus:outline-none">
            {options.length === 0 && <li className="px-3 py-2 text-gray-500">{m.colors.noMatch}</li>}
            {options.map((option, i) => {
              const previous = options[i - 1];
              const heading = option && (!previous || headingOf(previous) !== headingOf(option)) ? headingOf(option) : null;
              return [
                heading && <li key={`heading-${option!.id}`} role="presentation" className="px-3 pb-1 pt-2 text-xs font-semibold text-gray-500">{heading}</li>,
                <li key={option?.id ?? "none"} id={optionId(i)} role="option" aria-selected={(option?.id ?? "") === value} data-active={i === active}
                  onMouseDown={(e) => e.preventDefault()} onClick={() => choose(option)}
                  className={`flex cursor-pointer items-center gap-3 px-3 py-1.5 ${i === active ? "bg-indigo-50" : "hover:bg-gray-50"}`}>
                  <Swatch code={option?.code} />
                  <span className="flex-1 truncate">{option ? option.title : m.common.none}</span>
                  {option && <span className="font-mono text-xs text-gray-500">{option.code}</span>}
                </li>,
              ];
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
