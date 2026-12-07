import type { MetadataRoute } from 'next';
import { locales } from '@/i18n/config';
import { origin, languages } from '@/lib/seo';
import { services } from '@/content/services';
import works from '@/content/gallery.json';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: '', images: [] as string[] },
    ...services.map(s => ({ path: '/services/' + s.slug, images: [s.image] })),
    ...works.map(w => ({ path: '/works/' + w.post, images: w.photos.map(photo => photo.src) })),
  ];
  return pages.flatMap(({path, images}) => locales.map(locale => ({
    url: origin + '/' + locale + path, alternates: { languages: languages(path) },
    images: images.map(src => origin + src),
  })));
}
