export const CATEGORIES = ["Documents", "Clothes", "Health", "Tech", "Other"] as const;
export type Category = (typeof CATEGORIES)[number];
export type Filter = Category | "All";

export interface Item {
  id: string;
  name: string;
  category: Category;
  packed: boolean;
}

const STARTERS: [string, Category][] = [
  ["Passport", "Documents"],
  ["Tickets", "Documents"],
  ["Travel insurance", "Documents"],
  ["Comfortable shoes", "Clothes"],
  ["Rain jacket", "Clothes"],
  ["Medication", "Health"],
  ["Toothbrush", "Health"],
  ["Phone charger", "Tech"],
];

export function starterItems(): Item[] {
  return STARTERS.map(([name, category], i) => ({ id: `starter-${i}`, name, category, packed: false }));
}

export function addItem(items: Item[], name: string, category: Category, id: string): Item[] {
  const trimmed = name.trim();
  if (!trimmed) return items;
  const exists = items.some((i) => i.name.toLowerCase() === trimmed.toLowerCase());
  return exists ? items : [...items, { id, name: trimmed, category, packed: false }];
}

export function toggleItem(items: Item[], id: string): Item[] {
  return items.map((i) => (i.id === id ? { ...i, packed: !i.packed } : i));
}

export function removeItem(items: Item[], id: string): Item[] {
  return items.filter((i) => i.id !== id);
}

export function filterItems(items: Item[], filter: Filter): Item[] {
  return filter === "All" ? items : items.filter((i) => i.category === filter);
}

export function progress(items: Item[]): { packed: number; total: number; percent: number } {
  const packed = items.filter((i) => i.packed).length;
  const total = items.length;
  return { packed, total, percent: total === 0 ? 0 : Math.round((packed / total) * 100) };
}

/** Reads a saved list. Anything missing or damaged falls back to the starter list. */
export function parseSaved(json: string | null): Item[] {
  if (json === null) return starterItems();
  try {
    const data: unknown = JSON.parse(json);
    return Array.isArray(data) && data.every(isItem) ? data : starterItems();
  } catch {
    return starterItems();
  }
}

function isItem(value: unknown): value is Item {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.name === "string" &&
    typeof v.packed === "boolean" &&
    CATEGORIES.includes(v.category as Category)
  );
}
