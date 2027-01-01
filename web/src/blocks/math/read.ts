// math: one LaTeX formula, drawn as a block (display) or inline.
import { clean, firstText, str, type Trail } from "../../core/fields";

export type MathBlock = { type: "math"; latex: string; display: boolean; caption?: string };

const MAX_LATEX = 600;

/**
 * math: a LaTeX formula (latex, also `formula`/`tex`), up to 600 characters, required. `display` is a block formula
 * (true, the default) or inline (false only); a caption may sit under it.
 *   {type: "math", latex: "E = mc^2", display: true, caption: "Mass-energy"}
 *   → the same block.
 * Dropped: no latex source.
 */
export function readMath(raw: any, here: Trail): MathBlock | null {
  const source = firstText([raw?.latex, raw?.formula, raw?.tex], Infinity);
  if (!source) return here.drop("math needs a latex formula");
  return clean({
    type: "math" as const,
    latex: source.slice(0, MAX_LATEX),
    display: raw.display !== false,
    caption: str(raw.caption, 120),
  });
}
