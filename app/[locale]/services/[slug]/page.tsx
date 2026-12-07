import Image from 'next/image';
import { notFound } from 'next/navigation';
import { services } from '@/content/services';
import { pageMetadata } from '@/lib/seo';

type Props = PageProps<'/[locale]/services/[slug]'>;
async function details(params: Props['params']) {
  const { locale, slug } = await params;
  const service = services.find(s => s.slug === slug);
  if (!service || (locale !== 'ru' && locale !== 'sr')) notFound();
  return { locale, service, copy: service[locale], sr: locale === 'sr' };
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
  return <article className="page-width detail-page">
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
  </article>;
}
