/**
 * Postgres jsonb refuses the NUL character and lone surrogate halves, and one such character in a saved
 * page would fail the whole save. Strings (and object keys) are cleaned on the way in, at any depth.
 */
const NUL = /\u0000/g;
const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;

export function cleanString(value: string): string {
  return value.replace(NUL, "").replace(LONE_SURROGATE, "\uFFFD");
}

export function stripUnstorable<T>(value: T): T {
  if (typeof value === "string") return cleanString(value) as T;
  if (Array.isArray(value)) return value.map((entry) => stripUnstorable(entry)) as T;
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      out[cleanString(key)] = stripUnstorable(entry);
    }
    return out as T;
  }
  return value;
}
