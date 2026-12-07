import { useTranslations } from "next-intl";
export function Videos() {
  const t = useTranslations("videos");
  const videos = t.raw("items") as { title: string; src: string }[];
  return (
    <div className="archive-videos">
      {videos.map((v) => (
        <figure key={v.src}>
          <video src={v.src} controls playsInline preload="none" />
          <figcaption>{v.title}</figcaption>
        </figure>
      ))}
    </div>
  );
}
