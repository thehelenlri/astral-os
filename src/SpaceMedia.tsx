// ASTRAL_MOTION_V81
import { usePersianText } from "./translate";
import { cachedNASA, preloadNASA } from "./media-cache";
// ASTRAL_MEDIA_V43
import { useEffect, useState } from "react";
import "./space-media.css";
import "./astral-motion.css";

const topics: Record<string, string> = {
  solar: "Jupiter Juno",
  black: "black hole",
  gravity: "orbital mechanics",
  stars: "Hubble deep field",
  scope: "James Webb nebula",
  galaxy: "Andromeda galaxy",
  history: "Apollo 11",
  archive: "solar system planets",
  scale: "planet size comparison"
};

type Media = {
  id: string;
  title: string;
  description: string;
  preview: string;
  type: string;
  credit: string;
};

export default function SpaceMedia({
  id,
  fa = false
}: {
  id: string;
  fa?: boolean;
}) {
  const [items, setItems] = useState<Media[]>([]);
  const [index, setIndex] = useState(0);
  // ASTRAL_MOTION_V8
  const [mode, setMode] = useState("image");
  const [motion, setMotion] = useState(false);
  const [video, setVideo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState(topics[id] || "space");
  const [retry, setRetry] = useState(0);

    const current = items[index];

  const tr = (en: string, persian: string) =>
    fa ? persian : en;

  const title = usePersianText(current?.title || "", fa);

  const description = usePersianText(
    current?.description || "", fa
  );

  const [imageReady, setImageReady] = useState("");

  const planetNames: Record<string, string> = {
    "Mercury": "عطارد",
    "Venus": "زهره",
    "Earth": "زمین",
    "Mars": "مریخ",
    "Jupiter Juno": "مشتری / مأموریت جونو",
    "Saturn Cassini": "زحل / مأموریت کاسینی",
    "Uranus": "اورانوس",
    "Neptune": "نپتون",
    "Sun": "خورشید"
  };

  useEffect(() => {
    if (!current || items.length < 2) return;
    if (mode !== "image") return;
    if (imageReady !== current.preview) return;

    const timer = setTimeout(() => {
      preloadNASA(
        items[(index + 1) % items.length]?.preview
      );
    }, 1200);

    return () => clearTimeout(timer);
  }, [items, index, current, imageReady, mode]);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setItems([]);
    setIndex(0);
    setError("");
    setVideo("");

    const url =
      "https://images-api.nasa.gov/search?q=" +
      encodeURIComponent(query) +
      "&media_type=" + mode +
      "&page_size=24";

    cachedNASA(url, controller.signal)
      .then(data => {
        const results: Media[] = data.collection.items
          .map((item: any) => ({
            id: item.data[0].nasa_id,
            title: item.data[0].title,
            description: item.data[0].description || "",
            preview: item.links?.[0]?.href || "",
            type: item.data[0].media_type,
            credit: item.data[0].photographer ||
              item.data[0].center || "NASA"
          }))
          .filter((item: Media) => item.preview);

        setItems(results);

        if (!results.length) {
          setError("NO ARCHIVE RECORDS FOUND");
        }
      })
      .catch(e => {
        if (e.name !== "AbortError") {
          setError("NASA CONNECTION FAILED");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [query, mode, retry]);

  useEffect(() => {
    setVideo("");

    if (!current || current.type !== "video") return;

    const controller = new AbortController();

    fetch(
      "https://images-api.nasa.gov/asset/" +
      encodeURIComponent(current.id),
      { signal: controller.signal }
    )
      .then(r => {
        if (!r.ok) throw new Error("Asset unavailable");
        return r.json();
      })
      .then(data => {
        const files: string[] =
          data.collection.items.map((x: any) => x.href);

        const mp4 =
          files.find(x => /~medium\.mp4$/i.test(x)) ||
          files.find(x => /~small\.mp4$/i.test(x)) ||
          files.find(x => /\.mp4$/i.test(x));

        if (mp4) setVideo(mp4.replace(/^http:/, "https:"));
      })
      .catch(() => {});

    return () => controller.abort();
  }, [current]);

  return (
    <div className="space-media" lang={fa ? "fa" : "en"}>
      <div className="media-toolbar">
        <span className="live-dot" />
        <span>{tr("NASA / ARCHIVE","آرشیو ناسا")}</span>

        <div className="media-tabs">
          <button
            className={motion && mode === "image" ? "active" : ""}
            onClick={() => {
              setMode("image");
              setMotion(true);
            }}
          >
            {tr("MOTION", "نمای متحرک")}
          </button>

          <button
            className={mode === "image" && !motion ? "active" : ""}
            onClick={() => { setMotion(false); setMode("image"); }}
          >
            {fa ? "تصاویر" : "PHOTO"}
          </button>

          <button
            className={mode === "video" ? "active" : ""}
            onClick={() => { setMotion(false); setMode("video"); }}
          >
            {fa ? "فیلم" : "VIDEO"}
          </button>
        </div>
      </div>

      {id === "solar" && (
        <select
          value={query}
          onChange={e => setQuery(e.target.value)}
        >
          {[
            "Mercury",
            "Venus",
            "Earth",
            "Mars",
            "Jupiter Juno",
            "Saturn Cassini",
            "Uranus",
            "Neptune",
            "Sun"
          ].map(p => (
            <option key={p} value={p}>{fa ? planetNames[p] || p : p}</option>
          ))}
        </select>
      )}

      <div
        className={"media-viewport" + (motion && mode === "image" ? " astral-motion" : "")}
        data-motion-topic={id}
      >
        {loading ? (
          <div className="media-message">
            <div className="media-loader" />
            {tr("RECEIVING DATA FROM NASA...","در حال دریافت اطلاعات ناسا...")}
          </div>
        ) : error ? (
          <div className="media-message">
            {fa ? (error === "NO ARCHIVE RECORDS FOUND" ? "تصویری پیدا نشد" : "ارتباط با ناسا برقرار نشد") : error}
            <button onClick={() => setRetry(x => x + 1)}>
              {tr("RETRY CONNECTION","تلاش مجدد")}
            </button>
          </div>
        ) : current ? (
          <>
            {mode === "video" && video ? (
              <video
                key={video}
                src={video}
                poster={current.preview}
                autoPlay
                muted
                loop
                controls
                playsInline
              />
            ) : (
              <img
                key={current.preview + String(motion)}
                src={current.preview}
                className={
                  motion
                    ? "astral-motion-image motion-" +
                      (Array.from(current.id).reduce(
                        (sum, c) => sum + c.charCodeAt(0), 0
                      ) % 4)
                    : ""
                }
                decoding="async"
                fetchPriority="auto"
                loading="eager"
                onLoad={() => setImageReady(current.preview)}
                onError={() => setImageReady("error:" + current.preview)}
                alt={current.title}
              />
            )}

                        {mode === "image" && imageReady !== current.preview && imageReady !== "error:" + current.preview && (
              <div className="media-image-loading">
                <div className="media-loader"/>
                {tr("LOADING IMAGE...", "در حال دریافت تصویر...")}
              </div>
            )}

                        {motion && mode === "image" &&
              imageReady === current.preview && (
                <>
                  <div className="astral-motion-glow" />
                  <div className="astral-motion-stars" />
                  <div className="astral-motion-label">
                    {tr(
                      "MOTION / SIMULATED",
                      "نمای متحرک / شبیه سازی"
                    )}
                  </div>
                </>
            )}

<div className="media-scanlines" />
            <span className="corner tl" />
            <span className="corner tr" />
            <span className="corner bl" />
            <span className="corner br" />

            <div className="media-overlay">
              <span>{tr("REC / NASA","دریافت تصویر / ناسا")}</span>
              <span>
                {String(index + 1).padStart(2, "0")}
                {" / "}
                {items.length}
              </span>
            </div>
          </>
        ) : null}
      </div>

      {current && !loading && (
        <>
          <div className="media-info">
            <small>{tr("OBJECT ID:","شناسه تصویر:")} {current.id}</small>
            <h3>{title}</h3>
            <p className="media-description">{description}</p>
            <small>{tr("SOURCE /","منبع /")} {current.credit}</small>
          </div>

          <div className="media-controls">
            <button
              onClick={() =>
                setIndex(i => (i - 1 + items.length) % items.length)
              }
            >
              {tr("◀ PREV","◀ قبلی")}
            </button>

            <span>{index + 1} / {items.length}</span>

            <button
              onClick={() =>
                setIndex(i => (i + 1) % items.length)
              }
            >
              {tr("NEXT ▶","بعدی ▶")}
            </button>

            <a
              href={
                "https://images.nasa.gov/details/" +
                encodeURIComponent(current.id)
              }
              target="_blank"
              rel="noreferrer"
            >
              {tr("SOURCE ↗","منبع اصلی ↗")}
            </a>
          </div>
        </>
      )}
    </div>
  );
}
