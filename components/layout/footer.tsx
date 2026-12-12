import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { COMPANY } from '@/lib/config/company';

export function Footer() {
  const t = useTranslations('footer');
  const locale = useLocale();
  const sections = ['gallery', 'about', 'faq', 'contact'] as const;
  const socials = [
    { name: 'Instagram', url: COMPANY.instagram, Icon: MessageCircle },
    { name: 'Telegram', url: COMPANY.telegram, Icon: Send },
    { name: 'WhatsApp', url: COMPANY.whatsapp, Icon: Phone },
  ];

  return (
    <footer className="site-footer relative z-20">
      <div className="page-width">
        <div className="footer-grid">
          <div className="footer-brand">
            <a href={`/${locale}`}>
              <Image src="/brand/line-auto-logo.webp" width={800} height={400} sizes="124px" alt="Line Auto" className="footer-logo" />
            </a>
            <p>{t('description')}</p>
          </div>
          <ul className="footer-contacts" aria-label={t('contactsTitle')}>
            <li><a className="footer-phone" href={`tel:${COMPANY.phoneLink}`}><Phone />{COMPANY.phone}</a></li>
            <li><a href={`mailto:${COMPANY.email}`}><Mail />{COMPANY.email}</a></li>
            <li><a href={COMPANY.googleMaps}><MapPin />{locale === 'sr' ? 'Bore Stankovića 6lj, 11030 Beograd' : COMPANY.address}</a></li>
            <li><Clock />{locale === 'sr' ? 'Pon–sub · 09:00–18:00' : COMPANY.workingHours}</li>
          </ul>
          <div className="footer-links">
            <nav aria-label={t('navTitle')}>
              {sections.map(id => <a key={id} href={`/${locale}#${id}`}>{t(`nav.${id}`)}</a>)}
            </nav>
            <div className="footer-socials" role="group" aria-label={t('socialTitle')}>
              {socials.map(({ name, url, Icon }) => (
                <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={name}><Icon size={17} /></a>
              ))}
            </div>
          </div>
        </div>
        <p className="footer-credit">{t('copyright', { year: new Date().getFullYear() })}</p>
      </div>
    </footer>
  );
}
