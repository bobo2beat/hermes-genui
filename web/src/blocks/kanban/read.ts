// kanban: columns of mini cards.
import { clean, firstList, firstText, keepFirst, str, type Trail } from "../../core/fields";

export type KanbanTone = "info" | "good" | "warn" | "bad" | "neutral";
export type KanbanItem = { title: string; note?: string; badge?: string; tone?: KanbanTone };
export type KanbanColumn = { title: string; tone?: KanbanTone; items: KanbanItem[] };
export type KanbanBlock = { type: "kanban"; title?: string; columns: KanbanColumn[] };

const MAX_COLUMNS = 5, MAX_ITEMS = 12;
const TONES = ["info", "good", "warn", "bad", "neutral"] as const;

/**
 * kanban: columns of cards (columns, also `lanes`), up to 5, each with a title (also `name`/`label`), an optional
 * tone and up to 12 items (also `cards`). An item needs a title, and may carry a note, a badge and a tone.
 *   {type: "kanban", title: "A1 tasks", columns: [
 *     {title: "To do", items: [{title: "Call supplier", note: "before 12:00", badge: "today", tone: "warn"}, {note: "no title"}]},
 *     {title: "Doing", items: []}]}
 *   → the same, without the item that had no title.
 * Dropped: a column without a title, an item without a title; the block when no column is left.
 */
export function readKanban(raw: any, here: Trail): KanbanBlock | null {
  const list = firstList([raw.columns, raw.lanes]);
  if (!list) return here.drop("kanban needs columns");
  const columns: KanbanColumn[] = [];
  list.forEach((col: any, ci: number) => {
    const at = here.at("columns").at(ci);
    if (!col || typeof col !== "object") {
      at.drop("column is not an object");
      return;
    }
    const title = firstText([col.title, col.name, col.label], 40);
    if (!title) {
      at.drop("column has no title");
      return;
    }
    const rawItems = firstList([col.items, col.cards]) ?? [];
    const items: KanbanItem[] = [];
    rawItems.forEach((item: any, ii: number) => {
      const card = readItem(item, at.at("items").at(ii));
      if (card) items.push(card);
    });
    columns.push(clean({
      title,
      tone: toneOf(col.tone),
      items: keepFirst(items, MAX_ITEMS, at, "items"),
    }));
  });
  if (!columns.length) return here.drop("kanban has no column with a title");
  return clean({
    type: "kanban" as const,
    title: str(raw.title, 80),
    columns: keepFirst(columns, MAX_COLUMNS, here, "columns"),
  });
}

function readItem(item: any, here: Trail): KanbanItem | null {
  if (!item || typeof item !== "object") return here.drop("card is not an object");
  const title = firstText([item.title, item.label, item.name, item.text], 80);
  if (!title) return here.drop("card has no title");
  return clean({
    title,
    note: firstText([item.note, item.description], 120),
    badge: firstText([item.badge, item.tag], 20),
    tone: toneOf(item.tone),
  });
}

/** One of the five tones, or undefined for anything else. "warn" → "warn"; "Warning" → undefined */
function toneOf(value: unknown): KanbanTone | undefined {
  const word = typeof value === "string" ? value.trim().toLowerCase() : "";
  return (TONES as readonly string[]).includes(word) ? (word as KanbanTone) : undefined;
}
