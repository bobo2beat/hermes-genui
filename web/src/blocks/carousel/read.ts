// carousel: swipeable cards of images and captions.
import { clean, firstList, firstText, firstTextOrNumber, https, keepFirst, str, type Trail } from "../../core/fields";

export type CarouselItem = { title?: string; image?: string; caption?: string; note?: string };
export type CarouselBlock = { type: "carousel"; title?: string; items: CarouselItem[] };

const MAX_ITEMS = 8;

/**
 * carousel: up to 8 swipeable cards (items, also `slides`/`cards`). Each needs a title (also `name`/`label`) or an
 * https `image` (also `image_url`), and may carry a caption and a note.
 *   {type: "carousel", title: "Gift ideas", items: [
 *     {title: "Wooden toy set", image: "https://x.example/1.jpg", caption: "Classic", note: "120 лв"},
 *     {caption: "no title, no image"}]}
 *   → the same with one item.
 * Dropped: an item with neither a title nor an https image; the block when no item is left.
 */
export function readCarousel(raw: any, here: Trail): CarouselBlock | null {
  const list = firstList([raw.items, raw.slides, raw.cards]);
  if (!list) return here.drop("carousel needs items");
  const items: CarouselItem[] = [];
  list.forEach((item: any, i: number) => {
    const card = readItem(item, here.at("items").at(i));
    if (card) items.push(card);
  });
  if (!items.length) return here.drop("carousel has no item with a title or an https image");
  return clean({
    type: "carousel" as const,
    title: str(raw.title, 80),
    items: keepFirst(items, MAX_ITEMS, here, "items"),
  });
}

function readItem(item: any, here: Trail): CarouselItem | null {
  if (!item || typeof item !== "object") return here.drop("item is not an object");
  const title = firstText([item.title, item.name, item.label], 80);
  const image = https(item.image) ?? https(item.image_url) ?? https(item.img);
  if (!title && !image) return here.drop("item needs a title or an https image");
  const caption = firstText([item.caption, item.text, item.description], 160);
  return clean({
    title,
    image,
    caption,
    note: firstTextOrNumber([item.note, item.price, item.value], 60),
  });
}
