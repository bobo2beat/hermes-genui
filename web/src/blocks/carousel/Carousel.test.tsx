import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { drawWithActions as draw } from "../../core/testing";

afterEach(cleanup);

describe("Carousel", () => {
  it("draws one slide per item, with dots that pick a card", () => {
    const { container } = draw([{ type: "carousel", title: "Gift ideas", items: [
      { title: "Wooden toy set", image: "https://x.example/1.jpg", caption: "Classic toddler gift", note: "120 лв" },
      { title: "Books", caption: "Board books" }] }]);
    expect(container.querySelectorAll(".hb-carousel-slide").length).toBe(2);
    expect(container.querySelector("img.hb-carousel-image")?.getAttribute("src")).toBe("https://x.example/1.jpg");
    expect(container.textContent).toContain("Wooden toy set");
    expect(container.textContent).toContain("120 лв");
    const dots = screen.getAllByRole("tab");
    expect(dots.length).toBe(2);
    expect(dots[0].getAttribute("aria-selected")).toBe("true");
    fireEvent.click(dots[1]);
    expect(dots[1].getAttribute("aria-selected")).toBe("true");
  });
});
