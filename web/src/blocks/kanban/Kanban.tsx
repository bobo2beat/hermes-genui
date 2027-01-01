// Columns of mini cards: each column a card with its title and count, its cards stacked inside; the row scrolls
// sideways when the columns don't fit.
import type { KanbanBlock as KanbanSpec, KanbanTone } from "./read";

function toneClass(tone: KanbanTone | undefined): string {
  return tone ? ` hb-kanban-tone-${tone}` : "";
}

export function Kanban({ title, columns }: KanbanSpec) {
  return (
    <div className="hb-card hb-kanban">
      {title && <div className="hb-card-title">{title}</div>}
      <div className="hb-kanban-cols">
        {columns.map((col, ci) => (
          <section key={ci} className={`hb-kanban-col${toneClass(col.tone)}`} aria-label={`${col.title} (${col.items.length})`}>
            <header className="hb-kanban-col-head">
              <span className="hb-kanban-col-title">{col.title}</span>
              <span className="hb-kanban-count">{col.items.length}</span>
            </header>
            <div className="hb-kanban-stack">
              {col.items.map((item, ii) => (
                <article key={ii} className={`hb-kanban-card${toneClass(item.tone)}`}>
                  <div className="hb-kanban-card-title">{item.title}</div>
                  {item.note && <div className="hb-kanban-note">{item.note}</div>}
                  {item.badge && <span className={`hb-chip hb-kanban-badge${toneClass(item.tone)}`}>{item.badge}</span>}
                </article>
              ))}
              {!col.items.length && <div className="hb-kanban-empty">No cards</div>}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
