import { Hero } from "@/components/sections/hero";
import { Workshop } from "@/components/sections/workshop";
import { FAQ } from "@/components/sections/faq";
import { Gallery } from "@/components/sections/gallery";
import { Contact } from "@/components/sections/contact";
import { setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { locales } from "@/i18n/config";

export default async function Home({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  if (!hasLocale(locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <>
      <Hero><Workshop /></Hero>
      <Gallery />
      <Contact />
      <FAQ />
    </>
  );
}
