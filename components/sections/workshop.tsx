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
            ? "Farbamo ceo automobil ili pojedinačne delove u komori. Ako su oštećeni branik, vrata ili blatobran, prvo proveravamo da li je potrebno ispravljanje lima. Zatim pripremamo podlogu, mešamo boju prema susednim panelima i nanosimo boju i lak."
            : "Красим автомобиль целиком или по деталям в покрасочной камере. Если повреждены бампер, дверь или крыло, сначала проверяем, нужна ли рихтовка. Затем готовим поверхность, подбираем оттенок по соседним деталям и наносим краску и лак."}
        </p>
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
