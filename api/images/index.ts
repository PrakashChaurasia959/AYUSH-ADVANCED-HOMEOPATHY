import { randomUUID } from "node:crypto";
import { put } from "@vercel/blob";
import type { VercelRequest, VercelResponse } from "../_lib/types.js";
import { isAdminConfigurationError, requireAdmin, setNoStore } from "../_lib/admin.js";
import { readCmsContent, writeCmsContent } from "../_lib/cms.js";
import {
  deleteUploadedImage,
  isKnownImageId,
  requireBlobToken,
  readOverrides,
  writeOverrides,
} from "../_lib/images.js";
import type { CmsImage, LocalizedText } from "../../src/data/cms.js";

export const config = { api: { bodyParser: false } };

const maxImageSize = 4 * 1024 * 1024;
const allowedTypes = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

async function readUpload(request: VercelRequest) {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of request) {
    const data = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += data.length;
    if (total > maxImageSize) throw new Error("Image must be 4 MB or smaller.");
    chunks.push(data);
  }
  return Buffer.concat(chunks, total);
}

function validImage(data: Buffer, contentType: string) {
  if (contentType === "image/jpeg") return data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
  if (contentType === "image/png") return data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (contentType === "image/webp") {
    return data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP";
  }
  return false;
}

function sendServerError(error: unknown, response: VercelResponse) {
  if (error instanceof Error && error.message === "Image must be 4 MB or smaller.") {
    return response.status(413).json({ error: error.message });
  }
  if (isAdminConfigurationError(error)) {
    return response.status(503).json({ error: "Persistent image storage is not configured on this server." });
  }
  console.error("Image storage request failed:", error);
  return response.status(500).json({ error: "Image storage could not complete the request." });
}

function validLocalizedText(value: unknown): value is LocalizedText {
  return Boolean(
    value
    && typeof value === "object"
    && !Array.isArray(value)
    && typeof (value as Record<string, unknown>).en === "string"
    && ((value as Record<string, string>).en.length <= 4000)
    && typeof (value as Record<string, unknown>).hi === "string"
    && ((value as Record<string, string>).hi.length <= 4000),
  );
}

function decodeMetadata(header: string | string[] | undefined) {
  if (typeof header !== "string" || header.length > 12_000) return null;
  try {
    const value: unknown = JSON.parse(decodeURIComponent(header));
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const metadata = value as Record<string, unknown>;
    if (!(metadata.id === undefined || (
      typeof metadata.id === "string" && /^[a-z0-9][a-z0-9_-]{0,63}$/.test(metadata.id)
    )) || typeof metadata.categoryId !== "string"
      || !/^[a-z0-9][a-z0-9_-]{0,63}$/.test(metadata.categoryId)
      || !Number.isSafeInteger(metadata.expectedRevision)
      || !validLocalizedText(metadata.title)
      || !(metadata.title as LocalizedText).en.trim()
      || !(metadata.title as LocalizedText).hi.trim()
      || !validLocalizedText(metadata.description)) {
      return null;
    }
    return {
      id: metadata.id as string | undefined,
      categoryId: metadata.categoryId,
      expectedRevision: metadata.expectedRevision as number,
      title: metadata.title,
      description: metadata.description,
    };
  } catch {
    return null;
  }
}

