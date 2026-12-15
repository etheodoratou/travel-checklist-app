import "./style.css";
import {
  addItem, CATEGORIES, filterItems, parseSaved, progress, removeItem, starterItems, toggleItem,
  type Category, type Filter, type Item,
} from "./checklist";

const KEY = "travel-checklist";
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

let items: Item[] = load();
let filter: Filter = "All";

function load(): Item[] {
  try {
    return parseSaved(localStorage.getItem(KEY));
  } catch {
    return starterItems();
  }
}

function update(next: Item[]): void {
  items = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    // Storage can be blocked; the list still works until the page closes.
  }
  render();
}

function render(): void {
  const { packed, total, percent } = progress(items);
  $("summary").textContent =
    total > 0 && packed === total ? "All packed. Have a good trip!" : `${packed} of ${total} packed`;
  $<HTMLProgressElement>("progress").value = percent;

  $("filters").replaceChildren(
    ...(["All", ...CATEGORIES] as Filter[]).map((name) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = name;
      button.setAttribute("aria-pressed", String(name === filter));
      button.addEventListener("click", () => {
        filter = name;
        render();
        [...$("filters").querySelectorAll("button")].find((b) => b.textContent === name)?.focus();
      });
      return button;
    }),
  );

  const visible = filterItems(items, filter);
  $("items").replaceChildren(...visible.map(row));
  $("empty").hidden = visible.length > 0;
}

function row(item: Item): HTMLLIElement {
  const li = document.createElement("li");
  const label = document.createElement("label");
  const box = document.createElement("input");
  box.type = "checkbox";
  box.id = `check-${item.id}`;
  box.checked = item.packed;
  box.addEventListener("change", () => {
    update(toggleItem(items, item.id));
    document.getElementById(box.id)?.focus();
  });
  const name = document.createElement("span");
  name.textContent = item.name;
  label.append(box, name);

  const category = document.createElement("small");
  category.textContent = item.category;

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "quiet";
  remove.textContent = "Remove";
  remove.setAttribute("aria-label", `Remove ${item.name}`);
  remove.addEventListener("click", () => update(removeItem(items, item.id)));

  li.append(label, category, remove);
  return li;
}

const select = $<HTMLSelectElement>("item-category");
select.append(...CATEGORIES.map((c) => new Option(c, c)));

$("add-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $<HTMLInputElement>("item-name");
  const category = select.value as Category;
  if (filter !== "All") filter = category;
  update(addItem(items, input.value, category, crypto.randomUUID()));
  input.value = "";
  input.focus();
});

$("reset").addEventListener("click", () => {
  if (confirm("Replace this list with the starter list?")) {
    filter = "All";
    update(starterItems());
  }
});

render();
