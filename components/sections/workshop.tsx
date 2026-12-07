import Image from "next/image";
import { useLocale } from "next-intl";
import { PaintScene } from "./paint-scene";

import { services } from "@/content/services";
export function Workshop() {
  const lang = useLocale() === "sr" ? "sr" : "ru";
  const sr = lang === "sr";
  return (
    <>
      <section className="page-width section-pad" id="about">
        <p className="section-label">
          {sr ? "Usluge radionice" : "Услуги мастерской"}
        </p>
        <h2 className="display-heading">
          {sr ? "Od lima" : "От металла"}{" "}
          <em>{sr ? "do završnog sjaja." : "до блеска."}</em>
        </h2>
        <PaintScene />
        <div className="service-grid">
          {services.filter(s => s.slug !== "farbanje").map((s) => (
            <article key={s.slug}>
              <Image
                fill
                src={s.image}
                sizes="(max-width:720px) 90vw, 45vw"
                alt=""
              />
              <div>
                <h3><a href={`/${lang}/services/${s.slug}`}>{s[lang][0]}</a></h3>
                <p>{s[lang][1]}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
