'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import Image from 'next/image';

const manual = '(prefers-reduced-motion: reduce), (max-height: 480px)';
const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function PaintScene() {
  const sr = useLocale() === 'sr';
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [finished, setFinished] = useState(false);

  const render = (value: number) => {
    frame.current?.style.setProperty('--coat', String(value));
    setFinished(value >= 0.5);
  };

  useEffect(() => {
    const preference = matchMedia(manual);
    let pending = 0;
    const update = () => {
      pending = 0;
      if (preference.matches || !section.current || !frame.current) return;
      const bounds = section.current.getBoundingClientRect();
      const length = bounds.height - frame.current.offsetHeight;
      if (length > 0) render(clamp(-bounds.top / length));
    };
    const schedule = () => { if (!pending) pending = requestAnimationFrame(update); };
    schedule();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    preference.addEventListener('change', schedule);
    return () => {
      cancelAnimationFrame(pending);
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
      preference.removeEventListener('change', schedule);
    };
  }, []);

  const select = (value: number) => {
    render(value);
    if (!matchMedia(manual).matches && section.current && frame.current) {
      const top = scrollY + section.current.getBoundingClientRect().top;
      scrollTo({ top: top + value * (section.current.offsetHeight - frame.current.offsetHeight), behavior: 'instant' });
    }
  };
  const titles = sr ? ['Sivi', 'Ljubičasti'] : ['Серый', 'Фиолетовый'];
  const finishes = sr ? ['prajmer.', 'metalik.'] : ['грунт.', 'металлик.'];
  const labels = sr ? ['Priprema', 'Boja i lak'] : ['Подготовка', 'Краска и лак'];
  const label = sr ? 'Farbanje branika' : 'Окраска бампера';
  return (
    <section id="paint" className="coat-track" ref={section} aria-label={label}>
      <div className="coat-frame" ref={frame}>
        <Image fill unoptimized sizes="100vw" src="/paint-scene/primer.webp" alt="" />
        <Image fill unoptimized sizes="100vw" className="coat-finish" src="/paint-scene/gloss.webp" alt="" />
        <div className="coat-content page-width">
          <p className="section-label">{label}</p>
          <h2 className="display-heading">{titles[Number(finished)]} <em>{finishes[Number(finished)]}</em></h2>
          <div className="coat-switch" role="group" aria-label={label}>
            {labels.map((text, index) => <button key={text} type="button" aria-pressed={finished === Boolean(index)} onClick={() => select(index)}>{text}</button>)}
          </div>
        </div>
        <div className="coat-progress" aria-hidden="true" />
      </div>
    </section>
  );
}
