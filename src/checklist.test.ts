import { describe, expect, it } from "vitest";
import { addItem, filterItems, parseSaved, progress, removeItem, starterItems, toggleItem, type Item } from "./checklist";

const items: Item[] = [
  { id: "1", name: "Passport", category: "Documents", packed: true },
  { id: "2", name: "Socks", category: "Clothes", packed: false },
];

describe("travel checklist", () => {
  it("adds a trimmed item", () => {
    expect(addItem(items, "  Sunscreen ", "Health", "3").at(-1)).toEqual({
      id: "3", name: "Sunscreen", category: "Health", packed: false,
    });
  });

  it("ignores blank and duplicate items", () => {
    expect(addItem(items, "   ", "Other", "3")).toEqual(items);
    expect(addItem(items, "PASSPORT", "Other", "3")).toEqual(items);
  });

  it("toggles only the chosen item", () => {
    expect(toggleItem(items, "2").map((i) => i.packed)).toEqual([true, true]);
  });

  it("removes an item", () => {
    expect(removeItem(items, "1").map((i) => i.id)).toEqual(["2"]);
  });

  it("filters by category", () => {
    expect(filterItems(items, "Clothes").map((i) => i.id)).toEqual(["2"]);
    expect(filterItems(items, "All")).toHaveLength(2);
  });

  it("calculates progress, including for an empty list", () => {
    expect(progress(items)).toEqual({ packed: 1, total: 2, percent: 50 });
    expect(progress([])).toEqual({ packed: 0, total: 0, percent: 0 });
  });

  it("restores a saved list and recovers from damaged data", () => {
    expect(parseSaved(JSON.stringify(items))).toEqual(items);
    expect(parseSaved("[]")).toEqual([]);
    for (const bad of [null, "not json", "{}", '[{"id":1}]']) expect(parseSaved(bad)).toEqual(starterItems());
  });
});
