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
  const manualChoice = useRef(false);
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
      if (manualChoice.current || preference.matches || !section.current || !frame.current) return;
      const bounds = section.current.getBoundingClientRect();
      render(clamp((innerHeight * 0.75 - bounds.top) / Math.max(1, bounds.height * 0.75)));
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
    manualChoice.current = true;
    render(value);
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
        <div className="coat-content">
          <a className="section-label" href={`/${sr ? "sr" : "ru"}/services/farbanje`}>{label} ↗</a>
          <h3 className="display-heading">{titles[Number(finished)]} <em>{finishes[Number(finished)]}</em></h3>
          <div className="coat-switch" role="group" aria-label={label}>
            {labels.map((text, index) => <button key={text} type="button" aria-pressed={finished === Boolean(index)} onClick={() => select(index)}>{text}</button>)}
          </div>
        </div>
        <div className="coat-progress" aria-hidden="true" />
      </div>
    </section>
  );
}
