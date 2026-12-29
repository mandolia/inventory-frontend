/** "18 Dec 2026, 4:05 pm" */
export function formatDate(value: string) {
  return new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}
