import { parseFeed } from "@/lib/telegram-feed";

export async function GET(request: Request) {
  const before = new URL(request.url).searchParams.get("before");
  if (before !== null && !/^[1-9]\d{0,9}$/.test(before))
    return new Response(null, {status: 400});
  try {
    const url = "https://t.me/s/Line_Auto_LimarLab" + (before ? "?before=" + before : "");
    const response = await fetch(url, { signal: AbortSignal.timeout(8000), next: { revalidate: 120 } });
    if (!response.ok) throw new Error("Telegram unavailable");
    const feed = parseFeed(await response.text());
    return Response.json(feed, {headers: {"Cache-Control": "public, s-maxage=120, stale-while-revalidate=300"}});
  } catch {
    return new Response(null, {status: 503, headers: {"Cache-Control": "no-store"}});
  }
}
