import type { VercelRequest, VercelResponse } from "../_lib/types.js";
import { isAdminConfigurationError, requireAdmin, setNoStore } from "../_lib/admin.js";
import { deleteUploadedImage, isKnownImageId, readOverrides, writeOverrides } from "../_lib/images.js";

export default async function handler(request: VercelRequest, response: VercelResponse) {
  setNoStore(response);
  if (request.method !== "DELETE") {
    response.setHeader("Allow", "DELETE");
    return response.status(405).json({ error: "Method not allowed." });
  }
  if (!requireAdmin(request, response)) return;
  const slot = request.query.slot;
  if (typeof slot !== "string" || !isKnownImageId(slot)) {
    return response.status(400).json({ error: "Choose a valid image to restore." });
  }
  try {
    const previous = await readOverrides();
    const previousUrl = previous[slot];
    const next = { ...previous };
    delete next[slot];
    await writeOverrides(next);
    let cleanupWarning: string | undefined;
    if (previousUrl) {
      try {
        await deleteUploadedImage(previousUrl);
      } catch (error) {
        console.error("Removed image cleanup failed:", error);
        cleanupWarning = "The original image is restored, but the uploaded file could not be removed.";
      }
    }
    return response.status(200).json({ restored: true, cleanupWarning });
  } catch (error) {
    if (isAdminConfigurationError(error)) {
      return response.status(503).json({ error: "Persistent image storage is not configured on this server." });
    }
    console.error("Image restore failed:", error);
    return response.status(500).json({ error: "The original image could not be restored." });
  }
}
