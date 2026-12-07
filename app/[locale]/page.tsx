import { Hero } from "@/components/sections/hero";
import { Workshop } from "@/components/sections/workshop";
import { FAQ } from "@/components/sections/faq";
import { Gallery } from "@/components/sections/gallery";
import { Contact } from "@/components/sections/contact";
import { locales } from "@/i18n/config";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default function Home() {
  return (
    <>
      <Hero />
      <Workshop />
      <Gallery />
      <Contact />
      <FAQ />
    </>
  );
}
