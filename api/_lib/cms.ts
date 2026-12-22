import { list, put } from "@vercel/blob";
import {
  DEFAULT_CMS_CONTENT,
  type CmsCategory,
  type CmsContent,
  type CmsImage,
  type CmsSettings,
  type CmsTreatment,
  type LocalizedText,
} from "../../src/data/cms.js";
import { defaultImageUrls } from "../../src/data/images.js";

const contentPath = "ayush-homeopathy/cms/content-v1.json";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function isLocalizedText(value: unknown): value is LocalizedText {
  return isRecord(value)
    && typeof value.en === "string"
    && value.en.length <= 4000
    && typeof value.hi === "string"
    && value.hi.length <= 4000;
}

function validId(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9][a-z0-9_-]{0,63}$/.test(value);
}

function parseCategory(value: unknown): CmsCategory | null {
  if (!isRecord(value) || !validId(value.id) || !isLocalizedText(value.name)) return null;
  return { id: value.id, name: value.name };
}

function parseImage(value: unknown): CmsImage | null {
  if (!isRecord(value)
    || !validId(value.id)
    || !isLocalizedText(value.title)
    || !isLocalizedText(value.description)
    || !validId(value.categoryId)
    || (value.source !== "original" && value.source !== "upload")
    || typeof value.active !== "boolean"
    || !(value.createdAt === null || typeof value.createdAt === "string")
    || !(value.updatedAt === null || typeof value.updatedAt === "string")) {
    return null;
  }
  const isBlobUrl = typeof value.blobUrl === "string"
    && /^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\//.test(value.blobUrl);
  if ((value.source === "upload" && !isBlobUrl)
    || (value.blobUrl !== undefined && !isBlobUrl)) {
    return null;
  }
  const image: CmsImage = {
    id: value.id,
    title: value.title,
    description: value.description,
    categoryId: value.categoryId,
    source: value.source,
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
    active: value.active,
  };
  if (isBlobUrl) image.blobUrl = value.blobUrl as string;
  return image;
}

function parseTreatment(value: unknown): CmsTreatment | null {
  if (!isRecord(value)
    || !validId(value.id)
    || !isLocalizedText(value.title)
    || !isLocalizedText(value.eyebrow)
    || !isLocalizedText(value.description)
    || !(value.imageId === null || validId(value.imageId))
    || !validId(value.categoryId)
    || !["sage", "cream", "rose"].includes(String(value.tone))
    || typeof value.active !== "boolean") {
    return null;
  }
  return {
    id: value.id,
    title: value.title,
    eyebrow: value.eyebrow,
    description: value.description,
    imageId: value.imageId,
    categoryId: value.categoryId,
    tone: value.tone as CmsTreatment["tone"],
    active: value.active,
  };
}

function parseSettings(value: unknown): CmsSettings | null {
  if (!isRecord(value)
    || !isLocalizedText(value.websiteName)
    || !isLocalizedText(value.doctorName)
    || typeof value.qualifications !== "string"
    || typeof value.experience !== "string"
    || !isLocalizedText(value.introduction)
    || typeof value.clinicName !== "string"
    || typeof value.clinicAddress !== "string"
    || typeof value.consultationTimings !== "string"
    || typeof value.phone !== "string"
    || typeof value.whatsappNumber !== "string"
    || typeof value.email !== "string"
    || typeof value.instagram !== "string"
    || typeof value.facebook !== "string"
    || typeof value.youtube !== "string"
    || (value.defaultLanguage !== "hi" && value.defaultLanguage !== "en")
    || !validId(value.doctorPortraitId)
    || !validId(value.doctorFeatureImageId)
    || !validId(value.approachImageId)
    || !validId(value.consultationImageId)) {
    return null;
  }
  const textFields = [
    value.qualifications,
    value.experience,
    value.clinicName,
    value.clinicAddress,
    value.consultationTimings,
    value.phone,
    value.whatsappNumber,
    value.email,
    value.instagram,
    value.facebook,
    value.youtube,
  ];
  if (textFields.some((field) => field.length > 500)
    || !value.websiteName.en.trim()
    || !value.websiteName.hi.trim()
    || value.doctorName.en.length > 500
    || value.doctorName.hi.length > 500
    || !value.doctorName.en.trim()
    || !value.doctorName.hi.trim()) return null;
  return value as CmsSettings;
}

