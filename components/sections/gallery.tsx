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
  stage: string | null;
  caption: string;
};
type Work = {
  id: string;
  href: string;
  title: Text;
  description: Text;
  cover: number;
  photos: Photo[];
};
const portfolio: Work[] = works;
export function Gallery() {
  const t = useTranslations("workshop");
  const locale = useLocale() as Language;
  const [open, setOpen] = useState<{ work: number; photo: number } | null>(
    null,
  );
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const section = useRef<HTMLDivElement>(null);
  const work = open && portfolio[open.work];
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
            (prev.photo + by + portfolio[prev.work].photos.length) %
            portfolio[prev.work].photos.length,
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
        {portfolio.map((item, i) => {
          const cover = item.photos.find((p) => p.id === item.cover)!;
          return (
            <article className="work-card" key={item.id}>
              <button
                className="work-open"
                type="button"
                onClick={() => setOpen({ work: i, photo: 0 })}
                aria-label={t("viewWork") + " · " + item.title[locale]}
              >
                <Image
                  src={cover.src}
                  alt={item.title[locale]}
                  width={cover.width}
                  height={cover.height}
                  sizes="(max-width:720px) 82vw, 32vw"
                />
                <span className="work-count">
                  {item.photos.length} {t("photos")}
                </span>
                <span className="expand">
                  <Expand size={17} />
                </span>
              </button>
              <h3>
                <button
                  type="button"
                  onClick={() => setOpen({ work: i, photo: 0 })}
                >
                  {item.title[locale]}
                </button>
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
      <div className="swipe-nav">
        <button
          type="button"
          aria-label={t("previous")}
          onClick={() =>
            section.current?.scrollBy({
              left:
                -(section.current.firstElementChild?.clientWidth ?? 250) - 14,
            })
          }
        >
          <ArrowLeft size={17} />
        </button>
        <button
          type="button"
          aria-label={t("next")}
          onClick={() =>
            section.current?.scrollBy({
              left:
                (section.current.firstElementChild?.clientWidth ?? 250) + 14,
            })
          }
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
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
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
            <Image
              unoptimized
              key={photo.src}
              src={photo.src}
              alt={work.title[locale] + " · " + (open.photo + 1)}
              width={photo.width}
              height={photo.height}
            />
          </div>
          <div className="light-bottom">
            <button
              type="button"
              aria-label={t("previous")}
              onClick={() => move(-1)}
            >
              <ArrowLeft />
            </button>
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
            <button
              type="button"
              aria-label={t("next")}
              onClick={() => move(1)}
            >
              <ArrowRight />
            </button>
          </div>
        </dialog>
      )}
    </section>
  );
}
