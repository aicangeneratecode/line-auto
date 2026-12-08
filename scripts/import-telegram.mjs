import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash, randomUUID } from "node:crypto";
import sharp from "sharp";

const project = fileURLToPath(new URL("../", import.meta.url));
const [exportFile, selectionFile = "content/telegram-works.json", mode] =
  process.argv.slice(2);
if (!exportFile)
  throw new Error(
    "Usage: pnpm gallery:import /path/to/result.json [selection.json] [--list]",
  );
const json = async (file) => JSON.parse(await fs.readFile(file, "utf8"));
const selection = await json(selectionFile);
const data = await json(exportFile);
const channel = String(selection.channelId);
const chats = data.chats?.list ?? [data];
const chat = chats.find((item) => String(item.id) === channel);
if (!chat || !Array.isArray(chat.messages))
  throw new Error("The export does not contain the selected channel.");
const caption = (text) =>
  Array.isArray(text)
    ? text.map((x) => (typeof x === "string" ? x : (x.text ?? ""))).join("")
    : (text ?? "");
const messages = new Map(chat.messages.map((message) => [message.id, message]));
if (mode === "--list") {
  for (const m of messages.values()) {
    if (m.photo)
      console.log(
        [
          m.id,
          m.grouped_id ?? m.media_group_id ?? "—",
          caption(m.text),
          m.photo,
        ].join("\t"),
      );
  }
  process.exit(0);
}
const root = await fs.realpath(path.dirname(path.resolve(exportFile)));
const manifest = path.join(project, "content/gallery.json");
const gallery = await json(manifest);
const owners = new Map();
for (const work of gallery)
  for (const image of work.photos)
    owners.set(work.channelId + ":" + image.id, work.id);
const keys = new Set();
const updated = new Map(gallery.map((work) => [work.id, work]));
const out = path.join(project, "public/works", channel);
await fs.mkdir(out, { recursive: true });
for (const entry of selection.works) {
  const id = channel + ":" + entry.post;
  if (
    keys.has(id) ||
    !Number.isSafeInteger(entry.post) ||
    !entry.title.ru ||
    !entry.title.sr ||
    !entry.description.ru ||
    !entry.description.sr
  )
    throw new Error("Invalid work " + id);
  keys.add(id);
  const old = updated.get(id);
  const photos = [];
  for (const spec of entry.photos) {
    const key = channel + ":" + spec.id;
    if (
      !Number.isSafeInteger(spec.id) ||
      photos.some((p) => p.id === spec.id) ||
      (owners.has(key) && owners.get(key) !== id)
    )
      throw new Error("Duplicate photo " + key);
    owners.set(key, id);
    const message = messages.get(spec.id);
    const previous = old?.photos.find((p) => p.id === spec.id);
    if (!message?.photo) {
      if (!previous)
        throw new Error(
          "Export the photo for message " + spec.id + " before publishing",
        );
      photos.push({ ...previous, stage: spec.stage ?? null });
      continue;
    }
    const input = await fs.realpath(path.resolve(root, message.photo));
    if (!input.startsWith(root + path.sep))
      throw new Error("Photo outside Telegram export");
    const { data: bytes, info } = await sharp(input, {
      limitInputPixels: 60000000,
    })
      .rotate()
      .resize({
        width: 1600,
        height: 1600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 84 })
      .toBuffer({ resolveWithObject: true });
    const digest = createHash("sha256")
      .update(bytes)
      .digest("hex")
      .slice(0, 12);
    const filename = spec.id + "-" + digest + ".webp";
    const dest = path.join(out, filename);
    try {
      await fs.writeFile(dest, bytes, { flag: "wx" });
    } catch (err) {
      if (err.code !== "EEXIST") throw err;
    }
    photos.push({
      id: spec.id,
      src: "/works/" + channel + "/" + filename,
      width: info.width,
      height: info.height,
      stage: spec.stage ?? null,
      caption: caption(message.text),
    });
  }
  if (!photos.some((p) => p.id === entry.cover) || photos.length === 0)
    throw new Error("Missing cover for " + id);
  updated.set(id, {
    id,
    channelId: channel,
    post: entry.post,
    services: entry.services ?? updated.get(id)?.services ?? [],
    href: "https://t.me/" + selection.username + "/" + entry.post,
    title: entry.title,
    description: entry.description,
    cover: entry.cover,
    photos,
  });
}
const next = [...updated.values()];
const temporary = manifest + "." + randomUUID();
await fs.writeFile(temporary, JSON.stringify(next, null, 2) + "\n");
await fs.rename(temporary, manifest);
console.log(
  next.length +
    " works, " +
    next.reduce((sum, w) => sum + w.photos.length, 0) +
    " photographs",
);