async function uploadManagedImage(
  request: VercelRequest,
  response: VercelResponse,
  contentType: string,
  extension: string,
) {
  const metadata = decodeMetadata(request.headers["x-cms-metadata"]);
  if (!metadata) return response.status(400).json({ error: "Image details are incomplete or invalid." });
  const content = await readCmsContent();
  if (metadata.expectedRevision !== content.revision) {
    return response.status(409).json({ error: "Website content changed. Reload the library before uploading." });
  }
  if (!content.categories.some((category) => category.id === metadata.categoryId)) {
    return response.status(400).json({ error: "Choose an existing image category." });
  }
  const previousImage = metadata.id
    ? content.images.find((image) => image.id === metadata.id)
    : undefined;
  if (metadata.id && !previousImage) {
    return response.status(404).json({ error: "The image no longer exists. Reload the library and try again." });
  }
  const token = requireBlobToken();
  const data = await readUpload(request);
  if (!data.length || !validImage(data, contentType)) {
    return response.status(400).json({ error: "The selected file is not a valid image." });
  }
  const id = previousImage?.id ?? randomUUID();
  const uploaded = await put(
    `ayush-homeopathy/uploads/${id}-${Date.now()}.${extension}`,
    data,
    { access: "public", token, contentType, addRandomSuffix: true },
  );
  const now = new Date().toISOString();
  const updatedImage: CmsImage = {
    id,
    title: metadata.title,
    description: metadata.description,
    categoryId: metadata.categoryId,
    source: previousImage?.source ?? "upload",
    blobUrl: uploaded.url,
    createdAt: previousImage?.createdAt ?? now,
    updatedAt: now,
    active: true,
  };
  const nextContent = {
    ...content,
    images: previousImage
      ? content.images.map((image) => image.id === id ? updatedImage : image)
      : [...content.images, updatedImage],
    revision: content.revision + 1,
    updatedAt: now,
  };
  try {
    await writeCmsContent(nextContent);
  } catch (error) {
    try {
      await deleteUploadedImage(uploaded.url);
    } catch (cleanupError) {
      console.error("Uncommitted image cleanup failed:", cleanupError);
    }
    throw error;
  }

  const oldUrl = previousImage?.blobUrl;
  let cleanupWarning: string | undefined;
  if (oldUrl && oldUrl !== uploaded.url) {
    try {
      await deleteUploadedImage(oldUrl);
    } catch (error) {
      console.error("Replaced image cleanup failed:", error);
      cleanupWarning = "The new image is live, but the older uploaded file could not be removed.";
    }
  }
  if (previousImage?.source === "original") {
    try {
      const overrides = await readOverrides();
      const previousOverride = overrides[id];
      if (previousOverride) {
        const nextOverrides = { ...overrides };
        delete nextOverrides[id];
        await writeOverrides(nextOverrides);
        if (previousOverride !== oldUrl) await deleteUploadedImage(previousOverride);
      }
    } catch (error) {
      console.error("Original image replacement cleanup failed:", error);
      cleanupWarning = "The new image is live, but an older replacement could not be removed.";
    }
  }

  return response.status(200).json({ id, url: uploaded.url, cleanupWarning });
}

export default async function handler(request: VercelRequest, response: VercelResponse) {
  setNoStore(response);
  if (request.method === "GET") {
    try {
      const [overrides, content] = await Promise.all([readOverrides(), readCmsContent()]);
      const managedOverrides = Object.fromEntries(
        content.images
          .filter((image) => image.source === "original" && image.blobUrl)
          .map(({ id, blobUrl }) => [id, blobUrl]),
      );
      const images = { ...overrides, ...managedOverrides };
      return response.status(200).json({ images });
    } catch (error) {
      return sendServerError(error, response);
    }
  }
  if (request.method !== "POST") {
    response.setHeader("Allow", "GET, POST");
    return response.status(405).json({ error: "Method not allowed." });
  }
  if (!requireAdmin(request, response)) return;
  const contentType = request.headers["content-type"]?.split(";")[0]?.trim().toLowerCase() ?? "";
  const extension = allowedTypes.get(contentType);
  if (!extension) {
    return response.status(415).json({ error: "Use a JPG, PNG or WEBP image." });
  }
  try {
    if (request.headers["x-cms-metadata"]) {
      return await uploadManagedImage(request, response, contentType, extension);
    }
    const slot = request.query.slot;
    if (typeof slot !== "string" || !isKnownImageId(slot)) {
      return response.status(400).json({ error: "Choose an image from the gallery." });
    }
    const token = requireBlobToken();
    const data = await readUpload(request);
    if (!data.length || !validImage(data, contentType)) {
      return response.status(400).json({ error: "The selected file is not a valid image." });
    }
    const previous = await readOverrides();
    const uploaded = await put(
      `ayush-homeopathy/${slot}-${Date.now()}.${extension}`,
      data,
      {
        access: "public",
        token,
        contentType,
        addRandomSuffix: true,
      },
    );
    try {
      await writeOverrides({ ...previous, [slot]: uploaded.url });
    } catch (error) {
      await deleteUploadedImage(uploaded.url);
      throw error;
    }
    let cleanupWarning: string | undefined;
    const previousUrl = previous[slot];
    if (previousUrl && previousUrl !== uploaded.url) {
      try {
        await deleteUploadedImage(previousUrl);
      } catch (error) {
        console.error("Replaced image cleanup failed:", error);
        cleanupWarning = "The new image is live, but the older uploaded file could not be removed.";
      }
    }
    return response.status(200).json({ url: uploaded.url, cleanupWarning });
  } catch (error) {
    if (error instanceof Error && error.message.includes("4 MB or smaller")) {
      return response.status(413).json({ error: error.message });
    }
    return sendServerError(error, response);
  }
}
