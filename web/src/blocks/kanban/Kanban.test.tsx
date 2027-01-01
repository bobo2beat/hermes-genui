import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { drawWithActions as draw } from "../../core/testing";

afterEach(cleanup);

describe("Kanban", () => {
  it("draws columns with counts, cards, notes and badges in their tones", () => {
    const { container } = draw([{ type: "kanban", title: "A1 tasks", columns: [
      { title: "To do", tone: "info", items: [{ title: "Call supplier", note: "before 12:00", badge: "today", tone: "warn" }] },
      { title: "Doing", items: [] }] }]);
    expect(container.querySelectorAll(".hb-kanban-col").length).toBe(2);
    expect(container.querySelectorAll(".hb-kanban-card").length).toBe(1);
    expect(container.querySelector(".hb-kanban-col")!.className).toContain("hb-kanban-tone-info");
    expect(container.querySelector(".hb-kanban-card")!.className).toContain("hb-kanban-tone-warn");
    expect(container.querySelectorAll(".hb-kanban-count").item(0).textContent).toBe("1");
    expect(container.textContent).toContain("Call supplier");
    expect(container.textContent).toContain("today");
  });
});
