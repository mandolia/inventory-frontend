import "server-only";
import ExcelJS from "exceljs";
import { normalizeColorCode, type ColorItem } from "@shopease/shared";

/** The two required column headings. Kept in English in every language, so a file works whatever the admin's language is. */
const HEADINGS = { title: "Name", code: "Hex code" } as const;

/**
 * Headings accepted on import, compared in lower case without spaces or punctuation ("colour" = "color").
 * Colour group, Type and Active are optional and not exported. Any other column, such as R, G and B, is ignored.
 */
const ACCEPTED = {
  title: ["name", "colorname", "title"],
  code: ["hexcode", "hex", "hexacode", "hexa", "hexadecimal", "hexcolor", "hexcolorcode", "colorcode"],
  group: ["colorgroup", "group", "colorfamily"],
  type: ["type"],
  isActive: ["active"],
};
type Column = keyof typeof ACCEPTED;

/** The headings may sit below a title or logo: how many rows to search for them. */
const HEADING_SEARCH_ROWS = 10;

export const COLOR_FILE_MAX_BYTES = 2 * 1024 * 1024;

/** One row of an uploaded file, e.g. a paint chart (No, Swatch, Colour name, Hex code, R, G, B, Colour group). `row` is its row number in Excel. */
export type ColorRow = { row: number; title: string; code: string; type: string; group?: string; isActive?: boolean };

export type ParsedColorFile =
  | { ok: true; rows: ColorRow[] }
  | { ok: false; reason: "unreadable" }
  | { ok: false; reason: "columns"; missing: string }
  | { ok: false; reason: "active"; row: number };

/** Builds the Excel file of a type's colours: name and hex code. With no colours it is a blank file to fill in. */
export async function buildColorWorkbook(colors: ColorItem[]) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Colors", { views: [{ state: "frozen", ySplit: 1 }] });
  sheet.columns = [
    { header: HEADINGS.title, key: "title", width: 32 },
    // Text format: otherwise Excel turns a typed 000080 into 80.
    { header: HEADINGS.code, key: "code", width: 14, style: { numFmt: "@" } },
  ];
  sheet.getRow(1).font = { bold: true };
  for (const color of colors) {
    const row = sheet.addRow({ title: color.title, code: color.code });
    const argb = `FF${color.code.slice(1)}`;
    row.getCell("code").fill = { type: "pattern", pattern: "solid", fgColor: { argb } };
    row.getCell("code").font = { color: { argb: isDark(color.code) ? "FFFFFFFF" : "FF000000" } };
  }
  return workbook.xlsx.writeBuffer();
}

function isDark(code: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(code.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 < 140;
}

/** Reads the first sheet that has the required headings (others, e.g. "Notes", are skipped). Columns are found by heading, in any order; blank rows are skipped. */
export async function parseColorWorkbook(data: ArrayBuffer): Promise<ParsedColorFile> {
  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(data);
  } catch {
    return { ok: false, reason: "unreadable" };
  }
  if (workbook.worksheets.length === 0) return { ok: false, reason: "unreadable" };

  let sheet = workbook.worksheets[0];
  let headingRow = 1;
  let columns = findColumns(sheet.getRow(1));
  search: for (const candidate of workbook.worksheets) {
    for (let n = 1; n <= HEADING_SEARCH_ROWS; n++) {
      const found = findColumns(candidate.getRow(n));
      if (found.title && found.code) {
        [sheet, headingRow, columns] = [candidate, n, found];
        break search;
      }
    }
  }
  const missing = (["title", "code"] as const).filter((key) => !columns[key]).map((key) => HEADINGS[key]);
  if (missing.length > 0) return { ok: false, reason: "columns", missing: missing.join(", ") };

  const rows: ColorRow[] = [];
  let badActiveRow: number | undefined;
  sheet.eachRow((row, number) => {
    if (number <= headingRow) return;
    const text = (key: Column) => (columns[key] ? row.getCell(columns[key]).text.trim() : "");
    const title = text("title");
    const code = codeText(row.getCell(columns.code!));
    if (!title && !code) return;
    const active = text("isActive").toLowerCase();
    const isActive = ["yes", "true", "1"].includes(active) ? true : ["no", "false", "0"].includes(active) ? false : undefined;
    if (active && isActive === undefined) badActiveRow ??= number;
    rows.push({ row: number, title, code, type: text("type"), group: text("group") || undefined, isActive });
  });
  if (badActiveRow) return { ok: false, reason: "active", row: badActiveRow };
  return { ok: true, rows };
}

function findColumns(row: ExcelJS.Row) {
  const columns: Partial<Record<Column, number>> = {};
  row.eachCell((cell, index) => {
    const heading = cell.text.toLowerCase().replace("colour", "color").replace(/[^a-z]/g, "");
    for (const key of Object.keys(ACCEPTED) as Column[]) {
      if (ACCEPTED[key].includes(heading)) columns[key] ??= index;
    }
  });
  return columns;
}

/** Excel drops leading zeros from all-digit codes stored as numbers (000080 -> 80): put them back. */
function codeText(cell: ExcelJS.Cell) {
  if (typeof cell.value === "number") return normalizeColorCode(String(cell.value).padStart(6, "0"));
  return normalizeColorCode(cell.text);
}
