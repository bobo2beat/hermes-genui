// One audio or video player: native controls, a title above and a caption below.
import type { MediaBlock as MediaSpec } from "./read";

export function Media({ kind, url, title, caption, poster }: MediaSpec) {
  return (
    <div className="hb-card hb-media">
      {title && <div className="hb-card-title">{title}</div>}
      {kind === "video" ? (
        <video className="hb-media-player hb-media-video" controls preload="metadata" src={url} poster={poster}
          aria-label={title} />
      ) : (
        <audio className="hb-media-player hb-media-audio" controls preload="metadata" src={url}
          aria-label={title} />
      )}
      {caption && <div className="hb-media-caption">{caption}</div>}
    </div>
  );
}
