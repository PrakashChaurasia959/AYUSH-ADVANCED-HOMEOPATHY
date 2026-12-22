import { put } from "@vercel/blob";
import type { VercelRequest, VercelResponse } from "../_lib/types.js";
import { isAdminConfigurationError, requireAdmin, setNoStore } from "../_lib/admin.js";
import {
  deleteUploadedImage,
  isKnownImageId,
  requireBlobToken,
  readOverrides,
  writeOverrides,
} from "../_lib/images.js";

export const config = { api: { bodyParser: false } };

const maxImageSize = 8 * 1024 * 1024;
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
    if (total > maxImageSize) throw new Error("Image must be 8 MB or smaller.");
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
  if (isAdminConfigurationError(error)) {
    return response.status(503).json({ error: "Persistent image storage is not configured on this server." });
  }
  console.error("Image storage request failed:", error);
  return response.status(500).json({ error: "Image storage could not complete the request." });
}

export default async function handler(request: VercelRequest, response: VercelResponse) {
  setNoStore(response);
  if (request.method === "GET") {
    try {
      const images = await readOverrides();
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
  const slot = request.query.slot;
  if (typeof slot !== "string" || !isKnownImageId(slot)) {
    return response.status(400).json({ error: "Choose an image from the gallery." });
  }
  const contentType = request.headers["content-type"]?.split(";")[0]?.trim().toLowerCase() ?? "";
  const extension = allowedTypes.get(contentType);
  if (!extension) {
    return response.status(415).json({ error: "Use a JPG, PNG or WEBP image." });
  }
  try {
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
    if (error instanceof Error && error.message.includes("8 MB or smaller")) {
      return response.status(413).json({ error: error.message });
    }
    return sendServerError(error, response);
  }
}
