"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import works from "@/content/gallery.json";
import { COMPANY } from "@/lib/config/company";

type Language = "ru" | "sr";
type Text = Record<Language, string>;
type Photo = {
  id: number;
  src: string;
  width: number;
  height: number;
  video?: boolean;
  playback?: string;
  stage: string | null;
  caption: string;
};
type Work = {
  id: string;
  post: number;
  href: string;
  title: Text;
  description: Text;
  live?: boolean;
  cover: number;
  photos: Photo[];
};
type Feed = { entries: Work[]; before: number | null };
const archived = new Set(works.flatMap(work => [work.post, ...work.photos.map(photo => photo.id)]));
async function loadFeed(before?: number, signal?: AbortSignal): Promise<Feed> {
  const response = await fetch("/api/gallery" + (before ? "?before=" + before : ""), {signal});
  if (!response.ok) throw new Error("Feed unavailable");
  return response.json();
}
function GalleryVideo({ photo, work, locale }: { photo: Photo; work: Work; locale: Language }) {
  const [src, setSrc] = useState(photo.playback);
  const [unavailable, setUnavailable] = useState(!photo.playback);
  const [attempt, setAttempt] = useState(0);
  const tried = useRef(false);
  async function renew() {
    if (tried.current) { setUnavailable(true); return; }
    tried.current = true;
    try {
      const response = await fetch(`/api/gallery/video?post=${work.post}&media=${photo.id}`, { cache: "no-store" });
      if (!response.ok) throw new Error();
      setSrc((await response.json()).src);
      setAttempt(1);
    } catch { setUnavailable(true); }
  }
  if (!unavailable) return <video key={attempt} controls playsInline preload="metadata" poster={photo.src || undefined} src={src} onError={renew} />;
  return <a className="video-original" href={work.href.replace(/\/\d+$/, "/" + photo.id) + "?single"} target="_blank" rel="noreferrer">
    {photo.src && <Image unoptimized src={photo.src} alt="" width={450} height={800} />}
    <span>{locale === "ru" ? "Смотреть в Telegram" : "Pogledaj u Telegramu"} ↗</span>
  </a>;
}

