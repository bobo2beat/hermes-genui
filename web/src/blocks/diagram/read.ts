// diagram: Mermaid source drawn as an SVG (or its source when it won't render).
import { clean, firstText, str, type Trail } from "../../core/fields";

export type DiagramBlock = { type: "diagram"; code: string; title?: string; caption?: string };

const MAX_CODE = 4000;

/**
 * diagram: Mermaid source (code, also `source`/`mermaid`), 1-4000 characters, required.
 *   {type: "diagram", title: "Leave-by", code: "flowchart LR\n  A[Home] --> B[Go]"}
 *   → the same block.
 * A code block longer than 4000 characters is cut to 4000 (noted); empty code drops the block.
 */
export function readDiagram(raw: any, here: Trail): DiagramBlock | null {
  const source = firstText([raw?.code, raw?.source, raw?.mermaid], Infinity);
  if (!source) return here.drop("diagram needs mermaid code");
  const code = source.length > MAX_CODE ? keepFirstChars(source, MAX_CODE, here) : source;
  return clean({ type: "diagram" as const, code, title: str(raw.title, 80), caption: str(raw.caption, 120) });
}

function keepFirstChars(text: string, max: number, here: Trail): string {
  here.drop(`diagram code is longer than ${max} characters; kept the first ${max}`);
  return text.slice(0, max);
}
