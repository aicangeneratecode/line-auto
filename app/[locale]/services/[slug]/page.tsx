import Image from 'next/image';
import { notFound } from 'next/navigation';
import { services } from '@/content/services';
import works from '@/content/gallery.json';
import { JsonLd } from '@/components/seo/JsonLd';
import { origin, pageMetadata } from '@/lib/seo';

type Props = PageProps<'/[locale]/services/[slug]'>;
async function details(params: Props['params']) {
  const { locale, slug } = await params;
  const service = services.find(s => s.slug === slug);
  if (!service || (locale !== 'ru' && locale !== 'sr')) notFound();
  return { locale, service, copy: service[locale], sr: locale === 'sr' } as const;
}
export function generateStaticParams() {
  return services.map(s => ({ slug: s.slug }));
}
export async function generateMetadata({ params }: Props) {
  const { locale, service, copy, sr } = await details(params);
  return pageMetadata(locale, '/services/' + service.slug, copy[0] + (sr ? ' u Beogradu' : ' в Белграде') + ' | Line Auto', copy[1] + (sr ? ' Pošaljite fotografije za procenu u radionici Line Auto, Bore Stankovića 6lj, Beograd.' : ' Пришлите фото для оценки в мастерской Line Auto, Bore Stankovića 6lj, Белград.'), service.image);
}
export default async function ServicePage({ params }: Props) {
  const { locale, service, copy, sr } = await details(params);
  const url = origin + '/' + locale + '/services/' + service.slug;
  const examples = works.filter(work => work.services.includes(service.slug));
  return <article className="page-width detail-page">
    <JsonLd data={{
      '@context': 'https://schema.org', '@type': 'Service', '@id': url + '#service',
      url, name: copy[0], description: copy[1], provider: { '@id': origin + '/#workshop' },
      areaServed: { '@type': 'City', name: 'Beograd' },
    }} />
    <a className="under-link" href={`/${locale}#about`}>{sr ? 'Sve usluge' : 'Все услуги'}</a>
    <h1 className="display-heading">{copy[0]} <em>{sr ? 'u Beogradu.' : 'в Белграде.'}</em></h1>
    <div className="detail-grid">
      <Image src={service.image} alt={copy[0]} width={900} height={600} sizes="(max-width:720px) 90vw, 45vw" />
      <div><p>{copy[1]}</p><h2>{sr ? 'Šta da fotografišete' : 'Что сфотографировать'}</h2><p>{copy[2]}</p>
        <h2>{sr ? 'Pregled u radionici' : 'Осмотр в мастерской'}</h2><p>{copy[3]}</p>
        <a className="btn-primary" href={`/${locale}#estimate`}>{sr ? 'Pošaljite fotografije za procenu' : 'Отправить фото для оценки'}</a>
        <a className="under-link" href={`/${locale}#contact`}>Bore Stankovića 6lj, Beograd</a>
      </div>
    </div>
    {examples.length > 0 && <section>
      <h2>{sr ? 'Primeri iz naše radionice' : 'Примеры из нашей мастерской'}</h2>
      <ul>{examples.map(work => <li key={work.post}><a className="under-link"
        href={`/${locale}/works/${work.post}`}>{work.title[locale]}</a></li>)}</ul>
    </section>}
  </article>;
}
