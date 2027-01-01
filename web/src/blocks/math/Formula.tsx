// One LaTeX formula, drawn with KaTeX (output "html"); a formula KaTeX can't parse shows its source instead.
import katex from "katex";
import type { MathBlock as MathSpec } from "./read";

export function Formula({ latex, display, caption }: MathSpec) {
  let html: string | null = null;
  try {
    html = katex.renderToString(latex, {
      displayMode: display,
      output: "html",
      throwOnError: true,
      strict: "ignore",
    });
  } catch {
    html = null;
  }
  return (
    <div className={display ? "hb-card hb-math hb-math-display" : "hb-card hb-math hb-math-inline"}>
      {html === null ? (
        <pre className="hb-math-fallback"><code>{latex}</code></pre>
      ) : (
        <div className="hb-math-body" dangerouslySetInnerHTML={{ __html: html }} />
      )}
      {caption && <div className="hb-math-caption">{caption}</div>}
    </div>
  );
}