export function parseCmsContent(value: unknown): CmsContent | null {
  if (!isRecord(value)
    || value.version !== 1
    || !Number.isSafeInteger(value.revision)
    || (value.updatedAt !== null && typeof value.updatedAt !== "string")
    || !Array.isArray(value.categories)
    || !Array.isArray(value.images)
    || !Array.isArray(value.treatments)) {
    return null;
  }
  const settings = parseSettings(value.settings);
  const categories = value.categories.map(parseCategory);
  const images = value.images.map(parseImage);
  const treatments = value.treatments.map(parseTreatment);
  if (!settings
    || categories.some((item) => item === null)
    || images.some((item) => item === null)
    || treatments.some((item) => item === null)) {
    return null;
  }
  const parsedCategories = categories as CmsCategory[];
  const parsedImages = images as CmsImage[];
  const parsedTreatments = treatments as CmsTreatment[];
  const categoryIds = new Set(parsedCategories.map(({ id }) => id));
  const imageIds = new Set(parsedImages.map(({ id }) => id));
  const activeTreatmentIsComplete = parsedTreatments.every((treatment) =>
    !treatment.active || [
      treatment.title.en,
      treatment.title.hi,
      treatment.eyebrow.en,
      treatment.eyebrow.hi,
      treatment.description.en,
      treatment.description.hi,
    ].every((text) => text.trim().length > 0),
  );
  const imageIsUsed = (id: string) =>
    parsedTreatments.some((treatment) => treatment.imageId === id)
    || [
      settings.doctorPortraitId,
      settings.doctorFeatureImageId,
      settings.approachImageId,
      settings.consultationImageId,
    ].includes(id);
  if (!parsedCategories.length
    || categoryIds.size !== parsedCategories.length
    || imageIds.size !== parsedImages.length
    || parsedCategories.some((category) => !category.name.en.trim() || !category.name.hi.trim())
    || parsedImages.some((image) => !image.title.en.trim() || !image.title.hi.trim())
    || parsedImages.some((image) => !image.active && imageIsUsed(image.id))
    || !activeTreatmentIsComplete
    || parsedImages.some((image) => !categoryIds.has(image.categoryId))
    || parsedTreatments.some((treatment) =>
      !categoryIds.has(treatment.categoryId)
      || (treatment.imageId !== null && !imageIds.has(treatment.imageId)))
    || [settings.doctorPortraitId, settings.doctorFeatureImageId, settings.approachImageId, settings.consultationImageId]
      .some((id) => !imageIds.has(id))) {
    return null;
  }
  return {
    version: 1,
    revision: value.revision as number,
    updatedAt: value.updatedAt as string | null,
    settings,
    categories: parsedCategories,
    images: parsedImages,
    treatments: parsedTreatments,
  };
}

function withNewOriginalImages(content: CmsContent): CmsContent {
  const savedById = new Map(content.images.map((image) => [image.id, image]));
  const mergedImages = DEFAULT_CMS_CONTENT.images.map((original) => {
    const saved = savedById.get(original.id);
    if (!saved) return original;
    savedById.delete(original.id);
    return { ...original, ...saved, source: "original" as const };
  });
  mergedImages.push(...savedById.values());
  return {
    ...content,
    settings: { ...DEFAULT_CMS_CONTENT.settings, ...content.settings },
    images: mergedImages,
  };
}

function cloneDefaults(): CmsContent {
  return JSON.parse(JSON.stringify(DEFAULT_CMS_CONTENT)) as CmsContent;
}

export async function readCmsContent(): Promise<CmsContent> {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) return cloneDefaults();
  const { blobs } = await list({ prefix: contentPath, limit: 1, token });
  const blob = blobs.find((item) => item.pathname === contentPath);
  if (!blob) return cloneDefaults();
  const response = await fetch(blob.url, { cache: "no-store" });
  if (!response.ok) throw new Error(`CMS content could not be read (${response.status}).`);
  const saved = parseCmsContent(await response.json());
  if (!saved) throw new Error("The saved CMS content has an invalid format.");
  return withNewOriginalImages(saved);
}

export function hydrateCmsContent(content: CmsContent, overrides: Record<string, string>) {
  return {
    ...content,
    images: content.images.map((image) => ({
      ...image,
      src: image.source === "original"
        ? image.blobUrl ?? overrides[image.id] ?? defaultImageUrls[image.id] ?? ""
        : image.blobUrl ?? "",
    })),
  };
}

export async function writeCmsContent(content: CmsContent) {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) throw new Error("BLOB_READ_WRITE_TOKEN is not configured.");
  const persisted = {
    ...content,
    images: content.images.map(({ src: _src, ...image }) => image),
  };
  await put(contentPath, JSON.stringify(persisted), {
    access: "public",
    token,
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 0,
  });
}
