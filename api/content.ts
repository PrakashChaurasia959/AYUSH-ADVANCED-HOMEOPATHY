import type { VercelRequest, VercelResponse } from "./_lib/types.js";
import {
  hydrateCmsContent,
  parseCmsContent,
  readCmsContent,
  writeCmsContent,
} from "./_lib/cms.js";
import { isAdminConfigurationError, requireAdmin, setNoStore } from "./_lib/admin.js";
import { readOverrides } from "./_lib/images.js";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function validPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  return /^\+?[0-9 ()-]{7,20}$/.test(value) && digits.length >= 7 && digits.length <= 15;
}

function validWhatsappNumber(value: string) {
  return /^[0-9]{8,15}$/.test(value);
}

function validEmail(value: string) {
  return value === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validSocialUrl(value: string) {
  if (!value) return true;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export default async function handler(request: VercelRequest, response: VercelResponse) {
  setNoStore(response);
  if (request.method === "GET") {
    try {
      const [content, overrides] = await Promise.all([readCmsContent(), readOverrides()]);
      return response.status(200).json({ content: hydrateCmsContent(content, overrides) });
    } catch (error) {
      console.error("CMS content read failed:", error);
      return response.status(500).json({ error: "Website content could not be loaded." });
    }
  }

  if (request.method !== "PUT") {
    response.setHeader("Allow", "GET, PUT");
    return response.status(405).json({ error: "Method not allowed." });
  }
  if (!requireAdmin(request, response)) return;

  const body = isRecord(request.body) ? request.body : {};
  const expectedRevision = body.expectedRevision;
  const submitted = parseCmsContent(body.content);
  if (!Number.isSafeInteger(expectedRevision) || !submitted) {
    return response.status(400).json({ error: "The submitted website content is invalid." });
  }
  const { settings } = submitted;
  if (!validPhone(settings.phone)
    || !validWhatsappNumber(settings.whatsappNumber)
    || !validEmail(settings.email)
    || ![settings.instagram, settings.facebook, settings.youtube].every(validSocialUrl)) {
    return response.status(400).json({ error: "Check the contact details and secure social-media links." });
  }

  try {
    const current = await readCmsContent();
    if (expectedRevision !== current.revision) {
      return response.status(409).json({
        error: "Website content changed in another session. Reload the latest version before saving.",
        revision: current.revision,
      });
    }
    const next = {
      ...submitted,
      revision: current.revision + 1,
      updatedAt: new Date().toISOString(),
    };
    await writeCmsContent(next);
    const overrides = await readOverrides();
    return response.status(200).json({ content: hydrateCmsContent(next, overrides) });
  } catch (error) {
    if (isAdminConfigurationError(error)) {
      return response.status(503).json({ error: "Persistent CMS storage is not configured on this server." });
    }
    console.error("CMS content save failed:", error);
    return response.status(500).json({ error: "Website content could not be saved." });
  }
}
