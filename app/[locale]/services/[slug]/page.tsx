import { guides } from '@/content/service-guides';
import { COMPANY } from '@/lib/config/company';
import styles from './service.module.css';
import { ArrowUpRight, Plus, Phone } from 'lucide-react';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { services } from '@/content/services';
import works from '@/content/gallery.json';
import { JsonLd } from '@/components/seo/JsonLd';
import { origin, pageMetadata } from '@/lib/seo';

type Slug = typeof services[number]['slug'];
const related: Record<Slug, Slug[]> = {
  limarija: ['farbanje', 'popravka-branika'],
  'mesanje-boje': ['farbanje', 'popravka-branika'],
  'popravka-branika': ['farbanje', 'poliranje'],
  poliranje: ['farbanje', 'popravka-branika'],
  farbanje: ['mesanje-boje', 'limarija', 'popravka-branika'],
};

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
  const title = copy[0] + (sr ? ' u Beogradu' : ' в Белграде');
  return pageMetadata(locale, '/services/' + service.slug, title + ' | Line Auto', service.description[locale], service.image);
}
export default async function ServicePage({ params }: Props) {
  const { locale, service, copy, sr } = await details(params);
  const url = origin + '/' + locale + '/services/' + service.slug;
  const guide = guides[service.slug][locale];
  const examples = works.filter(work => work.services.includes(service.slug));
  const nearby = services.filter(item => related[service.slug].includes(item.slug));
  return <article className={`page-width detail-page ${styles.page}`}>
    <JsonLd data={{
      '@context': 'https://schema.org', '@type': 'Service', '@id': url + '#service',
      url, name: copy[0], description: service.description[locale], image: origin + service.image,
      provider: { '@id': origin + '/#workshop' },
      areaServed: { '@type': 'City', name: 'Beograd' },
    }} />
    <header className={styles.hero}>
      <div>
        <a className="section-label" href={`/${locale}#about`}>{sr ? 'Sve usluge' : 'Все услуги'}</a>
        <h1 className="display-heading">{copy[0]} <em>{sr ? 'u Beogradu' : 'в Белграде'}</em></h1>
        <p>{copy[1]}</p>
        <div className={styles.actions}>
          <a className="btn-primary" href={`/${locale}#estimate`}>{sr ? 'Procena po fotografiji' : 'Оценить по фото'} <ArrowUpRight size={17} /></a>
          <a className="btn-call" href={'tel:' + COMPANY.phoneLink}><Phone size={16} /> {sr ? 'Pozovite nas' : 'Позвонить'}</a>
        </div>
      </div>
      <Image src={service.image} alt={copy[0]} width={service.width} height={service.height} loading="eager" sizes="(max-width:760px) 90vw, 45vw" />
    </header>
    <section className={styles.block}>
      <h2>{guide.heading}</h2>
      <div className={styles.cases}>
        {guide.cases.map(([name, detail], i) => <div key={name}>
          <span aria-hidden="true">0{i + 1}</span>
          <h3>{name}</h3><p>{detail}</p>
        </div>)}
      </div>
    </section>
    <section className={styles.split} id="price">
      <h2>{sr ? 'Cena i rok' : 'Стоимость и сроки'}</h2>
      <div><p>{guide.cost}</p><p>{guide.timing}</p></div>
    </section>
    {examples.length > 0 && <section className={styles.block}>
      <h2>{sr ? 'Radovi iz naše radionice' : 'Работы мастерской'}</h2>
      {examples.map(work => <a key={work.post} className={styles.project} href={`/${locale}/works/${work.post}`}>
        <div className={styles.photos}>
          {work.photos.filter(photo => photo.stage === 'process' || photo.id === work.cover || work.photos.length === 2).map(photo =>
            <Image key={photo.id} src={photo.src} width={photo.width} height={photo.height} sizes="(max-width:760px) 46vw, 25vw"
              alt={work.title[locale] + (photo.stage === 'after' ? (sr ? ' posle farbanja' : ' после окраски') : (sr ? ' tokom pripreme' : ' в процессе подготовки'))} />
          )}
        </div>
        <div><h3>{work.title[locale]} <ArrowUpRight size={19} /></h3><p>{work.description[locale]}</p></div>
      </a>)}
    </section>}
    {service.slug === 'popravka-branika' && <section className={styles.block}>
      <h2>{sr ? 'Ivica branika pre i posle popravke' : 'Кромка бампера до и после ремонта'}</h2>
      <div className={styles.photos}>
        {(['before', 'after'] as const).map((stage, i) => <figure key={stage}>
          <Image src={`/images/${stage}-bumper.webp`} width={960} height={460} sizes="46vw"
            alt={sr ? 'Crveni branik uz zadnji točak' : 'Красный бампер у заднего колеса'} />
          <figcaption>{i ? (sr ? 'Posle farbanja' : 'После окраски') : (sr ? 'Pre farbanja' : 'До окраски')}</figcaption>
        </figure>)}
      </div>
    </section>}
    <section className={styles.split}>
      <h2>{sr ? 'Česta pitanja' : 'Частые вопросы'}</h2>
      <div>
        {guide.questions.map(([question, answer]) => <details key={question}>
          <summary>{question}<Plus size={20} aria-hidden="true" /></summary><p>{answer}</p>
        </details>)}
      </div>
    </section>
    <section className={styles.split}>
      <h2>{sr ? 'Procena popravke' : 'Оценка в Line Auto'}</h2>
      <div>
        <h3>{sr ? 'Šta da fotografišete' : 'Что сфотографировать'}</h3><p>{copy[2]}</p>
        <h3>{sr ? 'Pregled u radionici' : 'Осмотр в мастерской'}</h3><p>{copy[3]}</p>
        <a className="btn-primary" href={`/${locale}#estimate`}>{sr ? 'Pošaljite fotografije za procenu' : 'Отправить фото для оценки'} <ArrowUpRight size={16} /></a>
        <a className="under-link" href={COMPANY.directions} target="_blank" rel="noreferrer">
          {sr ? 'Putanja do radionice' : 'Маршрут до мастерской'} · Bore Stankovića 6lj <ArrowUpRight size={16} />
        </a>
      </div>
    </section>
    <nav aria-labelledby="related-services">
      <h2 id="related-services">{sr ? 'Povezane usluge' : 'Связанные услуги'}</h2>
      <ul className="related-services">
        {nearby.map(item => <li key={item.slug}>
          <a className="under-link" href={`/${locale}/services/${item.slug}`}>{item[locale][0]} <ArrowUpRight size={16} aria-hidden="true" /></a>
        </li>)}
      </ul>
    </nav>
  </article>;
}
