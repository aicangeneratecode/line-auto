import sharp from "sharp";
import { createHash } from "node:crypto";
export const runtime = "nodejs";
export const maxDuration = 40;
const requests = new Map<string, { until: number; count: number }>();
const receipts = new Map<
  string,
  { until: number; state: "pending" | "sent" | "unknown" }
>();
const reply = (code: string, status: number) =>
  Response.json({ code }, { status, headers: { "Cache-Control": "no-store" } });
function prune<T extends { until: number }>(map: Map<string, T>, now: number) {
  for (const [key, v] of map) if (v.until <= now) map.delete(key);
}
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin) {
    let source: URL;
    try {
      source = new URL(origin);
    } catch {
      return reply("invalid", 403);
    }
    if (
      source.host !== req.headers.get("host") ||
      !["https:", "http:"].includes(source.protocol)
    )
      return reply("invalid", 403);
  }
  const id = req.headers.get("idempotency-key") || "";
  if (!/^[a-f0-9-]{36}$/i.test(id)) return reply("invalid", 400);
  const now = Date.now();
  prune(requests, now);
  prune(receipts, now);
  const address =
    req.headers.get("x-vercel-forwarded-for")?.split(",")[0] || "local";
  const key = createHash("sha256")
    .update(address + "|" + id)
    .digest("hex");
  const old = receipts.get(key);
  if (old) return reply(old.state, old.state === "sent" ? 200 : 409);
  const rate = requests.get(address) ?? { until: now + 600000, count: 0 };
  if (rate.count >= 5) return reply("rate", 429);
  rate.count++;
  requests.set(address, rate);
  const token = process.env.TELEGRAM_BOT_TOKEN,
    chat = process.env.TELEGRAM_LEADS_CHAT_ID;
  if (!token || !chat || !/^-[0-9]+$/.test(chat))
    return reply("unavailable", 503);
  if (
    !req.headers.get("content-type")?.startsWith("multipart/form-data") ||
    !req.body
  )
    return reply("invalid", 400);
  receipts.set(key, { state: "pending", until: now + 600000 });
  let dispatched = false;
  try {
    const reader = req.body.getReader();
    const chunks: Uint8Array<ArrayBuffer>[] = [];
    let bytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.length;
      if (bytes > 3600000) {
        await reader.cancel();
        return reply("size", 413);
      }
      chunks.push(new Uint8Array(value));
    }
    const data = await new Response(new Blob(chunks), {
      headers: { "Content-Type": req.headers.get("content-type")! },
    }).formData();
    const limits = { name: 80, contact: 120, car: 100, description: 560 };
    const fields: Record<string, string> = {};
    for (const [name, max] of Object.entries(limits)) {
      const val = data.get(name) ?? "";
      if (typeof val !== "string" || val.length > max)
        return reply("invalid", 400);
      fields[name] = val.trim();
    }
    if (!fields.contact || data.get("consent") !== "yes" || data.get("website"))
      return reply("invalid", 400);
    const files = data.getAll("photos");
    if (files.length > 5) return reply("invalid", 400);
    const images: Blob[] = [];
    for (const file of files) {
      if (
        typeof file === "string" ||
        file.type !== "image/jpeg" ||
        file.size > 700000 ||
        file.size === 0
      )
        return reply("invalid", 400);
      const input = Buffer.from(await file.arrayBuffer());
      if (input[0] !== 255 || input[1] !== 216) return reply("invalid", 400);
      try {
        const clean = await sharp(input, {
          limitInputPixels: 8000000,
          failOn: "error",
        })
          .rotate()
          .resize({
            width: 1800,
            height: 1800,
            fit: "inside",
            withoutEnlargement: true,
          })
          .jpeg({ quality: 87 })
          .toBuffer();
        images.push(new Blob([new Uint8Array(clean)], { type: "image/jpeg" }));
      } catch {
        return reply("invalid", 400);
      }
    }
    const api = "https://api.telegram.org/bot" + token + "/";
    const target = await fetch(api + "getChat", {
      method: "POST",
      body: new URLSearchParams({ chat_id: chat }),
      signal: AbortSignal.timeout(6000),
      cache: "no-store",
    });
    const dest = await target.json();
    if (
      !dest.ok ||
      String(dest.result?.id) !== chat ||
      !["group", "supergroup"].includes(dest.result.type) ||
      dest.result.username ||
      dest.result.active_usernames?.length
    )
      return reply("unavailable", 503);
    const caption = [
      "Line Auto · " + id.slice(0, 8),
      "Контакт: " + fields.contact,
      fields.name && "Имя: " + fields.name,
      fields.car && "Автомобиль: " + fields.car,
      fields.description && "Повреждение: " + fields.description,
    ]
      .filter(Boolean)
      .join("\n");
    const body = new FormData();
    body.set("chat_id", chat);
    body.set("protect_content", "true");
    let method = "sendMessage";
    if (images.length === 0) body.set("text", caption);
    else if (images.length === 1) {
      method = "sendPhoto";
      body.set("photo", images[0], "damage.jpg");
      body.set("caption", caption);
    } else {
      method = "sendMediaGroup";
      body.set(
        "media",
        JSON.stringify(
          images.map((image, i) => {
            body.set("photo" + i, image, "damage-" + (i + 1) + ".jpg");
            return {
              type: "photo",
              media: "attach://photo" + i,
              ...(i === 0 ? { caption } : {}),
            };
          }),
        ),
      );
    }
    dispatched = true;
    const response = await fetch(api + method, {
      method: "POST",
      body,
      signal: AbortSignal.timeout(20000),
      cache: "no-store",
    });
    const json = await response.json();
    if (json.ok === false) {
      dispatched = false;
      return reply("delivery", 502);
    }
    const messages: {
      message_id?: number;
      chat?: { id: number };
      photo?: unknown[];
    }[] = Array.isArray(json.result) ? json.result : [json.result];
    if (
      !response.ok ||
      !json.ok ||
      messages.length !== Math.max(1, images.length) ||
      !messages.every(
        (m) =>
          m?.message_id &&
          String(m.chat?.id) === chat &&
          (images.length === 0 || m.photo?.length),
      )
    )
      throw Error("Unconfirmed delivery");
    receipts.set(key, { state: "sent", until: now + 3600000 });
    return reply("sent", 200);
  } catch {
    if (dispatched) {
      receipts.set(key, { state: "unknown", until: now + 600000 });
      return reply("unknown", 502);
    }
    return reply("delivery", 502);
  } finally {
    if (receipts.get(key)?.state === "pending") receipts.delete(key);
  }
}
