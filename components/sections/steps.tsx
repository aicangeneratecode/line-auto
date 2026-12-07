import Image from 'next/image';
import { useTranslations } from 'next-intl';

export function Steps() {
  const t = useTranslations('steps');
  const steps = t.raw('items') as { id: string; title: string; description: string }[];

  return (
    <ol className="workshop-steps">
      {steps.map((step, index) => (
        <li key={step.id}>
          <Image src={`/images/step-${index + 1}.webp`} alt="" width={480} height={300}
            sizes="(max-width:720px) 28vw, 180px" />
          <div>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
