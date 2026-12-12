import { ArrowUpRight } from 'lucide-react';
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
        <p className="workshop-intro">
          {sr
            ? "U radionici u Makišu, na Čukarici, farbamo cele automobile i pojedinačne delove u komori. Auto-limar prvo proverava da li treba ispraviti lim. Zatim lakirer priprema površinu i usklađuje nijansu sa susednim delovima."
            : "В мастерской в районе Макиш (Чукарица) красим автомобили целиком и по деталям в покрасочной камере. Если дверь или крыло помяты, сначала проверяем, нужна ли рихтовка. Затем готовим поверхность и подбираем оттенок по соседним деталям."}
        </p>
        <a className="under-link paint-service-link" href={`/${lang}/services/farbanje`}>
          {sr ? "Farbanje automobila" : "Покраска автомобиля"} <ArrowUpRight size={16} aria-hidden="true" />
        </a>
        <PaintScene />
        <div className="workshop-services">
          {services.filter(s => s.slug !== "farbanje").map((s) => (
            <a className="workshop-service" key={s.slug} href={`/${lang}/services/${s.slug}`}>
              <div className="service-photo">
                <Image fill src={s.image} sizes="(max-width:540px) 34vw, (max-width:900px) 45vw, 24vw" alt="" />
              </div>
              <div className="service-summary">
                <h3>{s[lang][0]}</h3>
                <p>{s[lang][1]}</p>
              </div>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
