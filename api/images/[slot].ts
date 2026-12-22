import type { VercelRequest, VercelResponse } from "../_lib/types.js";
import { isAdminConfigurationError, requireAdmin, setNoStore } from "../_lib/admin.js";
import { readCmsContent, writeCmsContent } from "../_lib/cms.js";
import {
  deleteUploadedImage,
  isKnownImageId,
  readOverrides,
  writeOverrides,
} from "../_lib/images.js";

export default async function handler(request: VercelRequest, response: VercelResponse) {
  setNoStore(response);
  if (request.method !== "DELETE") {
    response.setHeader("Allow", "DELETE");
    return response.status(405).json({ error: "Method not allowed." });
  }
  if (!requireAdmin(request, response)) return;

  const imageId = request.query.slot;
  if (typeof imageId !== "string" || (!isKnownImageId(imageId) && !/^[a-z0-9][a-z0-9_-]{0,63}$/.test(imageId))) {
    return response.status(400).json({ error: "Choose an image from the gallery." });
  }

  try {
    const [content, overrides] = await Promise.all([readCmsContent(), readOverrides()]);
    const image = content.images.find((item) => item.id === imageId);
    if (!image) return response.status(404).json({ error: "The image no longer exists." });

    if (image.source === "upload") {
      const defaultImages = {
        doctorPortraitId: "doctor-portrait",
        doctorFeatureImageId: "doctor-feature",
        approachImageId: "medicine-still-life",
        consultationImageId: "botanical-hero",
      };
      const now = new Date().toISOString();
      const nextContent = {
        ...content,
        settings: Object.fromEntries(
          Object.entries(content.settings).map(([key, value]) => [
            key,
            key in defaultImages && value === imageId
              ? defaultImages[key as keyof typeof defaultImages]
              : value,
          ]),
        ) as typeof content.settings,
        treatments: content.treatments.map((treatment) =>
          treatment.imageId === imageId ? { ...treatment, imageId: null } : treatment,
        ),
        images: content.images.filter((item) => item.id !== imageId),
        revision: content.revision + 1,
        updatedAt: now,
      };
      await writeCmsContent(nextContent);
      let cleanupWarning: string | undefined;
      if (image.blobUrl) {
        try {
          await deleteUploadedImage(image.blobUrl);
        } catch (error) {
          console.error("Deleted image cleanup failed:", error);
          cleanupWarning = "The image was removed from the website, but its stored file could not be deleted.";
        }
      }
      return response.status(200).json({ deleted: true, cleanupWarning });
    }

    const legacyOverride = overrides[imageId];
    const isUsed = content.treatments.some((treatment) => treatment.imageId === imageId)
      || [
        content.settings.doctorPortraitId,
        content.settings.doctorFeatureImageId,
        content.settings.approachImageId,
        content.settings.consultationImageId,
      ].includes(imageId);
    if (!image.blobUrl && !legacyOverride && isUsed) {
      return response.status(409).json({
        error: "Choose a different image in website settings and treatments before hiding this one.",
      });
    }
    const nextOverrides = { ...overrides };
    delete nextOverrides[imageId];
    if (legacyOverride) await writeOverrides(nextOverrides);

    const now = new Date().toISOString();
    const nextContent = {
      ...content,
      images: content.images.map((item) => item.id === imageId
        ? {
          ...item,
          blobUrl: undefined,
          active: Boolean(image.blobUrl || legacyOverride) ? item.active : false,
          updatedAt: now,
        }
        : item),
      revision: content.revision + 1,
      updatedAt: now,
    };
    await writeCmsContent(nextContent);

    let cleanupWarning: string | undefined;
    for (const oldUrl of new Set([image.blobUrl, legacyOverride].filter((url): url is string => Boolean(url)))) {
      try {
        await deleteUploadedImage(oldUrl);
      } catch (error) {
        console.error("Restored image cleanup failed:", error);
        cleanupWarning = "The original image is restored, but an older replacement file could not be deleted.";
      }
    }
    return response.status(200).json({
      deleted: false,
      restored: Boolean(image.blobUrl || legacyOverride),
      hidden: !image.blobUrl && !legacyOverride,
      cleanupWarning,
    });
  } catch (error) {
    if (isAdminConfigurationError(error)) {
      return response.status(503).json({ error: "Persistent image storage is not configured on this server." });
    }
    console.error("Image removal failed:", error);
    return response.status(500).json({ error: "Could not update the image library. Please try again." });
  }
}
