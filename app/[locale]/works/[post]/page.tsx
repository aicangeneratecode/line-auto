import Image from 'next/image';
import { notFound } from 'next/navigation';
import { services } from '@/content/services';
import works from '@/content/gallery.json';
import { pageMetadata } from '@/lib/seo';

type Props = PageProps<'/[locale]/works/[post]'>;
async function details(params: Props['params']) {
  const { locale, post } = await params;
  const work = works.find(w => String(w.post) === post);
  if (!work || (locale !== 'ru' && locale !== 'sr')) notFound();
  return { locale, work, title: work.title[locale], description: work.description[locale], sr: locale === 'sr' } as const;
}
export function generateStaticParams() {
  return works.map(w => ({ post: String(w.post) }));
}
export async function generateMetadata({ params }: Props) {
  const { locale, work, title, description, sr } = await details(params);
  return pageMetadata(locale, '/works/' + work.post, title + (sr ? ' | Line Auto Beograd' : ' | Line Auto Белград'), description, work.photos.find(p => p.id === work.cover)?.src);
}
export default async function WorkPage({ params }: Props) {
  const { locale, work, title, description, sr } = await details(params);
  return <article className="page-width detail-page">
    <a className="under-link" href={`/${locale}#gallery`}>{sr ? 'Svi radovi' : 'Все работы'}</a>
    <h1 className="display-heading">{title}</h1><p>{description}</p>
    <div className="detail-photos">{work.photos.map((photo, i) => <Image key={photo.id} src={photo.src}
      alt={title + ' · ' + (photo.stage === 'after' ? (sr ? 'posle farbanja' : 'после окраски') : photo.stage === 'process' ? (sr ? 'tokom popravke' : 'в процессе ремонта') : (sr ? 'detalj' : 'деталь')) + ' ' + (i + 1)}
      width={photo.width} height={photo.height} sizes="(max-width:720px) 90vw, 45vw" />)}</div>
    {services.filter(service => work.services.includes(service.slug)).map(service =>
      <p key={service.slug}><a className="under-link" href={`/${locale}/services/${service.slug}`}>{service[locale][0]}</a></p>
    )}
    <a className="btn-primary" href={`/${locale}#estimate`}>{sr ? 'Zatražite procenu popravke' : 'Оценить свой ремонт'}</a>
    <a className="under-link" href={work.href}>{sr ? 'Objava iz radionice' : 'Публикация мастерской'}</a>
  </article>;
}
