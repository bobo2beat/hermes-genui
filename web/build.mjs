// Bundles the Desktop half into ../desktop/plugin.js. React and the plugin SDK come from Hermes at runtime;
// everything else is inlined, and the stylesheet is imported as text.
import { build } from "esbuild";
import { readFile } from "node:fs/promises";
import path from "node:path";

// KaTeX's stylesheet points its @font-face rules at `fonts/KaTeX_*.woff2` files beside it. The stylesheet is
// injected as text inside the app, where those relative URLs resolve to nothing, so the woff2 fonts are inlined as
// data URLs here (the woff/ttf fallbacks are dropped to keep the bundle smaller).
const katexFonts = {
  name: "katex-fonts",
  setup(builder) {
    builder.onLoad({ filter: /node_modules[/\\]katex[/\\]dist[/\\]katex\.min\.css$/ }, async (args) => {
      const dir = path.dirname(args.path);
      let css = await readFile(args.path, "utf8");
      const names = [...new Set([...css.matchAll(/fonts\/([^)]+\.woff2)/g)].map((m) => m[1]))];
      const data = new Map(await Promise.all(names.map(async (name) => {
        const bytes = await readFile(path.join(dir, "fonts", name));
        return [name, `data:font/woff2;base64,${bytes.toString("base64")}`];
      })));
      css = css.replace(
        /url\(fonts\/([^)]+\.woff2)\) format\("woff2"\),url\(fonts\/[^)]+\) format\("woff"\),url\(fonts\/[^)]+\) format\("truetype"\)/g,
        (_, name) => `url(${data.get(name)}) format("woff2")`,
      );
      css = css.replace(/url\(fonts\/([^)]+\.woff2)\)/g, (_, name) => `url(${data.get(name)})`);
      return { contents: css, loader: "text" };
    });
  },
};

const result = await build({
  entryPoints: ["src/plugin.tsx"],
  outfile: "../desktop/plugin.js",
  bundle: true,
  format: "esm",
  jsx: "automatic",
  target: "es2022",
  external: ["react", "react/jsx-runtime", "@hermes/plugin-sdk"],
  loader: { ".css": "text" },
  plugins: [katexFonts],
  legalComments: "none",
  metafile: true,
  logLevel: "info",
});

// Hermes gives plugins only react, react/jsx-runtime and its SDK. A second copy of React (or the SDK) pulled in
// from node_modules would clash with the app's own, so the build refuses those; the bundled drawing libraries
// (leaflet, mermaid, katex and their pure-JS dependencies) are allowed.
const PROVIDED = /^node_modules\/(?:react|react-dom|scheduler|@hermes)\//;
const outside = Object.keys(result.metafile.inputs).filter((input) => (
  !input.startsWith("src/") && !(input.startsWith("node_modules/") && !PROVIDED.test(input))
));
if (outside.length) {
  console.error(`Bundled code from outside src/: ${outside.join(", ")}`);
  process.exit(1);
}
