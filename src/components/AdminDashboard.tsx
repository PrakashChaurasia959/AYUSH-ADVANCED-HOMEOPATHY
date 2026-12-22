import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  CircleHelp,
  FolderPlus,
  ImagePlus,
  Images,
  Languages,
  Leaf,
  LoaderCircle,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { defaultImageUrls } from "../data/images";
import {
  type CmsCategory,
  type CmsContent,
  type CmsImage,
  type CmsTreatment,
  type Language,
  type LocalizedText,
} from "../data/cms";

type Props = {
  path: "/admin" | "/admin/login";
  onNavigate: (path: "/" | "/admin" | "/admin/login", replace?: boolean) => void;
};

type UploadDraft = {
  file: File;
  imageId?: string;
  title: LocalizedText;
  description: LocalizedText;
  categoryId: string;
  preview: string;
};

const translations = {
  en: {
    back: "Back to the website",
    privateLibrary: "PRIVATE IMAGE & CONTENT STUDIO",
    welcome: "Welcome back.",
    signInHint: "Sign in to manage your website content and image library.",
    mobile: "Admin mobile number",
    password: "Password",
    signIn: "Sign in securely",
    privateOnly: "Private, authenticated admin access",
    studio: "CONTENT STUDIO",
    workspace: "Private workspace",
    signOut: "Sign out",
    dashboard: "Manage your website.",
    dashboardHint: "Update photographs, treatments, categories and clinic information. Saved changes appear on the public website.",
    images: "Images",
    categories: "Categories",
    treatments: "Treatments",
    settings: "Site & doctor",
    addImage: "Add new image",
    search: "Search images",
    allCategories: "All categories",
    active: "Visible",
    hidden: "Hidden",
    original: "Supplied original",
    uploaded: "Cloud upload",
    titleEn: "Title (English)",
    titleHi: "Title (Hindi)",
    descEn: "Description (English)",
    descHi: "Description (Hindi)",
    category: "Category",
    editDetails: "Save details",
    replace: "Replace image",
    delete: "Delete image",
    hide: "Hide from website",
    restore: "Restore original",
    noImages: "No images match these filters.",
    uploadTitle: "Prepare image",
    chooseCategory: "Choose a category",
    uploadNow: "Upload to website",
    cancel: "Cancel",
    drop: "Drop an image here or choose a file",
    fileTypes: "JPG, PNG or WEBP · maximum 4 MB",
    progress: "Uploading",
    categoryNameEn: "Category name (English)",
    categoryNameHi: "Category name (Hindi)",
    addCategory: "Add category",
    usedCategory: "In use",
    deleteCategory: "Delete category",
    addTreatment: "Add treatment",
    eyebrowEn: "Section label (English)",
    eyebrowHi: "Section label (Hindi)",
    tone: "Card colour",
    image: "Treatment image",
    noImage: "No image",
    saveTreatment: "Save treatment",
    deleteTreatment: "Delete treatment",
    publicTitle: "Website name",
    doctorName: "Doctor name",
    qualifications: "Qualifications",
    experience: "Experience (only if verified)",
    introductionEn: "Doctor introduction (English)",
    introductionHi: "Doctor introduction (Hindi)",
    clinicName: "Clinic name",
    clinicAddress: "Clinic address",
    timings: "Consultation timings",
    phone: "Clinic phone",
    whatsapp: "WhatsApp number (country code, digits only)",
    email: "Email address",
    instagram: "Instagram URL",
    facebook: "Facebook URL",
    youtube: "YouTube URL",
    defaultLanguage: "Default website language",
    portrait: "Doctor portrait",
    featureImage: "Doctor profile image",
    approachImage: "Approach section image",
    consultationImage: "Consultation section image",
    saveSettings: "Save website settings",
    saved: "Changes saved successfully.",
    imageSaved: "Image details saved. The public website is updated.",
    uploadSaved: "Image uploaded and published.",
    imageRemoved: "Image removed from the public website.",
    originalSafe: "Supplied original files are kept safely as restore points.",
    onlyAuthorized: "Changes are saved to private, persistent cloud storage.",
    saveError: "Could not save your changes.",
    confirmDelete: "Are you sure you want to delete this image? This cannot be undone.",
    confirmHide: "Hide this original image from the public gallery? The supplied file will remain safe.",
    confirmDeleteCategory: "Delete this category?",
    confirmDeleteTreatment: "Delete this treatment?",
    emptyTreatments: "No treatment cards yet. Add one to the public website.",
    emptyCategories: "No categories yet.",
    loadError: "Could not load the saved website content.",
    dragHint: "You can also drop an image here.",
    language: "Language",
    reloadLatest: "Reload the latest version",
    currentContact: "WhatsApp uses this saved public number. Keep the country code and use digits only.",
    originalNotice: "Original image files can be hidden but are never permanently deleted.",
    optional: "Optional",
  },
  hi: {
    back: "वेबसाइट पर वापस जाएँ",
    privateLibrary: "निजी चित्र एवं वेबसाइट स्टूडियो",
    welcome: "वापसी पर स्वागत है।",
    signInHint: "वेबसाइट की सामग्री और चित्र लाइब्रेरी प्रबंधित करने के लिए साइन इन करें।",
    mobile: "एडमिन मोबाइल नंबर",
    password: "पासवर्ड",
    signIn: "सुरक्षित रूप से साइन इन करें",
    privateOnly: "निजी और प्रमाणित एडमिन प्रवेश",
    studio: "कंटेंट स्टूडियो",
    workspace: "निजी कार्यक्षेत्र",
    signOut: "साइन आउट",
    dashboard: "अपनी वेबसाइट प्रबंधित करें।",
    dashboardHint: "तस्वीरें, उपचार विषय, श्रेणियाँ और क्लिनिक जानकारी अपडेट करें। सहेजे गए बदलाव सार्वजनिक वेबसाइट पर दिखते हैं।",
    images: "चित्र",
    categories: "श्रेणियाँ",
    treatments: "उपचार विषय",
    settings: "साइट और डॉक्टर",
    addImage: "नया चित्र जोड़ें",
    search: "चित्र खोजें",
    allCategories: "सभी श्रेणियाँ",
    active: "दिख रहा है",
    hidden: "छिपा हुआ",
    original: "मूल प्रोजेक्ट चित्र",
    uploaded: "क्लाउड अपलोड",
    titleEn: "शीर्षक (अंग्रेज़ी)",
    titleHi: "शीर्षक (हिंदी)",
    descEn: "विवरण (अंग्रेज़ी)",
    descHi: "विवरण (हिंदी)",
    category: "श्रेणी",
    editDetails: "विवरण सहेजें",
    replace: "चित्र बदलें",
    delete: "चित्र हटाएँ",
    hide: "वेबसाइट से छिपाएँ",
    restore: "मूल चित्र वापस लाएँ",
    noImages: "इस फ़िल्टर से कोई चित्र नहीं मिला।",
    uploadTitle: "चित्र तैयार करें",
    chooseCategory: "श्रेणी चुनें",
    uploadNow: "वेबसाइट पर अपलोड करें",
    cancel: "रद्द करें",
    drop: "चित्र यहाँ छोड़ें या फ़ाइल चुनें",
    fileTypes: "JPG, PNG या WEBP · अधिकतम 4 MB",
    progress: "अपलोड हो रहा है",
    categoryNameEn: "श्रेणी का नाम (अंग्रेज़ी)",
    categoryNameHi: "श्रेणी का नाम (हिंदी)",
    addCategory: "श्रेणी जोड़ें",
    usedCategory: "उपयोग में",
    deleteCategory: "श्रेणी हटाएँ",
    addTreatment: "उपचार विषय जोड़ें",
    eyebrowEn: "अनुभाग लेबल (अंग्रेज़ी)",
    eyebrowHi: "अनुभाग लेबल (हिंदी)",
    tone: "कार्ड का रंग",
    image: "उपचार चित्र",
    noImage: "कोई चित्र नहीं",
    saveTreatment: "उपचार विषय सहेजें",
    deleteTreatment: "उपचार विषय हटाएँ",
    publicTitle: "वेबसाइट का नाम",
    doctorName: "डॉक्टर का नाम",
    qualifications: "योग्यता",
    experience: "अनुभव (केवल सत्यापित होने पर)",
    introductionEn: "डॉक्टर परिचय (अंग्रेज़ी)",
    introductionHi: "डॉक्टर परिचय (हिंदी)",
    clinicName: "क्लिनिक का नाम",
    clinicAddress: "क्लिनिक का पता",
    timings: "परामर्श का समय",
    phone: "क्लिनिक फोन",
    whatsapp: "व्हाट्सऐप नंबर (देश कोड सहित, केवल अंक)",
    email: "ईमेल पता",
    instagram: "इंस्टाग्राम URL",
    facebook: "फेसबुक URL",
    youtube: "यूट्यूब URL",
    defaultLanguage: "वेबसाइट की डिफ़ॉल्ट भाषा",
    portrait: "डॉक्टर पोर्ट्रेट",
    featureImage: "डॉक्टर प्रोफ़ाइल चित्र",
    approachImage: "दृष्टिकोण अनुभाग चित्र",
    consultationImage: "परामर्श अनुभाग चित्र",
    saveSettings: "वेबसाइट सेटिंग्स सहेजें",
    saved: "बदलाव सफलतापूर्वक सहेजे गए।",
    imageSaved: "चित्र का विवरण सहेजा गया। सार्वजनिक वेबसाइट अपडेट है।",
    uploadSaved: "चित्र अपलोड और प्रकाशित हो गया।",
    imageRemoved: "चित्र सार्वजनिक वेबसाइट से हटा दिया गया।",
    originalSafe: "प्रोजेक्ट के मूल चित्र सुरक्षित रूप से रखे गए हैं।",
    onlyAuthorized: "बदलाव निजी और स्थायी क्लाउड स्टोरेज में सहेजे जाते हैं।",
    saveError: "बदलाव सहेजे नहीं जा सके।",
    confirmDelete: "क्या आप यह चित्र हटाना चाहते हैं? इसे वापस नहीं लाया जा सकेगा।",
    confirmHide: "क्या मूल चित्र को सार्वजनिक गैलरी से छिपाएँ? मूल फ़ाइल सुरक्षित रहेगी।",
    confirmDeleteCategory: "क्या यह श्रेणी हटाएँ?",
    confirmDeleteTreatment: "क्या यह उपचार विषय हटाएँ?",
    emptyTreatments: "अभी कोई उपचार कार्ड नहीं है। सार्वजनिक वेबसाइट के लिए एक जोड़ें।",
    emptyCategories: "अभी कोई श्रेणी नहीं है।",
    loadError: "सहेजी गई वेबसाइट सामग्री लोड नहीं हो सकी।",
    dragHint: "आप यहाँ चित्र छोड़कर भी अपलोड कर सकते हैं।",
    language: "भाषा",
    reloadLatest: "नवीनतम संस्करण लोड करें",
    currentContact: "व्हाट्सऐप के लिए यहाँ सहेजा गया सार्वजनिक नंबर उपयोग होगा। देश कोड सहित केवल अंक लिखें।",
    originalNotice: "मूल चित्र छिपाए जा सकते हैं, लेकिन स्थायी रूप से हटाए नहीं जाते।",
    optional: "वैकल्पिक",
  },
} as const;

