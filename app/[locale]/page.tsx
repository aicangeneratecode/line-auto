import Image from 'next/image';
import { Hero } from "@/components/sections/hero";
import { Workshop, PaintScene } from "@/components/sections/workshop";
import { Steps } from "@/components/sections/steps";
import { FAQ } from "@/components/sections/faq";
import { Gallery } from "@/components/sections/gallery";
import { Videos } from "@/components/sections/videos";
import { Contact } from "@/components/sections/contact";
import { Partners } from "@/components/sections/partners";
import { locales } from "@/i18n/config";
import { useLocale, useTranslations } from "next-intl";
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}
export default function Home() {
  const sr = useLocale() === "sr";
  const t = useTranslations("gallery");
  const pairs = t.raw("items") as {
    alt: string;
    before: string;
    after: string;
  }[];
  return (
    <>
      <Hero />
      <Workshop />
      <PaintScene />
      <Gallery />
      <Contact />
      <div className="archive page-width">
        <details>
          <summary>
            {sr ? "Raniji radovi · pre i posle" : "Архив работ · до и после"}
          </summary>
          <div className="archive-pairs">
            {pairs.map((pair) => (
              <figure key={pair.before}>
                <figcaption>{pair.alt}</figcaption>
                {[pair.before, pair.after].map((src, i) => (
                  <Image width={900} height={650} sizes="(max-width:720px) 90vw, 30vw"
                    key={src}
                    loading="lazy"
                    src={src}
                    alt={pair.alt + " · " + t(i ? "after" : "before")}
                  />
                ))}
              </figure>
            ))}
          </div>
        </details>
        <details id="steps">
          <summary>{sr ? "Kako radimo" : "Как проходит ремонт"}</summary>
          <Steps />
        </details>
        <details id="videos">
          <summary>{sr ? "Video iz radionice" : "Видео из мастерской"}</summary>
          <Videos />
        </details>
      </div>
      <FAQ />
      <Partners />
    </>
  );
}
