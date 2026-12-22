import { del, list, put } from "@vercel/blob";
import { imageAssets } from "../../src/data/images.js";

const catalogPath = "ayush-homeopathy/image-overrides.json";
const defaultUrls = Object.fromEntries(imageAssets.map(({ id, src }) => [id, src]));
const allowedIds = new Set(Object.keys(defaultUrls));

export type ImageOverrides = Record<string, string>;

export function requireBlobToken() {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) throw new Error("BLOB_READ_WRITE_TOKEN is not configured.");
  return token;
}

function blobToken() {
  return requireBlobToken();
}

export function isKnownImageId(id: string) {
  return allowedIds.has(id);
}

export async function readOverrides(): Promise<ImageOverrides> {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) return {};
  const catalog = await list({ prefix: catalogPath, limit: 1, token });
  const blob = catalog.blobs.find((item) => item.pathname === catalogPath);
  if (!blob) return {};
  const response = await fetch(blob.url, { cache: "no-store" });
  if (!response.ok) throw new Error(`Image catalog could not be read (${response.status}).`);
  const parsed: unknown = await response.json();
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Image catalog has an invalid format.");
  }
  const overrides: ImageOverrides = {};
  for (const [id, url] of Object.entries(parsed)) {
    if (allowedIds.has(id) && typeof url === "string" && url.startsWith("https://")) {
      overrides[id] = url;
    }
  }
  return overrides;
}

export async function writeOverrides(overrides: ImageOverrides) {
  await put(catalogPath, JSON.stringify(overrides), {
    access: "public",
    token: blobToken(),
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 0,
  });
}

export async function deleteUploadedImage(url: string) {
  if (!/^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\//.test(url)) return;
  await del(url, { token: blobToken() });
}

export { defaultUrls };
