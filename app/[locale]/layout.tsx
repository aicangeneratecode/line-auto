import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locales } from '@/i18n/config';
import { hasLocale } from 'next-intl';
import '../globals.css';
import '../restoration.css';
import '../workshop.css';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { COMPANY } from '@/lib/config/company';

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;
  if (!hasLocale(locales, locale)) notFound();
  const messages = (await import(`@/messages/${locale}.json`)).default;

  return {
    title: {
      default: messages.metadata.title,
      template: '%s | LINE AUTO',
    },
    description: messages.metadata.description,
    keywords: messages.metadata.keywords,
    metadataBase: new URL('https://lineauto.rs'),
    alternates: {
      canonical: `https://lineauto.rs/${locale}`,
      languages: {
        'x-default': 'https://lineauto.rs/ru',
        ru: 'https://lineauto.rs/ru',
        sr: 'https://lineauto.rs/sr',
      },
    },
    openGraph: {
      title: messages.metadata.ogTitle,
      description: messages.metadata.ogDescription,
      url: `https://lineauto.rs/${locale}`,
      siteName: 'LINE AUTO',
      locale: locale === 'ru' ? 'ru_RU' : 'sr_RS',
      type: 'website',
      images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: messages.metadata.twitterTitle,
      description: messages.metadata.twitterDescription,
      images: ['/og-image.jpg'],
    },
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

  const messages = await getMessages();

  return (
    <html lang={locale === 'sr' ? 'sr-Latn' : 'ru'}>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#160122" />
      </head>

      <body>
        <NextIntlClientProvider messages={messages}>
          <Header />
          <main>{children}</main>
          <Footer />

          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'AutoBodyShop',
                name: COMPANY.name,
                telephone: COMPANY.phone,
                email: COMPANY.email,
                address: {
                  '@type': 'PostalAddress',
                  streetAddress: COMPANY.address,
                  addressLocality: 'Belgrade',
                  addressCountry: 'RS',
                },
                openingHours: COMPANY.workingHours,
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
                url: `https://lineauto.rs/${locale}`,
                priceRange: '$$',
                logo: 'https://lineauto.rs/brand/line-auto-clear.webp',
                image: 'https://lineauto.rs/og-image.jpg',
              }),
            }}
          />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}