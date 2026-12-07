import Image from "next/image";
import { useLocale } from "next-intl";
export { PaintScene } from "./paint-scene";

const services = [
  [
    "Кузовной ремонт",
    "Limarski radovi",
    "Восстанавливаем форму деталей и геометрию кузова.",
    "Ispravljamo oštećene delove i vraćamo geometriju karoserije.",
    "/shop/body.webp",
  ],
  [
    "Покраска",
    "Farbanje",
    "Локальная или полная окраска в камере.",
    "Farbanje pojedinačnih delova ili celog vozila u komori.",
    "/shop/paint.webp",
  ],
  [
    "Подбор цвета",
    "Mešanje boje",
    "Подбираем оттенок в собственной лаборатории.",
    "U našoj laboratoriji mešamo nijansu prema boji vozila.",
    "/images/car_paint2.webp",
  ],
  [
    "Ремонт бамперов",
    "Popravka branika",
    "Ремонтируем и окрашиваем повреждённый пластик.",
    "Popravljamo i farbamo oštećene plastične delove.",
    "/images/after-bumper.webp",
  ],
  [
    "Полировка",
    "Poliranje",
    "Доводим покрытие до ровного блеска.",
    "Završnom obradom vraćamo sjaj laku.",
    "/images/step-8.webp",
  ],
];
export function Workshop() {
  const sr = useLocale() === "sr";
  return (
    <>
      <div className="service-strip">
        {services.map((s) => (
          <span key={s[0]}>{s[sr ? 1 : 0]}</span>
        ))}
      </div>
      <section className="page-width section-pad" id="about">
        <p className="section-label">
          {sr ? "Usluge radionice" : "Услуги мастерской"}
        </p>
        <h2 className="display-heading">
          {sr ? "Od lima" : "От металла"}{" "}
          <em>{sr ? "do završnog sjaja." : "до блеска."}</em>
        </h2>
        <div className="service-grid">
          {services.map((s) => (
            <article key={s[0]}>
              <Image
                fill
                src={s[4]}
                sizes="(max-width:720px) 90vw, 45vw"
                alt=""
              />
              <div>
                <h3>{s[sr ? 1 : 0]}</h3>
                <p>{s[sr ? 3 : 2]}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
