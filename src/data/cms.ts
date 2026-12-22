import { imageAssets } from "./images.js";

export type Language = "hi" | "en";

export type LocalizedText = {
  en: string;
  hi: string;
};

export type CmsCategory = {
  id: string;
  name: LocalizedText;
};

export type CmsImage = {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  categoryId: string;
  source: "original" | "upload";
  blobUrl?: string;
  src?: string;
  createdAt: string | null;
  updatedAt: string | null;
  active: boolean;
};

export type CmsTreatment = {
  id: string;
  title: LocalizedText;
  eyebrow: LocalizedText;
  description: LocalizedText;
  imageId: string | null;
  categoryId: string;
  tone: "sage" | "cream" | "rose";
  active: boolean;
};

export type CmsSettings = {
  websiteName: LocalizedText;
  doctorName: LocalizedText;
  qualifications: string;
  experience: string;
  introduction: LocalizedText;
  clinicName: string;
  clinicAddress: string;
  consultationTimings: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  instagram: string;
  facebook: string;
  youtube: string;
  defaultLanguage: Language;
  doctorPortraitId: string;
  doctorFeatureImageId: string;
  approachImageId: string;
  consultationImageId: string;
};

export type CmsContent = {
  version: 1;
  revision: number;
  updatedAt: string | null;
  settings: CmsSettings;
  categories: CmsCategory[];
  images: CmsImage[];
  treatments: CmsTreatment[];
};

const categoryById: Record<string, string> = {
  "Practice poster": "practice",
  Doctor: "doctor",
  "Promotional poster": "promotional",
  "Generated illustration": "illustrations",
};

const originalTitles: Record<string, LocalizedText> = {
  "brand-poster": { en: "Homeopathy overview", hi: "होम्योपैथी की जानकारी" },
  "doctor-feature": { en: "Meet Dr. Ayush", hi: "डॉ. आयुष से मिलें" },
  "doctor-profile": { en: "Care with Dr. Ayush", hi: "डॉ. आयुष के साथ देखभाल" },
  "doctor-portrait": { en: "Dr. Ayush portrait", hi: "डॉ. आयुष का चित्र" },
  "digestive-health": { en: "Digestive health", hi: "पाचन स्वास्थ्य" },
  "pcos-poster": { en: "PCOS care", hi: "PCOS से जुड़ी देखभाल" },
  "cycles-poster": { en: "Irregular periods", hi: "अनियमित माहवारी" },
  "care-poster": { en: "Personalised care", hi: "व्यक्तिगत परामर्श" },
  "hair-poster": { en: "Hair and scalp care", hi: "बाल एवं सिर की त्वचा की देखभाल" },
  "social-poster": { en: "Care and consultations", hi: "परामर्श एवं देखभाल" },
  "botanical-hero": { en: "Botanical garden", hi: "वनस्पति उद्यान" },
  "wellness-illustration": { en: "Women's wellness", hi: "महिला स्वास्थ्य" },
  "medicine-still-life": { en: "Homeopathic apothecary", hi: "होम्योपैथिक औषधियाँ" },
};

