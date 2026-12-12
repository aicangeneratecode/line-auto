import { recordContact } from "@/lib/contact-events";
import { Resend } from "resend";
import { COMPANY } from "@/lib/config/company";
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
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return reply("unavailable", 503);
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
    const images: Buffer[] = [];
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
        images.push(clean);
      } catch {
        return reply("invalid", 400);
      }
    }
    const caption = [
      "Line Auto · " + id.slice(0, 8),
      "Контакт: " + fields.contact,
      fields.name && "Имя: " + fields.name,
      fields.car && "Автомобиль: " + fields.car,
      fields.description && "Повреждение: " + fields.description,
    ]
      .filter(Boolean)
      .join("\n");
    dispatched = true;
    const { data: message, error } = await new Resend(apiKey).emails.send({
      from: process.env.ESTIMATE_FROM_EMAIL || "Line Auto <noreply@lineauto.rs>",
      to: [COMPANY.email],
      subject: "Line Auto · Заявка на оценку ремонта " + id.slice(0, 8),
      text: caption,
      attachments: images.map((content, index) => ({
        filename: `damage-${index + 1}.jpg`,
        content,
      })),
    }, { idempotencyKey: "estimate-" + id });
    if (error) {
      dispatched = false;
      return reply("delivery", 502);
    }
    if (!message?.id) throw Error("Unconfirmed email");
    receipts.set(key, { state: "sent", until: now + 3600000 });
    const locale = data.get("locale");
    recordContact("estimate_sent", locale === "ru" || locale === "sr" ? locale : "unknown");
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
