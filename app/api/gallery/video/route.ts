import { parseFeed } from "@/lib/telegram-feed";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const post = Number(query.get("post"));
  const media = Number(query.get("media"));
  if (![post, media].every(n => Number.isSafeInteger(n) && n > 0 && n < 2147483647))
    return new Response(null, { status: 400 });
  try {
    // Fetch the album containing this message again to renew signed media URLs.
    const response = await fetch("https://t.me/s/Line_Auto_LimarLab?before=" + (media + 1), {
      cache: "no-store", signal: AbortSignal.timeout(7000)
    });
    if (response.ok) {
      const album = parseFeed(await response.text()).entries.find(entry => entry.post === post);
      const clip = album?.photos.find(item => item.id === media);
      if (clip?.playback) return Response.json({src: clip.playback}, {headers: {"Cache-Control": "no-store"}});
    }
  } catch { /* The player offers the original publication if Telegram is unavailable. */ }
  return new Response(null, { status: 404, headers: {"Cache-Control": "no-store"} });
}
