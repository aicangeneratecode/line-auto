import { useTranslations } from 'next-intl';
import { Plus } from 'lucide-react';

import styles from './faq.module.css';

export function FAQ() {
  const t = useTranslations('faq');
  const items = t.raw('items') as { id: string; question: string; answer: string }[];
  return (
    <section id="faq" data-section="faq" className="page-width section-pad faq-layout">
      <div>
        <p className="section-label">{t('badge')}</p>
        <h2 className="display-heading">{t('title')}</h2>
        <p className="intro">{t('subtitle')}</p>
      </div>
      <div className={`faq-items ${styles.items}`}>
        {items.map(item => (
          <details key={item.id} name="faq-answer">
            <summary>{item.question}<Plus size={19} aria-hidden="true" /></summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
