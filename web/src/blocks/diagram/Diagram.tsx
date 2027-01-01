// Mermaid source drawn as an SVG: mermaid is imported only when a diagram is on screen, its theme follows the host
// (neutral in light, dark in dark), and a diagram that won't parse falls back to its source in a <pre>.
import { useEffect, useId, useState } from "react";
import { useTheme } from "../../lib/canvas";
import type { DiagramBlock as DiagramSpec } from "./read";

/** Whether the app is in dark mode right now (Hermes puts .dark on the page). */
function isDark(): boolean {
  return typeof document !== "undefined" && document.documentElement.classList.contains("dark");
}

export function Diagram({ code, title, caption }: DiagramSpec) {
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const host = useTheme();
  const dark = isDark();
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");

  useEffect(() => {
    let cancelled = false;
    setSvg(null);
    setFailed(false);
    (async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: dark ? "dark" : "neutral" });
        const out = await mermaid.render(`hb-diagram-${id}`, code);
        if (!cancelled) setSvg(out.svg);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => { cancelled = true; };
  }, [code, dark, id, host]);

  return (
    <figure className="hb-card hb-diagram">
      {title && <div className="hb-card-title">{title}</div>}
      {svg && !failed ? (
        <div className="hb-diagram-svg" role="img" aria-label={title ?? "Diagram"}
          dangerouslySetInnerHTML={{ __html: svg }} />
      ) : failed ? (
        <pre className="hb-diagram-fallback"><code>{code}</code></pre>
      ) : (
        <pre className="hb-diagram-fallback hb-diagram-loading"><code>{code}</code></pre>
      )}
      {caption && <figcaption className="hb-diagram-caption">{caption}</figcaption>}
    </figure>
  );
}
