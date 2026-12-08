'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowDown, ArrowUpRight, Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { COMPANY } from '@/lib/config/company';

const layers = ['metal', 'primer', 'paint', 'finish'];
type Stage = { title: string; accent: string; detail: string; label: string };
const clamp = (n: number) => Math.max(0, Math.min(1, n));

export function Hero({ children }: { children: React.ReactNode }) {
  const t = useTranslations('restoration');
  const stages = t.raw('stages') as Stage[];
  const track = useRef<HTMLDivElement>(null);
  const pinned = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const [ready, setReady] = useState<boolean[]>([]);
  const [baseReady, setBaseReady] = useState(false);

  // Start with the server-rendered photograph. Load each full-frame restoration stage in sequence.
  useEffect(() => {
    if (!baseReady || loaded >= layers.length || (loaded > 0 && !ready[loaded - 1])) return;
    const timer = window.setTimeout(() => setLoaded(loaded + 1), 130);
    return () => clearTimeout(timer);
  }, [baseReady, loaded, ready]);

  const setPosition = (position: number) => {
    const scaled = clamp(position) * layers.length;
    screen.current?.style.setProperty('--progress', String(position));
    layers.forEach((_, index) => {
      screen.current?.style.setProperty('--layer-' + index, String(clamp((scaled - index - 0.22) / 0.56)));
    });
    setActive(Math.round(scaled));
  };

  useEffect(() => {
    const viewport = pinned.current;
    const section = track.current;
    if (!section || !viewport) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce), (max-height: 480px)');
    let frame = 0;
    const update = () => {
      frame = 0;
      if (reduced.matches) return;
      const distance = section.offsetHeight - viewport.offsetHeight;
      if (distance > 0) setPosition(clamp(-section.getBoundingClientRect().top / distance));
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    // In-page links into the pinned workshop should land past the scroll sequence.
    const alignAnchor = () => {
      const target = document.getElementById(location.hash.slice(1));
      if (!target || !viewport.contains(target) || viewport.firstElementChild?.contains(target) || reduced.matches) return;
      const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const release = window.scrollY + section.getBoundingClientRect().bottom - viewport.offsetHeight;
      window.scrollTo(0, release + target.getBoundingClientRect().top - viewport.getBoundingClientRect().top - padding);
    };
    const followAnchor = (event: MouseEvent) => {
      const link = event.target instanceof Element && event.target.closest('a');
      if (link && link.hash && link.origin === location.origin && link.pathname === location.pathname && !event.ctrlKey && !event.metaKey) requestAnimationFrame(alignAnchor);
    };
    alignAnchor();
    window.addEventListener('hashchange', alignAnchor);
    document.addEventListener('click', followAnchor);
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    reduced.addEventListener('change', queue);
    return () => {
      window.removeEventListener('hashchange', alignAnchor);
      document.removeEventListener('click', followAnchor);
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      reduced.removeEventListener('change', queue);
    };
  }, []);

  const select = (index: number) => {
    if (!track.current || !pinned.current) return;
    setLoaded(layers.length);
    const fraction = index / layers.length;
    setPosition(fraction);
    if (window.matchMedia('(prefers-reduced-motion: reduce), (max-height: 480px)').matches) return;
    window.scrollTo({ top: window.scrollY + track.current.getBoundingClientRect().top +
      fraction * (track.current.offsetHeight - pinned.current.offsetHeight), behavior: 'instant' });
  };

  return (
    <div className="repair-track" ref={track}>
      <div className="repair-pin" ref={pinned}>
        <section id="restoration" aria-label={t('section')}>
      <div className="repair-screen" ref={screen} data-stage={active}>
        <div className="repair-visual" aria-hidden="true">
          <Image className="repair-base" alt="" src="/restoration/impact.webp" width={1536} height={1024}
            unoptimized preload onLoad={() => setBaseReady(true)} />
          {layers.slice(0, loaded).map((layer, i) => (
            <Image key={layer} className="repair-panel" alt="" src={'/restoration/' + layer + '.webp'}
              unoptimized loading="eager" width={1536} height={1024}
              style={{ opacity: ready[i] ? 'var(--layer-' + i + ', 0)' : 0 }}
              onLoad={() => setReady(prev => { const next = [...prev]; next[i] = true; return next; })} />
          ))}
          <Image className="repair-panel" src="/restoration/bmw-hood-badge.svg" alt=""
            width={1536} height={1024} unoptimized />
          <Image className="repair-panel" src="/restoration/line-auto-plate.webp" alt=""
            width={1536} height={1024} unoptimized loading="eager" />
        </div>
        <div className="repair-shade" />
        <div className="repair-inner page-width">
          <div className="repair-copy">
            <h1 className="kicker"><i />{t('location')}</h1>
            <p className="repair-stage-title"><span>{stages[active].title}</span><em>{stages[active].accent}</em></p>
            <div className="repair-details">{stages.map((stage, i) => (
              <p key={stage.label} className="repair-detail" aria-hidden={i !== active}>{stage.detail}</p>
            ))}</div>
            <div className="repair-actions">
              <a className="btn-primary" href="#estimate">{t('estimate')} <ArrowUpRight size={17} /></a>
              <a className="btn-call" href={'tel:' + COMPANY.phoneLink}><Phone size={16} />{t('call')}</a>
            </div>
          </div>
          <div className="repair-control">
            <div className="rail-top"><span>{t('process')}</span><span className="rail-counter">0{active + 1} <b>/ 05</b></span><span className="scroll-prompt">{t('scroll')} <ArrowDown size={14} /></span></div>
            <div className="repair-rail" role="group" aria-label={t('choose')}>
              {stages.map((stage, i) => <button key={stage.label} type="button" aria-pressed={i === active}
                onClick={() => select(i)} aria-label={(i + 1) + '. ' + stage.label}>
                <span className="rail-line" /><span className="rail-label">{stage.label}</span></button>)}
            </div>
          </div>
        </div>
        <div className="scroll-progress" aria-hidden="true" />
      </div>
        </section>
        {children}
      </div>
    </div>
  );
}
