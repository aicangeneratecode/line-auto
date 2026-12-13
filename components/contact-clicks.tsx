'use client';

import { COMPANY } from '@/lib/config/company';
import { useEffect } from 'react';

export function ContactClicks({ locale }: { locale: 'ru' | 'sr' }) {
  useEffect(() => {
    function clicked(e: MouseEvent) {
      if (e.defaultPrevented || !(e.target instanceof Element)) return;
      const link = e.target.closest('a');
      if (!link) return;
      // Telegram portfolio links are not estimate requests. Ignore the private draft query.
      const event = link.protocol === 'tel:' ? 'phone_click'
        : link.hostname === 't.me' && link.pathname === '/odin_srb' ? 'telegram_click'
        : link.href === COMPANY.directions ? 'directions_click'
        : link.href === COMPANY.googleMaps ? 'maps_click'
        : link.hostname === 'wa.me' ? 'whatsapp_click' : null;
      if (!event) return;
      void fetch(`/api/contact-click?event=${event}&locale=${locale}`, {
        method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'origin',
      }).catch(() => {});
    }
    document.addEventListener('click', clicked);
    return () => document.removeEventListener('click', clicked);
  }, [locale]);

  return null;
}
