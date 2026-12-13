import { origin, pageMetadata } from '@/lib/seo';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locales } from '@/i18n/config';
import { hasLocale } from 'next-intl';
import '../globals.css';
import '../restoration.css';
import '../workshop.css';
import { services } from '@/content/services';
import { ContactClicks } from '@/components/contact-clicks';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { COMPANY } from '@/lib/config/company';

export function generateStaticParams() {
  return locales.map(locale => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;
  if (!hasLocale(locales, locale)) notFound();
  const messages = (await import(`@/messages/${locale}.json`)).default;

  return {
    ...pageMetadata(locale, '', messages.metadata.title, messages.metadata.description),
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
    },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;

  if (!hasLocale(locales, locale)) notFound();

  setRequestLocale(locale);
  const messages = await getMessages({ locale });

  return (
    <html lang={locale === 'sr' ? 'sr-Latn' : 'ru'}>
      <head>
        <link rel="icon" type="image/png" sizes="96x96" href="/icons/icon-96.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/icon-180.png" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#160122" />
      </head>

      <body>
        <NextIntlClientProvider messages={{ restoration: messages.restoration, workshop: messages.workshop }}>
          <ContactClicks locale={locale} />
          <Header />
          <main>{children}</main>
          <Footer />

          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'AutoBodyShop',
                '@id': origin + '/#workshop',
                name: COMPANY.name,
                alternateName: 'LINE-AUTO',
                hasMap: COMPANY.googleMaps,
                sameAs: [COMPANY.telegram, COMPANY.googleMaps],
                areaServed: { '@type': 'City', name: 'Beograd' },
                hasOfferCatalog: {
                  '@type': 'OfferCatalog',
                  name: locale === 'sr' ? 'Usluge radionice' : 'Услуги мастерской',
                  itemListElement: services.map(service => ({
                    '@type': 'Offer',
                    itemOffered: {
                      '@type': 'Service',
                      '@id': origin + '/' + locale + '/services/' + service.slug + '#service',
                      name: service[locale][0],
                      url: origin + '/' + locale + '/services/' + service.slug,
                    },
                  })),
                },
                telephone: COMPANY.phoneLink,
                email: COMPANY.email,
                address: {
                  '@type': 'PostalAddress',
                  streetAddress: 'Bore Stankovića 6lj',
                  postalCode: '11030',
                  addressLocality: 'Beograd',
                  addressCountry: 'RS',
                },
                openingHoursSpecification: [{
                  '@type': 'OpeningHoursSpecification',
                  dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
                  opens: '09:00',
                  closes: '18:00',
                }],
                geo: {
                  '@type': 'GeoCoordinates',
                  latitude: '44.753468',
                  longitude: '20.3496413',
                },
                url: origin + '/' + locale,
                logo: origin + '/brand/line-auto-logo.webp',
                image: origin + '/og-image.jpg',
              }),
            }}
          />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}