async function requestJson(url: string, init?: RequestInit): Promise<Record<string, unknown>> {
  const response = await fetch(url, { ...init, credentials: "same-origin", cache: "no-store" });
  let result: unknown;
  try {
    result = await response.json();
  } catch {
    if (response.ok) throw new Error("The server returned an invalid response.");
    result = {};
  }
  if (!result || typeof result !== "object" || Array.isArray(result)) {
    if (response.ok) throw new Error("The server returned an invalid response.");
    result = {};
  }
  const payload = result as Record<string, unknown>;
  if (!response.ok) throw new Error(typeof payload.error === "string" ? payload.error : "The request could not be completed.");
  return payload;
}

function isCmsContent(value: unknown): value is CmsContent {
  return Boolean(value && typeof value === "object" && Array.isArray((value as CmsContent).images));
}

function slug(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 52);
}

export default function AdminDashboard({ path, onNavigate }: Props) {
  const [language, setLanguage] = useState<Language>(() => {
    const stored = window.localStorage.getItem("ayush-language");
    return stored === "en" || stored === "hi" ? stored : "hi";
  });
  const t = translations[language];
  const [content, setContent] = useState<CmsContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState<"images" | "categories" | "treatments" | "settings">("images");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [uploadDraft, setUploadDraft] = useState<UploadDraft | null>(null);
  const [categoryDraft, setCategoryDraft] = useState<LocalizedText>({ en: "", hi: "" });
  const addFileInput = useRef<HTMLInputElement>(null);
  const replaceInputs = useRef<Record<string, HTMLInputElement | null>>({});
  const uploadInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  async function loadContent() {
    const result = await requestJson("/api/content");
    if (!isCmsContent(result.content)) throw new Error(t.loadError);
    setContent(result.content);
    setError("");
  }

  useEffect(() => {
    let active = true;
    requestJson("/api/admin/session")
      .then(async (session) => {
        if (!active) return;
        if (session.authenticated !== true) {
          setAuthenticated(false);
          if (path === "/admin") onNavigate("/admin/login", true);
          return;
        }
        setAuthenticated(true);
        if (path === "/admin/login") onNavigate("/admin", true);
        const result = await requestJson("/api/content");
        if (active && isCmsContent(result.content)) setContent(result.content);
        else if (active) throw new Error(t.loadError);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : t.loadError);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [onNavigate, path, t.loadError]);

  useEffect(() => {
    if (uploadDraft) return () => URL.revokeObjectURL(uploadDraft.preview);
    return undefined;
  }, [uploadDraft]);

  function changeLanguage(next: Language) {
    setLanguage(next);
    window.localStorage.setItem("ayush-language", next);
  }

  function updateContent(updater: (value: CmsContent) => CmsContent) {
    setContent((current) => current ? updater(current) : current);
    setError("");
    setNotice("");
  }

  async function persist(next: CmsContent, successMessage: string = t.saved) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await requestJson("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expectedRevision: content?.revision, content: next }),
      });
      if (!isCmsContent(result.content)) throw new Error("The server did not return the saved website content.");
      setContent(result.content);
      setNotice(successMessage);
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : t.saveError;
      setError(message);
      if (message.includes("changed in another session")) {
        try {
          await loadContent();
        } catch (reloadError) {
          console.error("Could not reload the latest CMS content:", reloadError);
          setError(`${message} ${t.loadError}`);
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const session = await requestJson("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });
      if (session.authenticated !== true) throw new Error("The server did not confirm your sign-in.");
      setAuthenticated(true);
      setPassword("");
      onNavigate("/admin");
      await loadContent();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    try {
      await requestJson("/api/admin/logout", { method: "POST" });
      setAuthenticated(false);
      setPhone("");
      setPassword("");
      onNavigate("/admin/login", true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not sign out.");
    } finally {
      setBusy(false);
    }
  }

  function prepareUpload(file: File | undefined, image?: CmsImage) {
    if (!file) return;
    setError("");
    setNotice("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError(language === "hi" ? "JPG, PNG या WEBP चित्र चुनें।" : "Choose a JPG, PNG or WEBP image.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError(t.fileTypes);
      return;
    }
    const defaultTitle = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
    const preview = URL.createObjectURL(file);
    setUploadDraft({
      file,
      imageId: image?.id,
      title: image?.title ?? { en: defaultTitle, hi: defaultTitle },
      description: image?.description ?? { en: "", hi: "" },
      categoryId: image?.categoryId ?? content?.categories[0]?.id ?? "",
      preview,
    });
    setUploadProgress(0);
  }

  function uploadImage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!content || !uploadDraft) return;
    const metadata = {
      id: uploadDraft.imageId,
      title: uploadDraft.title,
      description: uploadDraft.description,
      categoryId: uploadDraft.categoryId,
      expectedRevision: content.revision,
    };
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/images");
    xhr.withCredentials = true;
    xhr.setRequestHeader("Content-Type", uploadDraft.file.type);
    xhr.setRequestHeader("X-CMS-Metadata", encodeURIComponent(JSON.stringify(metadata)));
    xhr.upload.onprogress = (progress) => {
      if (progress.lengthComputable) setUploadProgress(Math.round(progress.loaded / progress.total * 100));
    };
    xhr.onload = () => {
      let payload: Record<string, unknown> = {};
      try {
        const parsed: unknown = JSON.parse(xhr.responseText);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) payload = parsed as Record<string, unknown>;
      } catch {
        setError("The server returned an invalid upload response.");
        setBusy(false);
        return;
      }
      if (xhr.status < 200 || xhr.status >= 300) {
        setError(typeof payload.error === "string" ? payload.error : t.saveError);
        setBusy(false);
        return;
      }
      setNotice(typeof payload.cleanupWarning === "string" ? payload.cleanupWarning : t.uploadSaved);
      setUploadDraft(null);
      void loadContent().catch((reason: unknown) => setError(reason instanceof Error ? reason.message : t.loadError));
      setBusy(false);
    };
    xhr.onerror = () => {
      setError(language === "hi" ? "अपलोड विफल हुआ। नेटवर्क जाँचकर फिर प्रयास करें।" : "Upload failed. Check your connection and try again.");
      setBusy(false);
    };
    setBusy(true);
    setError("");
    setNotice("");
    xhr.send(uploadDraft.file);
  }

  async function removeImage(image: CmsImage) {
    if (!content) return;
    const isCustom = image.source === "upload";
    const hasReplacement = image.source === "original" && image.src !== defaultImageUrls[image.id];
    if (!window.confirm(isCustom ? t.confirmDelete : hasReplacement ? t.restore : t.confirmHide)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await requestJson(`/api/images/${encodeURIComponent(image.id)}`, { method: "DELETE" });
      await loadContent();
      setNotice(typeof result.cleanupWarning === "string" ? result.cleanupWarning : isCustom ? t.imageRemoved : hasReplacement ? t.saved : t.originalNotice);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.saveError);
    } finally {
      setBusy(false);
    }
  }

  function addCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!content || !categoryDraft.en.trim() || !categoryDraft.hi.trim()) return;
    const baseId = slug(categoryDraft.en) || `category-${Date.now()}`;
    const id = content.categories.some((category) => category.id === baseId) ? `${baseId}-${Date.now().toString().slice(-5)}` : baseId;
    const category: CmsCategory = { id, name: { en: categoryDraft.en.trim(), hi: categoryDraft.hi.trim() } };
    const next = { ...content, categories: [...content.categories, category] };
    setCategoryDraft({ en: "", hi: "" });
    void persist(next, t.saved);
  }

  async function removeCategory(categoryId: string) {
    if (!content || !window.confirm(t.confirmDeleteCategory)) return;
    const used = content.images.some((image) => image.categoryId === categoryId)
      || content.treatments.some((treatment) => treatment.categoryId === categoryId);
    if (used) {
      setError(language === "hi" ? "पहले इस श्रेणी के चित्र और उपचार दूसरी श्रेणी में रखें।" : "Move its images and treatments to another category first.");
      return;
    }
    await persist({ ...content, categories: content.categories.filter((category) => category.id !== categoryId) });
  }

  function addTreatment() {
    if (!content || !content.categories.length) {
      setError(language === "hi" ? "पहले एक श्रेणी बनाएँ।" : "Create a category first.");
      return;
    }
    const id = `treatment-${Date.now().toString(36)}`;
    const treatment: CmsTreatment = {
      id,
      title: { en: "", hi: "" },
      eyebrow: { en: "", hi: "" },
      description: { en: "", hi: "" },
      imageId: null,
      categoryId: content.categories[0].id,
      tone: "sage",
      active: false,
    };
    updateContent((current) => ({ ...current, treatments: [...current.treatments, treatment] }));
  }

  async function removeTreatment(id: string) {
    if (!content || !window.confirm(t.confirmDeleteTreatment)) return;
    await persist({ ...content, treatments: content.treatments.filter((treatment) => treatment.id !== id) });
  }

  function changeImageField(id: string, field: "title" | "description" | "categoryId", value: string, textLanguage?: Language) {
    updateContent((current) => ({
      ...current,
      images: current.images.map((image) => image.id !== id ? image : field === "categoryId"
        ? { ...image, categoryId: value }
        : { ...image, [field]: { ...image[field], [textLanguage as Language]: value } }),
    }));
  }

  const filteredImages = useMemo(() => (content?.images ?? [])
    .filter((image) => categoryFilter === "all" || image.categoryId === categoryFilter)
    .filter((image) => {
      const query = search.trim().toLowerCase();
      return !query || [
        image.title.en, image.title.hi, image.description.en, image.description.hi, image.id,
      ].some((value) => value.toLowerCase().includes(query));
    }), [categoryFilter, content, search]);

  if (loading) {
    return <main className="admin-loading"><LoaderCircle className="spin" size={25} aria-hidden="true" /><p>{language === "hi" ? "निजी लाइब्रेरी खोली जा रही है…" : "Opening your private studio…"}</p></main>;
  }

  if (!authenticated) {
    return (
      <main className="admin-login-page">
        <a className="admin-back-link" href="/" onClick={(event) => { event.preventDefault(); onNavigate("/"); }}><ArrowLeft size={17} /> {t.back}</a>
        <div className="admin-language-switch">
          <Languages size={16} /><span>{t.language}</span>
          <button type="button" onClick={() => changeLanguage("hi")} aria-pressed={language === "hi"}>हिंदी</button>
          <button type="button" onClick={() => changeLanguage("en")} aria-pressed={language === "en"}>English</button>
        </div>
        <section className="login-card">
          <div className="login-emblem"><Leaf size={25} /></div>
          <p className="eyebrow">{t.privateLibrary}</p>
          <h1>{t.welcome}</h1>
          <p className="login-subtitle">{t.signInHint}</p>
          <form onSubmit={signIn} className="login-form">
            <label htmlFor="admin-mobile">{t.mobile}</label>
            <input id="admin-mobile" type="tel" autoComplete="username" inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} required />
            <label htmlFor="admin-password">{t.password}</label>
            <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            {error && <p className="form-error" role="alert">{error}</p>}
            <button type="submit" className="button button-dark login-submit" disabled={busy}>
              {busy ? <LoaderCircle className="spin" size={18} /> : <ShieldCheck size={18} />} {t.signIn}
            </button>
          </form>
          <p className="login-footnote"><ShieldCheck size={14} /> {t.privateOnly}</p>
        </section>
      </main>
    );
  }

  if (!content) {
    return (
      <main className="admin-loading">
        <p className="form-error" role="alert">{error || t.loadError}</p>
        <button type="button" className="button button-dark" onClick={() => void loadContent()}>{t.reloadLatest}</button>
      </main>
    );
  }

  return (
    <main className="dashboard-page cms-dashboard">
      <header className="dashboard-header">
        <a className="brand-lockup" href="/" onClick={(event) => { event.preventDefault(); onNavigate("/"); }}>
          <span className="brand-mark"><Leaf size={21} /></span>
          <span className="brand-name"><strong>AYUSH</strong><small>{t.studio}</small></span>
        </a>
        <div className="dashboard-header-actions">
          <div className="admin-language-switch">
            <button type="button" onClick={() => changeLanguage("hi")} aria-pressed={language === "hi"}>हिंदी</button>
            <button type="button" onClick={() => changeLanguage("en")} aria-pressed={language === "en"}>English</button>
          </div>
          <span className="private-badge"><ShieldCheck size={15} /> {t.workspace}</span>
          <button type="button" className="button-quiet" onClick={() => void signOut()} disabled={busy}><LogOut size={16} /> {t.signOut}</button>
        </div>
      </header>
      <section className="dashboard-intro">
        <div>
          <p className="eyebrow">{t.studio}</p>
          <h1>{t.dashboard}</h1>
          <p>{t.dashboardHint}</p>
        </div>
        <div className="image-count"><Images size={20} /><span><strong>{content.images.length}</strong><small>{t.images}</small></span></div>
      </section>
      <div className="dashboard-notice" role="status" aria-live="polite">
        {error && <p className="form-error"><X size={15} />{error}</p>}
        {!error && notice && <p className="form-success"><Check size={15} />{notice}</p>}
        {!error && !notice && <p><ShieldCheck size={15} />{t.onlyAuthorized}</p>}
      </div>
      <nav className="cms-tabs" aria-label={t.studio}>
        {(["images", "categories", "treatments", "settings"] as const).map((item) => {
          const Icon = item === "images" ? Images : item === "categories" ? FolderPlus : item === "treatments" ? CircleHelp : ShieldCheck;
          return <button key={item} type="button" className={tab === item ? "active" : ""} onClick={() => setTab(item)}><Icon size={16} /> {t[item]}</button>;
        })}
      </nav>

      {tab === "images" && (
        <section className="cms-panel">
          <div className="cms-panel-heading">
            <div><h2>{t.images}</h2><p>{t.originalSafe}</p></div>
            <div className="cms-panel-actions">
              <button className="button button-secondary" type="button" disabled={busy} onClick={() => void loadContent()}><RefreshCw size={15} /> {t.reloadLatest}</button>
              <button className="button button-upload" type="button" disabled={busy} onClick={() => addFileInput.current?.click()}><ImagePlus size={16} /> {t.addImage}</button>
            </div>
            <input ref={addFileInput} className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onChange={(event) => { prepareUpload(event.target.files?.[0]); event.target.value = ""; }} />
          </div>
          <div className="cms-image-tools">
            <label className="cms-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t.search} /></label>
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label={t.category}>
              <option value="all">{t.allCategories}</option>
              {content.categories.map((category) => <option key={category.id} value={category.id}>{category.name[language]}</option>)}
            </select>
          </div>
          {filteredImages.length === 0 && <p className="cms-empty">{t.noImages}</p>}
          <div className="cms-image-grid">
            {filteredImages.map((image) => {
              const isCustom = image.source === "upload";
              const replaced = image.source === "original" && image.src !== defaultImageUrls[image.id];
              return (
                <article className="cms-image-card" key={image.id} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); prepareUpload(event.dataTransfer.files[0], image); }}>
                  <div className="cms-image-thumb">
                    <img src={image.src || defaultImageUrls[image.id]} alt={image.description[language] || image.title[language]} loading="lazy" />
                    <span className={`cms-image-status ${image.active ? "is-visible" : "is-hidden"}`}>{image.active ? t.active : t.hidden}</span>
                  </div>
                  <div className="cms-image-fields">
                    <span className="cms-image-meta">{isCustom ? t.uploaded : t.original} · {image.createdAt ? new Date(image.createdAt).toLocaleDateString(language === "hi" ? "hi-IN" : "en-US") : t.original}</span>
                    <label>{t.titleEn}<input value={image.title.en} onChange={(event) => changeImageField(image.id, "title", event.target.value, "en")} maxLength={200} /></label>
                    <label>{t.titleHi}<input value={image.title.hi} onChange={(event) => changeImageField(image.id, "title", event.target.value, "hi")} maxLength={200} /></label>
                    <label>{t.descEn}<textarea value={image.description.en} onChange={(event) => changeImageField(image.id, "description", event.target.value, "en")} rows={2} maxLength={1000} /></label>
                    <label>{t.descHi}<textarea value={image.description.hi} onChange={(event) => changeImageField(image.id, "description", event.target.value, "hi")} rows={2} maxLength={1000} /></label>
                    <label>{t.category}
                      <select value={image.categoryId} onChange={(event) => changeImageField(image.id, "categoryId", event.target.value)}>
                        {content.categories.map((category) => <option key={category.id} value={category.id}>{category.name[language]}</option>)}
                      </select>
                    </label>
                    <label className="cms-checkbox">
                      <input type="checkbox" checked={image.active} onChange={(event) => updateContent((current) => ({
                        ...current,
                        images: current.images.map((item) => item.id === image.id ? { ...item, active: event.target.checked } : item),
                      }))} />
                      {image.active ? t.active : t.hidden}
                    </label>
                  </div>
                  <div className="cms-card-actions">
                    <button className="button button-upload" type="button" disabled={busy} onClick={() => void persist(content, t.imageSaved)}><Save size={15} /> {t.editDetails}</button>
                    <input ref={(element) => { replaceInputs.current[image.id] = element; }} className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onChange={(event) => { prepareUpload(event.target.files?.[0], image); event.target.value = ""; }} />
                    <button className="button button-secondary" type="button" disabled={busy} onClick={() => replaceInputs.current[image.id]?.click()}><Upload size={15} /> {t.replace}</button>
                    <button className="button button-danger" type="button" disabled={busy} onClick={() => void removeImage(image)}><Trash2 size={15} /> {isCustom ? t.delete : replaced ? t.restore : t.hide}</button>
                  </div>
                </article>
              );
            })}
          </div>
          <p className="cms-footnote"><ShieldCheck size={15} /> {t.originalNotice} {t.dragHint}</p>
        </section>
      )}

      {tab === "categories" && (
        <section className="cms-panel">
          <div className="cms-panel-heading"><div><h2>{t.categories}</h2><p>{t.usedCategory} categories cannot be removed until their content is reassigned.</p></div></div>
          <div className="cms-category-grid">
            {content.categories.map((category) => {
              const used = content.images.some((image) => image.categoryId === category.id) || content.treatments.some((treatment) => treatment.categoryId === category.id);
              return (
                <article className="cms-category-card" key={category.id}>
                  <label>{t.categoryNameEn}<input value={category.name.en} onChange={(event) => updateContent((current) => ({ ...current, categories: current.categories.map((item) => item.id === category.id ? { ...item, name: { ...item.name, en: event.target.value } } : item) }))} /></label>
                  <label>{t.categoryNameHi}<input value={category.name.hi} onChange={(event) => updateContent((current) => ({ ...current, categories: current.categories.map((item) => item.id === category.id ? { ...item, name: { ...item.name, hi: event.target.value } } : item) }))} /></label>
                  <div className="cms-card-actions">
                    <button type="button" className="button button-upload" disabled={busy} onClick={() => void persist(content)}><Save size={15} /> {t.editDetails}</button>
                    <button type="button" className="button button-danger" disabled={busy || used || content.categories.length <= 1} onClick={() => void removeCategory(category.id)}><Trash2 size={15} /> {used ? t.usedCategory : t.deleteCategory}</button>
                  </div>
                </article>
              );
            })}
          </div>
          <form className="cms-add-form" onSubmit={addCategory}>
            <h3><FolderPlus size={17} /> {t.addCategory}</h3>
            <label>{t.categoryNameEn}<input value={categoryDraft.en} onChange={(event) => setCategoryDraft((value) => ({ ...value, en: event.target.value }))} required maxLength={100} /></label>
            <label>{t.categoryNameHi}<input value={categoryDraft.hi} onChange={(event) => setCategoryDraft((value) => ({ ...value, hi: event.target.value }))} required maxLength={100} /></label>
            <button className="button button-dark" type="submit" disabled={busy}><Plus size={16} /> {t.addCategory}</button>
          </form>
        </section>
      )}

      {tab === "treatments" && (
        <section className="cms-panel">
          <div className="cms-panel-heading"><div><h2>{t.treatments}</h2><p>{t.dashboardHint}</p></div><button type="button" className="button button-upload" onClick={addTreatment}><Plus size={16} /> {t.addTreatment}</button></div>
          {!content.treatments.length && <p className="cms-empty">{t.emptyTreatments}</p>}
          <div className="cms-treatment-grid">
            {content.treatments.map((treatment) => (
              <article className="cms-treatment-card" key={treatment.id}>
                <div className="cms-two-columns">
                  <label>{t.titleEn}<input value={treatment.title.en} onChange={(event) => updateContent((current) => ({ ...current, treatments: current.treatments.map((item) => item.id === treatment.id ? { ...item, title: { ...item.title, en: event.target.value } } : item) }))} maxLength={160} /></label>
                  <label>{t.titleHi}<input value={treatment.title.hi} onChange={(event) => updateContent((current) => ({ ...current, treatments: current.treatments.map((item) => item.id === treatment.id ? { ...item, title: { ...item.title, hi: event.target.value } } : item) }))} maxLength={160} /></label>
                  <label>{t.eyebrowEn}<input value={treatment.eyebrow.en} onChange={(event) => updateContent((current) => ({ ...current, treatments: current.treatments.map((item) => item.id === treatment.id ? { ...item, eyebrow: { ...item.eyebrow, en: event.target.value } } : item) }))} maxLength={160} /></label>
                  <label>{t.eyebrowHi}<input value={treatment.eyebrow.hi} onChange={(event) => updateContent((current) => ({ ...current, treatments: current.treatments.map((item) => item.id === treatment.id ? { ...item, eyebrow: { ...item.eyebrow, hi: event.target.value } } : item) }))} maxLength={160} /></label>
                  <label>{t.descEn}<textarea value={treatment.description.en} onChange={(event) => updateContent((current) => ({ ...current, treatments: current.treatments.map((item) => item.id === treatment.id ? { ...item, description: { ...item.description, en: event.target.value } } : item) }))} rows={3} maxLength={1500} /></label>
                  <label>{t.descHi}<textarea value={treatment.description.hi} onChange={(event) => updateContent((current) => ({ ...current, treatments: current.treatments.map((item) => item.id === treatment.id ? { ...item, description: { ...item.description, hi: event.target.value } } : item) }))} rows={3} maxLength={1500} /></label>
                  <label>{t.category}<select value={treatment.categoryId} onChange={(event) => updateContent((current) => ({ ...current, treatments: current.treatments.map((item) => item.id === treatment.id ? { ...item, categoryId: event.target.value } : item) }))}>{content.categories.map((category) => <option key={category.id} value={category.id}>{category.name[language]}</option>)}</select></label>
                  <label>{t.image}<select value={treatment.imageId ?? ""} onChange={(event) => updateContent((current) => ({ ...current, treatments: current.treatments.map((item) => item.id === treatment.id ? { ...item, imageId: event.target.value || null } : item) }))}><option value="">{t.noImage}</option>{content.images.map((image) => <option key={image.id} value={image.id}>{image.title[language]}</option>)}</select></label>
                  <label>{t.tone}<select value={treatment.tone} onChange={(event) => updateContent((current) => ({ ...current, treatments: current.treatments.map((item) => item.id === treatment.id ? { ...item, tone: event.target.value as CmsTreatment["tone"] } : item) }))}><option value="sage">Sage</option><option value="cream">Cream</option><option value="rose">Rose</option></select></label>
                  <label className="cms-checkbox"><input type="checkbox" checked={treatment.active} onChange={(event) => updateContent((current) => ({ ...current, treatments: current.treatments.map((item) => item.id === treatment.id ? { ...item, active: event.target.checked } : item) }))} /> {t.active}</label>
                </div>
                <div className="cms-card-actions">
                  <button type="button" className="button button-upload" disabled={busy} onClick={() => void persist(content)}><Save size={15} /> {t.saveTreatment}</button>
                  <button type="button" className="button button-danger" disabled={busy} onClick={() => void removeTreatment(treatment.id)}><Trash2 size={15} /> {t.deleteTreatment}</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab === "settings" && (
        <section className="cms-panel">
          <div className="cms-panel-heading"><div><h2>{t.settings}</h2><p>{t.currentContact}</p></div></div>
          <div className="cms-settings-grid">
            <label>{t.publicTitle} (English)<input value={content.settings.websiteName.en} onChange={(event) => updateContent((current) => ({ ...current, settings: { ...current.settings, websiteName: { ...current.settings.websiteName, en: event.target.value } } }))} /></label>
            <label>{t.publicTitle} (हिंदी)<input value={content.settings.websiteName.hi} onChange={(event) => updateContent((current) => ({ ...current, settings: { ...current.settings, websiteName: { ...current.settings.websiteName, hi: event.target.value } } }))} /></label>
            <label>{t.doctorName} (English)<input value={content.settings.doctorName.en} onChange={(event) => updateContent((current) => ({ ...current, settings: { ...current.settings, doctorName: { ...current.settings.doctorName, en: event.target.value } } }))} /></label>
            <label>{t.doctorName} (हिंदी)<input value={content.settings.doctorName.hi} onChange={(event) => updateContent((current) => ({ ...current, settings: { ...current.settings, doctorName: { ...current.settings.doctorName, hi: event.target.value } } }))} /></label>
            <label>{t.qualifications}<input value={content.settings.qualifications} onChange={(event) => updateContent((current) => ({ ...current, settings: { ...current.settings, qualifications: event.target.value } }))} /></label>
            <label>{t.experience}<input value={content.settings.experience} onChange={(event) => updateContent((current) => ({ ...current, settings: { ...current.settings, experience: event.target.value } }))} /></label>
            <label>{t.clinicName}<input value={content.settings.clinicName} onChange={(event) => updateContent((current) => ({ ...current, settings: { ...current.settings, clinicName: event.target.value } }))} /></label>
            <label>{t.clinicAddress}<input value={content.settings.clinicAddress} onChange={(event) => updateContent((current) => ({ ...current, settings: { ...current.settings, clinicAddress: event.target.value } }))} /></label>
            <label>{t.timings}<input value={content.settings.consultationTimings} onChange={(event) => updateContent((current) => ({ ...current, settings: { ...current.settings, consultationTimings: event.target.value } }))} /></label>
            <label>{t.phone}<input type="tel" value={content.settings.phone} onChange={(event) => updateContent((current) => ({ ...current, settings: { ...current.settings, phone: event.target.value } }))} /></label>
            <label>{t.whatsapp}<input inputMode="numeric" value={content.settings.whatsappNumber} onChange={(event) => updateContent((current) => ({ ...current, settings: { ...current.settings, whatsappNumber: event.target.value } }))} /></label>
            <label>{t.email}<input type="email" value={content.settings.email} onChange={(event) => updateContent((current) => ({ ...current, settings: { ...current.settings, email: event.target.value } }))} /></label>
            <label>{t.instagram}<input type="url" value={content.settings.instagram} onChange={(event) => updateContent((current) => ({ ...current, settings: { ...current.settings, instagram: event.target.value } }))} /></label>
            <label>{t.facebook}<input type="url" value={content.settings.facebook} onChange={(event) => updateContent((current) => ({ ...current, settings: { ...current.settings, facebook: event.target.value } }))} /></label>
            <label>{t.youtube}<input type="url" value={content.settings.youtube} onChange={(event) => updateContent((current) => ({ ...current, settings: { ...current.settings, youtube: event.target.value } }))} /></label>
            <label>{t.defaultLanguage}<select value={content.settings.defaultLanguage} onChange={(event) => updateContent((current) => ({ ...current, settings: { ...current.settings, defaultLanguage: event.target.value as Language } }))}><option value="hi">हिंदी</option><option value="en">English</option></select></label>
            <label>{t.introductionEn}<textarea rows={4} value={content.settings.introduction.en} onChange={(event) => updateContent((current) => ({ ...current, settings: { ...current.settings, introduction: { ...current.settings.introduction, en: event.target.value } } }))} /></label>
            <label>{t.introductionHi}<textarea rows={4} value={content.settings.introduction.hi} onChange={(event) => updateContent((current) => ({ ...current, settings: { ...current.settings, introduction: { ...current.settings.introduction, hi: event.target.value } } }))} /></label>
            {([
              ["doctorPortraitId", t.portrait],
              ["doctorFeatureImageId", t.featureImage],
              ["approachImageId", t.approachImage],
              ["consultationImageId", t.consultationImage],
            ] as const).map(([field, label]) => (
              <label key={field}>{label}
                <select value={content.settings[field]} onChange={(event) => updateContent((current) => ({ ...current, settings: { ...current.settings, [field]: event.target.value } }))}>
                  {content.images.map((image) => <option key={image.id} value={image.id}>{image.title[language]}</option>)}
                </select>
              </label>
            ))}
          </div>
          <div className="cms-card-actions"><button type="button" className="button button-dark" disabled={busy} onClick={() => void persist(content)}><Save size={16} /> {t.saveSettings}</button></div>
        </section>
      )}

      <footer className="dashboard-footer"><Leaf size={15} /> {t.originalSafe} · {t.onlyAuthorized}</footer>

      <AnimatePresence>
        {uploadDraft && (
          <motion.div className="preview-modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => !busy && setUploadDraft(null)}>
            <motion.section className="upload-modal" role="dialog" aria-modal="true" aria-labelledby="upload-title" initial={{ scale: 0.97, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.98 }} onClick={(event) => event.stopPropagation()}>
              <button type="button" className="preview-close" onClick={() => !busy && setUploadDraft(null)} aria-label={t.cancel}><X size={20} /></button>
              <h2 id="upload-title">{t.uploadTitle}</h2>
              <div className="upload-preview" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); prepareUpload(event.dataTransfer.files[0], content.images.find((image) => image.id === uploadDraft.imageId)); }}>
                <img src={uploadDraft.preview} alt={uploadDraft.title[language]} />
                <button type="button" className="button button-secondary" onClick={() => uploadInput.current?.click()} disabled={busy}><Upload size={15} /> {t.drop}</button>
                <input ref={uploadInput} className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onChange={(event) => { prepareUpload(event.target.files?.[0], content.images.find((image) => image.id === uploadDraft.imageId)); event.target.value = ""; }} />
                <small>{t.fileTypes}</small>
              </div>
              <form className="cms-upload-form" onSubmit={uploadImage}>
                <label>{t.titleEn}<input required value={uploadDraft.title.en} onChange={(event) => setUploadDraft((draft) => draft ? { ...draft, title: { ...draft.title, en: event.target.value } } : draft)} maxLength={200} /></label>
                <label>{t.titleHi}<input required value={uploadDraft.title.hi} onChange={(event) => setUploadDraft((draft) => draft ? { ...draft, title: { ...draft.title, hi: event.target.value } } : draft)} maxLength={200} /></label>
                <label>{t.descEn}<textarea value={uploadDraft.description.en} onChange={(event) => setUploadDraft((draft) => draft ? { ...draft, description: { ...draft.description, en: event.target.value } } : draft)} rows={2} maxLength={1000} /></label>
                <label>{t.descHi}<textarea value={uploadDraft.description.hi} onChange={(event) => setUploadDraft((draft) => draft ? { ...draft, description: { ...draft.description, hi: event.target.value } } : draft)} rows={2} maxLength={1000} /></label>
                <label>{t.category}<select required value={uploadDraft.categoryId} onChange={(event) => setUploadDraft((draft) => draft ? { ...draft, categoryId: event.target.value } : draft)}>{content.categories.map((category) => <option key={category.id} value={category.id}>{category.name[language]}</option>)}</select></label>
                {busy && <div className="upload-progress"><span style={{ width: `${uploadProgress}%` }} /><small>{t.progress} · {uploadProgress}%</small></div>}
                <div className="cms-card-actions">
                  <button type="button" className="button button-secondary" onClick={() => setUploadDraft(null)} disabled={busy}>{t.cancel}</button>
                  <button type="submit" className="button button-dark" disabled={busy}>{busy ? <LoaderCircle className="spin" size={16} /> : <Upload size={16} />} {t.uploadNow}</button>
                </div>
              </form>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