const originalDescriptions: Record<string, LocalizedText> = {
  "brand-poster": {
    en: "An overview of the homeopathic care and practice.",
    hi: "होम्योपैथिक परामर्श और क्लिनिक का परिचय।",
  },
  "doctor-feature": {
    en: "Dr. Ayush Yadav, BHMS, featured in the supplied practice poster.",
    hi: "क्लिनिक के उपलब्ध पोस्टर में डॉ. आयुष यादव, BHMS।",
  },
  "doctor-profile": {
    en: "A supplied portrait poster featuring Dr. Ayush Yadav.",
    hi: "डॉ. आयुष यादव का उपलब्ध पोर्ट्रेट पोस्टर।",
  },
  "doctor-portrait": {
    en: "A clean portrait crop of Dr. Ayush Yadav from the supplied practice image.",
    hi: "क्लिनिक की उपलब्ध तस्वीर से डॉ. आयुष यादव का पोर्ट्रेट।",
  },
  "digestive-health": {
    en: "Supplied educational poster about constipation and digestive health.",
    hi: "कब्ज़ और पाचन स्वास्थ्य पर उपलब्ध जानकारीपूर्ण पोस्टर।",
  },
  "pcos-poster": {
    en: "Supplied educational poster about PCOS-related concerns.",
    hi: "PCOS से जुड़ी चिंताओं पर उपलब्ध जानकारीपूर्ण पोस्टर।",
  },
  "cycles-poster": {
    en: "Supplied educational illustration about irregular periods.",
    hi: "अनियमित माहवारी पर उपलब्ध जानकारीपूर्ण चित्र।",
  },
  "care-poster": {
    en: "Supplied information poster about individualized consultations.",
    hi: "व्यक्तिगत परामर्श के बारे में उपलब्ध जानकारीपूर्ण पोस्टर।",
  },
  "hair-poster": {
    en: "Supplied educational poster about hair and scalp care.",
    hi: "बालों और सिर की त्वचा की देखभाल पर उपलब्ध पोस्टर।",
  },
  "social-poster": {
    en: "Supplied practice poster featuring contact and social details.",
    hi: "क्लिनिक की संपर्क और सोशल जानकारी वाला उपलब्ध पोस्टर।",
  },
  "botanical-hero": {
    en: "Original botanical artwork created for this website.",
    hi: "इस वेबसाइट के लिए बनाया गया वनस्पति चित्र।",
  },
  "wellness-illustration": {
    en: "Original women's wellness artwork created for this website.",
    hi: "इस वेबसाइट के लिए बनाया गया महिला स्वास्थ्य चित्र।",
  },
  "medicine-still-life": {
    en: "Original homeopathic medicine artwork created for this website.",
    hi: "इस वेबसाइट के लिए बनाया गया होम्योपैथिक औषधियों का चित्र।",
  },
};

const defaultCategories: CmsCategory[] = [
  { id: "practice", name: { en: "Practice", hi: "क्लिनिक" } },
  { id: "doctor", name: { en: "Doctor", hi: "डॉक्टर" } },
  { id: "promotional", name: { en: "Health information", hi: "स्वास्थ्य जानकारी" } },
  { id: "illustrations", name: { en: "Illustrations", hi: "चित्र" } },
];

const defaultImages: CmsImage[] = imageAssets.map((asset) => ({
  id: asset.id,
  title: originalTitles[asset.id] ?? { en: asset.title, hi: asset.title },
  description: originalDescriptions[asset.id] ?? { en: asset.description, hi: asset.description },
  categoryId: categoryById[asset.category] ?? "practice",
  source: "original",
  createdAt: null,
  updatedAt: null,
  active: true,
}));

