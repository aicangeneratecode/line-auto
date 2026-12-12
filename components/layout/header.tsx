'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { COMPANY } from '@/lib/config/company';

export function Header() {
  const t = useTranslations('restoration');
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const localPath = usePathname().replace(/^\/(ru|sr)(?=\/|$)/, '');
  const home = '/' + locale;
  const nav = [[t('services'), '#about'], [t('works'), '#gallery'], [t('contacts'), '#contact']];
  const localeLinks = ['ru', 'sr'].map(lang => <a key={lang} href={'/' + lang + localPath} lang={lang} hrefLang={lang}
    aria-label={lang === 'ru' ? 'Русский' : 'Srpski'} aria-current={locale === lang ? 'page' : undefined}
    onClick={e => { const hash = window.location.hash; if (hash) e.currentTarget.hash = hash; }}>
    {lang.toUpperCase()}</a>);
  return <header className="main-header" onKeyDown={e => { if (e.key === 'Escape') {setOpen(false); document.getElementById('menu-button')?.focus();} }}>
    <div className="page-width header-row">
      <a className="brand" href={'/' + locale} aria-label="Line Auto"><Image src="/brand/line-auto-logo.webp" alt="" width={800} height={400} sizes="(max-width:720px) 90px, 120px" priority /></a>
      <nav className="top-nav" aria-label={t('menu')}>{nav.map(([label, href]) => <a key={href} href={home + href}>{label}</a>)}</nav>
      <div className="header-tools"><div className="language-nav">{localeLinks}</div>
        <a className="header-phone" href={'tel:' + COMPANY.phoneLink}>{COMPANY.phone}<ArrowUpRight size={14}/></a>
        <button id="menu-button" className="mobile-menu" type="button" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? t('close') : t('menu')} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
    </div>
    {open && <nav id="mobile-nav" className="drop-menu" aria-label={t('menu')}>{nav.map(([label,href]) => <a key={href} href={home + href} onClick={() => setOpen(false)}>{label}<ArrowUpRight size={16}/></a>)}<a href={'tel:' + COMPANY.phoneLink}>{COMPANY.phone}</a></nav>}
  </header>;
}
