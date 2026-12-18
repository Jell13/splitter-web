// Zelle accepts a US phone number or an email.

/** Clean up what was typed: emails lowercased, phones digits only. */
export function normalizeZelle(raw: string): string {
  const v = raw.trim();
  if (v.includes("@")) return v.toLowerCase();
  return v.replace(/\D/g, "");
}

/** True for something Zelle could use. Expects a normalized value. */
export function isValidZelle(value: string): boolean {
  if (value.includes("@")) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  return value.length === 10 || (value.length === 11 && value[0] === "1");
}

/** Pretty version for showing and sharing: 9495550123 → 949-555-0123 */
export function formatZelle(value: string): string {
  if (value.includes("@")) return value;
  const d = value.length === 11 ? value.slice(1) : value;
  if (d.length !== 10) return value;
  return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
}
