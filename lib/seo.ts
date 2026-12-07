import type { Metadata } from 'next';
import { defaultLocale } from '@/i18n/config';

export const origin = 'https://www.lineauto.rs';
export function languages(path = '') {
  return { ru: origin + '/ru' + path, sr: origin + '/sr' + path, 'x-default': origin + '/' + defaultLocale + path };
}
export function pageMetadata(locale: string, path: string, title: string, description: string, image = '/og-image.jpg'): Metadata {
  const url = origin + '/' + locale + path;
  return {
    metadataBase: new URL(origin), title: { absolute: title }, description,
    alternates: { canonical: url, languages: languages(path) },
    openGraph: { type: 'website', siteName: 'Line Auto', url, title, description, locale: locale === 'sr' ? 'sr_RS' : 'ru_RS', images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}
