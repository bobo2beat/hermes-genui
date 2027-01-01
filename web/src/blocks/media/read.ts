// media: one audio or video player.
import { clean, firstText, https, type Trail } from "../../core/fields";

export type MediaKind = "audio" | "video";
export type MediaBlock = { type: "media"; kind: MediaKind; url: string; title?: string; caption?: string; poster?: string };

/**
 * media: one audio or video player. `url` (also `src`/`file`) must be https; `kind` is audio or video (a missing or
 * unknown kind is guessed from the url: a video extension is video, anything else audio); an optional `poster`
 * (video only, https).
 *   {type: "media", kind: "audio", title: "Voice note", url: "https://x.example/a.mp3", caption: "0:12"}
 *   → the same block.
 * Dropped: no url, or a url that isn't https.
 */
export function readMedia(raw: any, here: Trail): MediaBlock | null {
  const url = https(raw?.url) ?? https(raw?.src) ?? https(raw?.file);
  if (!url) return here.drop("media needs an https url");
  const named = String(raw.kind ?? raw.media ?? "").trim().toLowerCase();
  const kind: MediaKind = named === "video" || named === "audio" ? named : videoLike(url) ? "video" : "audio";
  const poster = kind === "video" ? https(raw.poster) ?? https(raw.thumbnail) : undefined;
  return clean({
    type: "media" as const,
    kind,
    url,
    title: firstText([raw.title, raw.name], 80),
    caption: firstText([raw.caption, raw.description], 120),
    poster,
  });
}

function videoLike(url: string): boolean {
  return /\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i.test(url);
}
