import { DomUtils, parseDocument } from "htmlparser2";

const channel = "Line_Auto_LimarLab";
const hasClass = (value: string | undefined, name: string) =>
  value?.split(/\s+/).includes(name) ?? false;

function mediaUrl(value?: string) {
  if (!value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" && /^(?:[a-z0-9-]+\.)*(?:telesco\.pe|telegram-cdn\.org|t\.me)$/.test(url.hostname) ? url.href : "";
  } catch { return ""; }
}

export function parseFeed(html: string) {
  const document = parseDocument(html);
  const posts = DomUtils.findAll(el => el.attribs["data-post"]?.startsWith(channel + "/"), document.children);
  if (!posts.length && !html.includes("tgme_channel_info")) throw new Error("Invalid Telegram response");
  const entries = posts.flatMap(el => {
    const post = Number(el.attribs["data-post"].split("/")[1]);
    if (!Number.isSafeInteger(post) || post < 1) return [];
    const body = DomUtils.findOne(e => hasClass(e.attribs.class, "tgme_widget_message_text"), el.children);
    const caption = body ? DomUtils.getText(body).trim() : "";
    if (/#безсайта(?![\p{L}\p{N}_])/iu.test(caption)) return [];
    const media = DomUtils.findAll(e => ["tgme_widget_message_photo_wrap", "tgme_widget_message_video_player"].some(c => hasClass(e.attribs.class, c)), el.children);
    const photos = media.flatMap((item, index) => {
      const video = hasClass(item.attribs.class, "tgme_widget_message_video_player");
      const thumb = video ? DomUtils.findOne(e => hasClass(e.attribs.class, "tgme_widget_message_video_thumb"), item.children) : item;
      const src = mediaUrl(thumb?.attribs.style?.match(/background-image:\s*url\(['"]?([^'")]+)/i)?.[1]);
      const player = video && DomUtils.findOne(e => e.name === "video" && !!e.attribs.src, item.children);
      const playback = player ? mediaUrl(player.attribs.src) : "";
      if (video ? !playback : !src) return [];
      const id = Number(item.attribs.href?.match(/\/(\d+)\?single/)?.[1] ?? post + index);
      return [{id, src, width: 900, height: 900, stage: null, caption: "", video, playback}];
    });
    if (!photos.length) return [];
    const title = caption.split("\n")[0].slice(0, 100);
    const description = caption.slice(title.length).trim();
    return [{ id: "telegram:" + post, post, href: "https://t.me/" + channel + "/" + post,
      title: {ru: title || "Работа мастерской", sr: title || "Rad iz radionice"},
      description: {ru: description, sr: description}, cover: photos[0].id, photos, live: true }];
  });
  const earlier = DomUtils.findOne(el => !!el.attribs["data-before"], document.children);
  const before = Number(earlier?.attribs["data-before"]);
  return { entries: entries.sort((a,b) => b.post-a.post), before: Number.isSafeInteger(before) && before > 0 ? before : null };
}