const defaultTreatments: CmsTreatment[] = [
  {
    id: "pcos",
    title: { en: "PCOD / PCOS", hi: "PCOD / PCOS" },
    eyebrow: { en: "HORMONAL HEALTH", hi: "हार्मोन संबंधी स्वास्थ्य" },
    description: {
      en: "A private, unhurried conversation about cycle changes, PCOS-related concerns and the support you are looking for.",
      hi: "मासिक चक्र में बदलाव और PCOS से जुड़ी चिंताओं पर शांत, गोपनीय परामर्श।",
    },
    imageId: "pcos-poster",
    categoryId: "promotional",
    tone: "sage",
    active: true,
  },
  {
    id: "womens-health",
    title: { en: "Women's health", hi: "महिला स्वास्थ्य" },
    eyebrow: { en: "WOMEN'S WELLNESS", hi: "महिलाओं का स्वास्थ्य" },
    description: {
      en: "Thoughtful consultations for menstrual and hormonal health, with space to discuss what matters to you.",
      hi: "मासिक और हार्मोन संबंधी स्वास्थ्य पर आपकी ज़रूरतों के अनुसार परामर्श।",
    },
    imageId: "wellness-illustration",
    categoryId: "promotional",
    tone: "cream",
    active: true,
  },
  {
    id: "hair-fall",
    title: { en: "Hair fall", hi: "बाल झड़ना" },
    eyebrow: { en: "HAIR & SCALP", hi: "बाल एवं सिर की त्वचा" },
    description: {
      en: "Discuss changes in hair and scalp health and the personal factors that may be worth considering.",
      hi: "बालों और सिर की त्वचा में बदलाव तथा उनसे जुड़े व्यक्तिगत पहलुओं पर चर्चा।",
    },
    imageId: "hair-poster",
    categoryId: "promotional",
    tone: "rose",
    active: true,
  },
  {
    id: "fatty-liver",
    title: { en: "Fatty liver", hi: "फैटी लिवर" },
    eyebrow: { en: "LIVER HEALTH", hi: "लिवर स्वास्थ्य" },
    description: {
      en: "A conversation about your concerns and next steps, alongside appropriate medical assessment and follow-up.",
      hi: "उचित चिकित्सकीय जांच और फॉलो-अप के साथ चिंताओं और अगले कदमों पर चर्चा।",
    },
    imageId: "digestive-health",
    categoryId: "promotional",
    tone: "sage",
    active: true,
  },
  {
    id: "mental-wellness",
    title: { en: "Mental wellness", hi: "मानसिक स्वास्थ्य" },
    eyebrow: { en: "MIND & WELLBEING", hi: "मन एवं स्वास्थ्य" },
    description: {
      en: "A supportive space to discuss stress, rest and wellbeing. Urgent mental health needs deserve immediate professional care.",
      hi: "तनाव, आराम और स्वास्थ्य पर संवेदनशील बातचीत। तात्कालिक मानसिक स्वास्थ्य ज़रूरतों में तुरंत विशेषज्ञ सहायता लें।",
    },
    imageId: "cycles-poster",
    categoryId: "promotional",
    tone: "cream",
    active: true,
  },
  {
    id: "skin-problems",
    title: { en: "Skin concerns", hi: "त्वचा संबंधी चिंताएँ" },
    eyebrow: { en: "SKIN HEALTH", hi: "त्वचा स्वास्थ्य" },
    description: {
      en: "Talk through skin concerns and your health history with an individual consultation focused on your needs.",
      hi: "त्वचा संबंधी चिंताओं और स्वास्थ्य इतिहास पर आपकी ज़रूरतों के अनुरूप परामर्श।",
    },
    imageId: "care-poster",
    categoryId: "promotional",
    tone: "rose",
    active: true,
  },
  {
    id: "general-care",
    title: { en: "General care", hi: "सामान्य स्वास्थ्य" },
    eyebrow: { en: "EVERYDAY WELLBEING", hi: "रोज़मर्रा का स्वास्थ्य" },
    description: {
      en: "For general health questions and long-standing concerns, discuss your situation and suitable next steps.",
      hi: "सामान्य स्वास्थ्य प्रश्नों और पुरानी चिंताओं पर चर्चा कर उचित अगले कदम जानें।",
    },
    imageId: "medicine-still-life",
    categoryId: "practice",
    tone: "sage",
    active: true,
  },
];

export const DEFAULT_CMS_CONTENT: CmsContent = {
  version: 1,
  revision: 0,
  updatedAt: null,
  settings: {
    websiteName: { en: "AYUSH ADVANCED HOMEOPATHY", hi: "आयुष एडवांस्ड होम्योपैथी" },
    doctorName: { en: "Dr. Ayush Yadav", hi: "डॉ. आयुष यादव" },
    qualifications: "BHMS",
    experience: "",
    introduction: {
      en: "Consultations begin with listening. Share your concerns and discuss appropriate next steps.",
      hi: "परामर्श की शुरुआत आपकी बात सुनने से होती है। अपनी चिंताएँ साझा करें और उचित अगले कदमों पर चर्चा करें।",
    },
    clinicName: "Ayush Advanced Homeopathy",
    clinicAddress: "Agra, India",
    consultationTimings: "",
    phone: "+916203944688",
    whatsappNumber: "916203944688",
    email: "",
    instagram: "https://www.instagram.com/ayush.homeo/",
    facebook: "",
    youtube: "",
    defaultLanguage: "hi",
    doctorPortraitId: "doctor-portrait",
    doctorFeatureImageId: "doctor-feature",
    approachImageId: "medicine-still-life",
    consultationImageId: "botanical-hero",
  },
  categories: defaultCategories,
  images: defaultImages,
  treatments: defaultTreatments,
};
