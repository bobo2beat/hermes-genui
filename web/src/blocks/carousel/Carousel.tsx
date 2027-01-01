// A horizontal pager of cards: one card centred with its neighbours peeking, dots beneath to jump between them.
// The track is a native scroll-snap strip, so touch and trackpad swipes work; the dots follow the nearest card.
import { useRef, useState } from "react";
import type { CarouselBlock as CarouselSpec, CarouselItem } from "./read";

export function Carousel({ title, items }: CarouselSpec) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  function goTo(i: number) {
    const el = track.current;
    const slide = el?.children[i] as HTMLElement | undefined;
    setActive(i);
    slide?.scrollIntoView?.({ behavior: "smooth", block: "nearest", inline: "start" });
  }

  function onScroll() {
    const el = track.current;
    if (!el) return;
    const first = el.children[0] as HTMLElement | undefined;
    const width = first?.offsetWidth || 1;
    const gap = 10;
    const i = Math.max(0, Math.min(items.length - 1, Math.round(el.scrollLeft / (width + gap))));
    if (i !== active) setActive(i);
  }

  return (
    <div className="hb-card hb-carousel">
      {title && <div className="hb-card-title">{title}</div>}
      <div ref={track} className="hb-carousel-track" onScroll={onScroll} role="region" aria-roledescription="carousel"
        aria-label={title ?? "Carousel"}>
        {items.map((item, i) => <Slide key={i} item={item} />)}
      </div>
      {items.length > 1 && (
        <div className="hb-carousel-dots" role="tablist" aria-label="Choose a card">
          {items.map((_, i) => (
            <button key={i} type="button" role="tab" aria-selected={i === active} aria-label={`Card ${i + 1} of ${items.length}`}
              className={i === active ? "hb-carousel-dot hb-carousel-dot-on" : "hb-carousel-dot"} onClick={() => goTo(i)} />
          ))}
        </div>
      )}
    </div>
  );
}

function Slide({ item }: { item: CarouselItem }) {
  const [failed, setFailed] = useState(false);
  return (
    <article className="hb-carousel-slide">
      {item.image && !failed && (
        <img className="hb-carousel-image" src={item.image} alt={item.title ?? ""} loading="lazy" referrerPolicy="no-referrer"
          onError={() => setFailed(true)} />
      )}
      {(item.title || item.caption || item.note) && (
        <div className="hb-carousel-text">
          {item.title && <div className="hb-carousel-title">{item.title}</div>}
          {item.caption && <div className="hb-carousel-caption">{item.caption}</div>}
          {item.note && <div className="hb-carousel-note">{item.note}</div>}
        </div>
      )}
    </article>
  );
}