export function Gallery() {
  const t = useTranslations("workshop");
  const locale = useLocale() as Language;
  const [feed, setFeed] = useState<Feed>({entries: [], before: null});
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const portfolio: Work[] = [...feed.entries.filter(w => !archived.has(w.post)), ...works].sort((a,b) => b.post - a.post);
  useEffect(() => {
    const controller = new AbortController();
    loadFeed(undefined, controller.signal).then(setFeed).catch(() => {});
    return () => controller.abort();
  }, []);
  async function loadOlder() {
    if (!feed.before || loading) return;
    setLoading(true);
    setFailed(false);
    try {
      const page = await loadFeed(feed.before);
      setFeed(previous => ({
        entries: [...new Map([...previous.entries, ...page.entries].map(item => [item.id, item])).values()],
        before: page.before && page.before < (previous.before ?? Infinity) ? page.before : null
      }));
    } catch { setFailed(true); } finally { setLoading(false); }
  }
  const [open, setOpen] = useState<{ work: string; photo: number } | null>(
    null,
  );
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const section = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  useEffect(() => {
    const grid = section.current;
    if (!grid) return;
    const sync = () => {
      const start = grid.scrollLeft <= 1;
      const end = grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 1;
      setEdges(prev => prev.start === start && prev.end === end ? prev : { start, end });
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(grid);
    for (const card of grid.children) observer.observe(card);
    grid.addEventListener("scroll", sync, { passive: true });
    return () => { observer.disconnect(); grid.removeEventListener("scroll", sync); };
  }, [feed]);
  function stepCard(direction: number) {
    const grid = section.current;
    if (!grid) return;
    const left = grid.getBoundingClientRect().left;
    const max = grid.scrollWidth - grid.clientWidth;
    const stops = Array.from(grid.children, card =>
      Math.min(max, card.getBoundingClientRect().left - left + grid.scrollLeft)
    );
    const ordered = direction > 0 ? stops : stops.reverse();
    const target = ordered.find(stop => (stop - grid.scrollLeft) * direction > 1);
    if (target !== undefined) grid.scrollTo({ left: target });
  }
  const work = open && portfolio.find(w => w.id === open.work);
  const photo = open && work?.photos[open.photo];
  const isOpen = open !== null;
  useEffect(() => {
    if (!isOpen || !dialog.current) return;
    const el = dialog.current;
    el.showModal();
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previous;
      el.close();
    };
  }, [isOpen]);
  const move = (by: number) =>
    setOpen(
      (prev) =>
        prev && {
          ...prev,
          photo:
            (prev.photo + by + work!.photos.length) %
            work!.photos.length,
        },
    );
  return (
    <section className="folio page-width section-pad" id="gallery">
      <div className="section-top">
        <div>
          <p className="section-label">{t("portfolioLabel")}</p>
          <h2 className="display-heading">
            {t("portfolioTitle")} <em>{t("portfolioAccent")}</em>
          </h2>
        </div>
        <a
          className="under-link"
          href={COMPANY.telegram}
          target="_blank"
          rel="noreferrer"
        >
          {t("channel")} <ArrowUpRight size={16} />
        </a>
      </div>
      <div className="work-grid" ref={section}>
        {portfolio.map((item) => {
          const cover = item.photos.find((p) => p.id === item.cover)!;
          return (
            <article className={cover.video ? "work-card work-card-video" : "work-card"} key={item.id}>
              <button
                className="work-open"
                type="button"
                onClick={() => setOpen({ work: item.id, photo: 0 })}
                aria-label={t("viewWork") + " · " + item.title[locale]}
              >
                {cover.src ? <Image
                  unoptimized={item.live}
                  src={cover.src}
                  alt={item.title[locale]}
                  width={cover.width}
                  height={cover.height}
                  sizes="(max-width:720px) 82vw, 32vw"
                /> : <span>{item.title[locale]}</span>}
                <span className="work-count">
                  {item.photos.some(p => p.video) ? (locale === "ru" ? "Видео" : "Video") : item.photos.length + " " + t("photos")}
                </span>
                <span className="expand">
                  <Expand size={17} />
                </span>
              </button>
              <h3>
                {item.live ? <button type="button" onClick={() => setOpen({ work: item.id, photo: 0 })}>{item.title[locale]}</button> : <a href={`/${locale}/works/${item.post}`}>{item.title[locale]}</a>}
              </h3>
              <p>{item.description[locale]}</p>
              <a
                className="work-source"
                href={item.href}
                target="_blank"
                rel="noreferrer"
              >
                {t("original")} <ArrowUpRight size={13} />
              </a>
            </article>
          );
        })}
      </div>
      {feed.before && <button className="under-link" type="button" disabled={loading} onClick={loadOlder}>
        {failed ? (locale === "ru" ? "Повторить загрузку" : "Pokušaj ponovo") : (locale === "ru" ? "Показать ещё" : "Prikaži još")}
      </button>}
      <div className="swipe-nav">
        <button
          type="button"
          aria-label={t("previous")}
          disabled={edges.start}
          onClick={() => stepCard(-1)}
        >
          <ArrowLeft size={17} />
        </button>
        <button
          type="button"
          aria-label={t("next")}
          disabled={edges.end}
          onClick={() => stepCard(1)}
        >
          <ArrowRight size={17} />
        </button>
      </div>
      {open && work && photo && (
        <dialog
          ref={dialog}
          className="lightbox"
          aria-labelledby="gallery-title"
          onCancel={() => setOpen(null)}
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(null);
          }}
          onKeyDown={(e) => {
            if (work.photos.length > 1 && e.target instanceof HTMLElement && e.target.tagName !== "VIDEO" && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
              e.preventDefault();
              move(e.key === "ArrowRight" ? 1 : -1);
            }
          }}
        >
          <div className="light-tools">
            <div>
              <h3 id="gallery-title">{work.title[locale]}</h3>
              <span aria-live="polite">
                {open.photo + 1} / {work.photos.length}
                {photo.stage ? " · " + t(photo.stage) : ""}
              </span>
            </div>
            <button
              type="button"
              autoFocus
              aria-label={t("close")}
              onClick={() => setOpen(null)}
            >
              <X />
            </button>
          </div>
          <div
            className="light-image"
            onTouchStart={(e) => {
              swipe.current = {
                x: e.touches[0].clientX,
                y: e.touches[0].clientY,
              };
            }}
            onTouchEnd={(e) => {
              if (!swipe.current) return;
              const dx = e.changedTouches[0].clientX - swipe.current.x,
                dy = e.changedTouches[0].clientY - swipe.current.y;
              if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy))
                move(dx < 0 ? 1 : -1);
              swipe.current = null;
            }}
          >
            {photo.video ? <GalleryVideo key={photo.id} photo={photo} work={work} locale={locale} />
            : !photo.src ? <a href={work.href} target="_blank" rel="noreferrer">{locale === "ru" ? "Открыть в Telegram" : "Otvori u Telegramu"}</a>
            : <Image
              unoptimized
              key={photo.src}
              src={photo.src}
              alt={work.title[locale] + " · " + (open.photo + 1)}
              width={photo.width}
              height={photo.height}
            />}
          </div>
          <div className="light-bottom">
            {work.photos.length > 1 && <button
              type="button"
              aria-label={t("previous")}
              onClick={() => move(-1)}
            >
              <ArrowLeft />
            </button>}
            <a
              href={
                work.href.split("/").slice(0, -1).join("/") +
                "/" +
                photo.id +
                "?single"
              }
              target="_blank"
              rel="noreferrer"
            >
              {t("original")} <ArrowUpRight size={15} />
            </a>
            {work.photos.length > 1 && <button
              type="button"
              aria-label={t("next")}
              onClick={() => move(1)}
            >
              <ArrowRight />
            </button>}
          </div>
        </dialog>
      )}
    </section>
  );
}
