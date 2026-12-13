"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { ArrowUpRight, Clock3, MapPin, X, Plus } from "lucide-react";
import { COMPANY } from "@/lib/config/company";
import { preparePhoto } from "@/lib/estimate-photo";
type Attachment = { file: File; url: string };
export function Contact() {
  const sr = useLocale() === "sr",
    l = (ru: string, rs: string) => (sr ? rs : ru);
  const [photos, setPhotos] = useState<Attachment[]>([]),
    [busy, setBusy] = useState(false),
    [status, setStatus] = useState(""),
    [photoError, setPhotoError] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const [loadMap, setLoadMap] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !("IntersectionObserver" in window)) { setLoadMap(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setLoadMap(true); observer.disconnect(); }
    }, { rootMargin: "1800px 0px" });
    observer.observe(map);
    return () => observer.disconnect();
  }, []);
  const formRef = useRef<HTMLFormElement>(null);
  const attachments = useRef<Attachment[]>([]),
    lock = useRef(false),
    ticket = useRef("");
  const update = (items: Attachment[]) => {
    attachments.current = items;
    setPhotos(items);
  };
  useEffect(
    () => () => {
      attachments.current.forEach((p) => URL.revokeObjectURL(p.url));
    },
    [],
  );
  const edit = () => {
    ticket.current = "";
    setStatus("");
  };
  const pick = async (files: File[]) => {
    if (lock.current || !files.length) return;
    edit();
    setPhotoError(false);
    if (files.length + photos.length > 5) {
      setPhotoError(true);
      return;
    }
    lock.current = true;
    setBusy(true);
    try {
      for (const source of files) {
        const file = await preparePhoto(source);
        update([
          ...attachments.current,
          { file, url: URL.createObjectURL(file) },
        ]);
      }
    } catch {
      setPhotoError(true);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const draft = () => {
    const data = new FormData(formRef.current!);
    const fields = [
      ["name", l("Имя", "Ime")], ["contact", l("Контакт", "Kontakt")],
      ["car", l("Автомобиль", "Vozilo")], ["description", l("Повреждение", "Oštećenje")],
    ];
    return [l("Заявка на оценку ремонта", "Upit za procenu popravke"),
      ...fields.filter(([key]) => data.get(key)).map(([key, label]) => label + ": " + data.get(key))
    ].join("\n");
  };
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (lock.current) return;
    const form = e.currentTarget,
      data = new FormData(form);
    data.set("locale", sr ? "sr" : "ru");
    photos.forEach((p) => data.append("photos", p.file));
    lock.current = true;
    setBusy(true);
    setStatus("");
    try {
      ticket.current ||= crypto.randomUUID();
      const res = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Idempotency-Key": ticket.current },
        body: data,
      });
      const result = await res.json();
      if (res.ok && result.code === "sent") {
        form.reset();
        photos.forEach((p) => URL.revokeObjectURL(p.url));
        update([]);
        ticket.current = "";
        setPhotoError(false);
        setStatus("sent");
      } else setStatus(result.code || "delivery");
    } catch {
      setStatus("unknown");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  return (
    <>
      <section id="estimate" className="estimate-section">
        <div className="page-width estimate-layout section-pad">
          <div>
            <p className="section-label">
              Line Auto · {l("Оценка ремонта", "Procena popravke")}
            </p>
            <h2 className="display-heading">
              {l("Покажите", "Pošaljite")}{" "}
              <em>{l("повреждение.", "fotografije.")}</em>
            </h2>
            <p className="intro">
              {l(
                "Сфотографируйте деталь крупно и автомобиль целиком. Оставьте контакт, чтобы мастер мог обсудить с вами ремонт.",
                "Snimite oštećenje izbliza i celo vozilo. Ostavite kontakt kako bismo se dogovorili o popravci.",
              )}
            </p>
            <a className="under-link" href={"tel:" + COMPANY.phoneLink}>
              {COMPANY.phone}
              <ArrowUpRight size={16} />
            </a>
          </div>
          <form ref={formRef} onSubmit={submit} onChange={edit}>
            <fieldset disabled={busy}>
              <div className="form-grid">
                <label>
                  {l("Имя", "Ime")}
                  <input name="name" autoComplete="name" maxLength={80} />
                </label>
                <label>
                  {l("Телефон или другой контакт", "Telefon ili drugi kontakt")}{" "}
                  *<input required name="contact" maxLength={120} />
                </label>
                <label className="wide">
                  {l("Марка и модель", "Marka i model")}
                  <input name="car" maxLength={100} />
                </label>
                <label className="wide">
                  {l("Что повреждено?", "Šta je oštećeno?")}
                  <textarea name="description" rows={2} maxLength={560} />
                </label>
              </div>
              <input
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="trap"
              />
              <label className="pick">
                <Plus size={17} />
                {l("Добавить фото", "Dodajte fotografije")}
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    e.target.value = "";
                    void pick(files);
                  }}
                />
              </label>
              <small>
                {l(
                  "До 5 фото, до 20 МБ каждое",
                  "Do 5 fotografija, do 20 MB po fotografiji",
                )}{" "}
                · JPEG, PNG, WebP, HEIC/HEIF
              </small>
              {photoError && (
                <p role="alert">
                  {l(
                    "Проверьте количество, формат и размер фотографий.",
                    "Proverite broj, format i veličinu fotografija.",
                  )}
                </p>
              )}
              <div className="thumbs">
                {photos.map((p, i) => (
                  <div key={p.url}>
                    <Image unoptimized width={68} height={68}
                      src={p.url}
                      alt={
                        l("Фото повреждения", "Fotografija oštećenja") +
                        " " +
                        (i + 1)
                      }
                    />
                    <button
                      type="button"
                      aria-label={
                        l("Удалить фото", "Uklonite fotografiju") +
                        " " +
                        (i + 1)
                      }
                      onClick={() => {
                        URL.revokeObjectURL(p.url);
                        update(photos.filter((x) => x !== p));
                        edit();
                      }}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
              <label className="consent">
                <input type="checkbox" name="consent" value="yes" required />
                {l(
                  "Согласен на обработку данных для ответа на заявку.",
                  "Saglasan sam da se moji podaci koriste za odgovor na upit.",
                )}
              </label>
              <div className="estimate-actions">
              <button className="btn-primary" type="submit">
                {busy
                  ? l("Обработка…", "Obrada…")
                  : l("На почту", "E-poštom")}
                <ArrowUpRight size={17} />
              </button>
              <a className="btn-call" href="https://t.me/odin_srb" target="_blank" rel="noopener noreferrer"
                onClick={e => {
                  if (busy || !formRef.current?.reportValidity()) { e.preventDefault(); return; }
                  e.currentTarget.href = "https://t.me/odin_srb?text=" + encodeURIComponent(draft());
                }}>{l("В Telegram", "U Telegram")} <ArrowUpRight size={16} /></a>
              </div>
              {photos.length > 0 && <small>{l("Для отправки через Telegram прикрепите фото в чате.", "Za slanje preko Telegrama dodajte fotografije u četu.")}</small>}
            </fieldset>
            <p aria-live="polite" className="form-status">
              {status === "sent"
                ? l("Заявка отправлена.", "Upit je poslat.")
                : status === "unavailable" || status === "delivery"
                  ? <>{l("Откройте письмо и отправьте его из своей почты.", "Otvorite poruku i pošaljite je iz svoje mejl aplikacije.")}{" "}
                    {photos.length > 0 && l("Прикрепите фото к письму. ", "Dodajte fotografije kao prilog. ")}
                    <a href={"mailto:" + COMPANY.email} onClick={e => {
                      e.currentTarget.href = "mailto:" + COMPANY.email + "?subject=Line%20Auto&body=" + encodeURIComponent(draft());
                    }}>{l("Открыть письмо", "Otvorite mejl")}</a></>
                : status === "rate"
                  ? l(
                      "Слишком много попыток. Попробуйте через 10 минут или позвоните.",
                      "Pokušajte ponovo za 10 minuta ili nas pozovite.",
                    )
                  : status === "unknown" || status === "pending"
                    ? l(
                        "Доставка пока не подтверждена. Позвоните в мастерскую, чтобы уточнить получение.",
                        "Isporuka još nije potvrđena. Pozovite radionicu da proverite prijem.",
                      )
                    : status
                      ? l(
                          "Не удалось отправить заявку. Повторите попытку или позвоните.",
                          "Slanje nije uspelo. Pokušajte ponovo ili nas pozovite.",
                        )
                      : ""}
              {status && status !== "sent" && (
                <a href={"tel:" + COMPANY.phoneLink}> {COMPANY.phone}</a>
              )}
            </p>
          </form>
        </div>
      </section>
      <section id="contact" aria-labelledby="contact-title" className="contact-layout page-width section-pad">
        <div className="contact-info">
          <p className="section-label">{l("Контакты", "Kontakt")}</p>
          <h2 id="contact-title" className="display-heading">
            {l("Как нас", "Kako do")} <em>{l("найти.", "nas.")}</em>
          </h2>
          <address>
            <div className="contact-location">
              <MapPin size={19} aria-hidden="true" />
              <a href={COMPANY.googleMaps} target="_blank" rel="noreferrer">
                Bore Stankovića 6lj
                <small>Makiš · Čukarica · 11030 Beograd</small>
              </a>
              <Clock3 size={18} aria-hidden="true" />
              <span>{l("Пн–Сб", "Pon–sub")} · 09:00–18:00</span>
            </div>
            <div className="contact-direct">
              <a className="contact-phone" href={"tel:" + COMPANY.phoneLink}>{COMPANY.phone}</a>
              <a className="contact-email" href={"mailto:" + COMPANY.email}>{COMPANY.email}</a>
            </div>
          </address>
        </div>
        <div className="contact-map-panel">
          <div className="workshop-map" ref={mapRef}>
          {!mapReady && <a href={COMPANY.googleMaps} target="_blank" rel="noreferrer">
            <Image src="/maps/workshop-satellite.webp" alt={l("Открыть спутниковую карту мастерской", "Otvorite satelitsku mapu radionice")} width={858} height={577} unoptimized />
          </a>}
          {loadMap && <iframe
          className={mapReady ? "ready" : undefined}
          tabIndex={mapReady ? 0 : -1}
          onLoad={() => setMapReady(true)}
          title={l("Мастерская на карте", "Lokacija radionice")}
          src={
            "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2400!2d20.3496413!3d44.753468!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x475a6fd7a0434b35%3A0x5213f88bbd74fbbe!2sLINE-AUTO!5e1!3m2!1s" +
            (sr ? "sr" : "ru") +
            "!2srs"
          }
          allowFullScreen
        />}
          </div>
          <div className="map-links">
          <a className="contact-directions" href={COMPANY.directions} target="_blank" rel="noreferrer">
            {l("Построить маршрут", "Prikaži putanju")}
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <a className="contact-directions" href={COMPANY.googleMaps} target="_blank" rel="noreferrer">
            {l("Карточка в Google Картах", "Otvori u Google mapama")}
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          </div>
        </div>
      </section>
    </>
  );
}
