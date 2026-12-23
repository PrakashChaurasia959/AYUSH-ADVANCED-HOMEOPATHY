import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  Heart,
  ImageOff,
  Instagram,
  Leaf,
  Menu,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  X,
} from "lucide-react";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import AdminDashboard from "./components/AdminDashboard";
import { defaultImageUrls, getImageUrl } from "./data/images";
import {
  DEFAULT_CMS_CONTENT,
  type CmsContent,
  type CmsImage,
  type Language,
  type LocalizedText,
} from "./data/cms";

const LeafCanvas = lazy(() => import("./components/LeafCanvas"));
const DancingDoctor = lazy(() => import("./components/DancingDoctor"));
type AppPath = "/" | "/admin" | "/admin/login";

const copy = {
  en: {
    nav: ["Our approach", "Areas of care", "Our story", "Gallery", "Contact"],
    call: "Speak with us",
    heroEyebrow: "A MORE PERSONAL APPROACH TO WELLBEING",
    heroTitle: ["Thoughtful care.", "A conversation first."],
    heroDescription: "A thoughtful space to talk about your health, understand your concerns and explore care with",
    callNow: "Call now",
    whatsapp: "WhatsApp consultation",
    heroNote: ["One-to-one conversations", "Ask about consultation availability"],
    location: "AGRA · INDIA",
    online: "ONLINE CONSULTATIONS",
    discover: "DISCOVER OUR APPROACH",
    values: ["LISTEN FIRST", "INDIVIDUAL ATTENTION", "THOUGHTFUL GUIDANCE", "YOUR WELLBEING, RESPECTED"],
    approachEyebrow: "A CAREFUL, HUMAN APPROACH",
    approachTitle: ["Every health story", "deserves to be heard."],
    approachLarge: "Good conversations make room for the whole person — their history, daily life, questions and hopes.",
    meetDoctor: "Meet your doctor",
    careStat: "Care, not a template.",
    careStatSmall: "Time for your questions and story.",
    artCaption: "SMALL DETAILS. A MORE PERSONAL CONVERSATION.",
    artNote: "Care begins with a conversation.",
    artNoteSmall: "There is no one-size-fits-all health story.",
    doctorEyebrow: "A FACE TO YOUR CARE",
    doctorTitle: ["Care is personal.", "So is your doctor."],
    doctorLarge: "Meet",
    credential: "Homeopathic physician",
    dancingLabel: "A dancing three-dimensional doctor in a white medical coat",
    careEyebrow: "AREAS OF CARE",
    careTitle: ["Start with what’s", "on your mind."],
    careIntro: "Explore some of the concerns people may wish to discuss. A consultation can help you talk through your needs and appropriate next steps.",
    askQuestion: "Ask a question",
    careDisclaimer: "These are topics for a consultation, not promises of treatment outcomes. Homeopathy is not a substitute for evidence-based medical care.",
    consultEyebrow: "CARE, WHERE YOU ARE",
    consultTitle: ["Let’s talk.", "From wherever you are."],
    consultIntro: "Online consultation enquiries are welcome. Get in touch directly to ask about availability and the best way to arrange a conversation.",
    consultSteps: [["Say hello", "Call or message with your enquiry."], ["Find a time", "Ask about consultation availability."], ["Have a conversation", "Share your questions in your own words."]],
    enquire: "Enquire on WhatsApp",
    galleryEyebrow: "A CLOSER LOOK",
    galleryTitle: ["Stories, care &", "little details."],
    galleryIntro: "A collection of original practice images and helpful health posters. Tap any image to take a closer look.",
    galleryFilterLabel: "Filter the image gallery by category",
    galleryAll: "All images",
    galleryEmpty: "No published images in this category yet.",
    galleryImageUnavailable: "This saved image is unavailable right now.",
    studioGreeting: "A playful 3D hello from our care studio.",
    contactEyebrow: "A FIRST CONVERSATION",
    contactTitle: ["Whenever you’re ready,", "we’re here to listen."],
    contactIntro: "Questions about the practice or online consultations? Get in touch directly — no contact form, just a conversation.",
    reachOut: "Reach out to ask about availability",
    healthNote: "An important note about your health:",
    disclaimer: "Website information is general and not medical advice. Homeopathy has not been shown to be effective for treating health conditions. It should not replace or delay proven medical treatment. Speak with a qualified medical professional about your care; seek urgent help for emergencies.",
    footerTagline: ["Thoughtful conversations.", "Care that starts with listening."],
    admin: "Image library",
    name: "Your name",
    date: "Preferred appointment date",
    optionalPhone: "Contact number (optional)",
    messagePreview: "Message preview",
    openWhatsApp: "Open WhatsApp to review and send",
    close: "Close",
    messageTitle: "A respectful first message",
    messagePrivacy: "WhatsApp will open with your message ready for you to review. It is not sent until you choose to send it.",
    required: "Please enter your name and preferred appointment date.",
    preferredDate: "Preferred appointment date",
    contactNumber: "Contact number",
  },
  hi: {
    nav: ["हमारा दृष्टिकोण", "देखभाल के क्षेत्र", "हमारे बारे में", "गैलरी", "संपर्क"],
    call: "बात करें",
    heroEyebrow: "स्वास्थ्य और देखभाल का व्यक्तिगत दृष्टिकोण",
    heroTitle: ["संवेदनशील देखभाल।", "पहले एक बातचीत।"],
    heroDescription: "अपने स्वास्थ्य के बारे में बात करने, चिंताओं को समझने और देखभाल के विकल्पों पर चर्चा करने के लिए एक सहज स्थान।",
    callNow: "अभी कॉल करें",
    whatsapp: "व्हाट्सऐप पर परामर्श",
    heroNote: ["व्यक्तिगत बातचीत", "परामर्श की उपलब्धता पूछें"],
    location: "आगरा · भारत",
    online: "ऑनलाइन परामर्श",
    discover: "हमारा दृष्टिकोण जानें",
    values: ["पहले सुनना", "व्यक्तिगत ध्यान", "विचारपूर्ण मार्गदर्शन", "आपके स्वास्थ्य का सम्मान"],
    approachEyebrow: "एक संवेदनशील, मानवीय दृष्टिकोण",
    approachTitle: ["हर स्वास्थ्य कहानी", "सुने जाने योग्य है।"],
    approachLarge: "अच्छी बातचीत में व्यक्ति का पूरा अनुभव शामिल होता है — उनका इतिहास, दैनिक जीवन, प्रश्न और उम्मीदें।",
    meetDoctor: "डॉक्टर से मिलें",
    careStat: "देखभाल, कोई तय प्रारूप नहीं।",
    careStatSmall: "आपकी बात और प्रश्नों के लिए समय।",
    artCaption: "छोटी बातें। एक व्यक्तिगत बातचीत।",
    artNote: "देखभाल की शुरुआत बातचीत से होती है।",
    artNoteSmall: "हर स्वास्थ्य अनुभव अलग होता है।",
    doctorEyebrow: "आपकी देखभाल के साथ एक परिचय",
    doctorTitle: ["देखभाल व्यक्तिगत है।", "डॉक्टर भी।"],
    doctorLarge: "मिलें",
    credential: "होम्योपैथिक चिकित्सक",
    dancingLabel: "सफेद चिकित्सा कोट में नृत्य करते त्रि-आयामी डॉक्टर",
    careEyebrow: "देखभाल के क्षेत्र",
    careTitle: ["जिस चिंता पर", "बात करना चाहें।"],
    careIntro: "कुछ ऐसे विषय जिन्हें लोग परामर्श में साझा करना चाह सकते हैं। बातचीत में आपकी ज़रूरतों और उचित अगले कदमों पर चर्चा की जा सकती है।",
    askQuestion: "प्रश्न पूछें",
    careDisclaimer: "ये परामर्श के विषय हैं, उपचार परिणामों का वादा नहीं। होम्योपैथी प्रमाण-आधारित चिकित्सकीय देखभाल का विकल्प नहीं है।",
    consultEyebrow: "आप जहाँ हों, वहीं से परामर्श",
    consultTitle: ["आइए बात करें।", "जहाँ से भी आप चाहें।"],
    consultIntro: "ऑनलाइन परामर्श संबंधी पूछताछ का स्वागत है। उपलब्धता और बातचीत की प्रक्रिया जानने के लिए सीधे संपर्क करें।",
    consultSteps: [["संपर्क करें", "अपनी पूछताछ के लिए कॉल या संदेश करें।"], ["समय जानें", "परामर्श की उपलब्धता पूछें।"], ["बातचीत करें", "अपने प्रश्न अपने शब्दों में साझा करें।"]],
    enquire: "व्हाट्सऐप पर पूछताछ करें",
    galleryEyebrow: "एक नज़दीकी नज़र",
    galleryTitle: ["कहानियाँ, देखभाल और", "छोटी-छोटी बातें।"],
    galleryIntro: "क्लिनिक की तस्वीरों और उपयोगी स्वास्थ्य पोस्टरों का संग्रह। किसी तस्वीर को बड़ा देखने के लिए चुनें।",
    galleryFilterLabel: "श्रेणी के अनुसार चित्र गैलरी फ़िल्टर करें",
    galleryAll: "सभी चित्र",
    galleryEmpty: "इस श्रेणी में अभी कोई प्रकाशित चित्र नहीं है।",
    galleryImageUnavailable: "यह सहेजा गया चित्र अभी उपलब्ध नहीं है।",
    studioGreeting: "हमारे केयर स्टूडियो की ओर से एक 3D नमस्ते।",
    contactEyebrow: "पहली बातचीत",
    contactTitle: ["जब आप तैयार हों,", "हम सुनने के लिए हैं।"],
    contactIntro: "क्लिनिक या ऑनलाइन परामर्श के बारे में कोई प्रश्न? सीधे संपर्क करें — बस एक बातचीत।",
    reachOut: "उपलब्धता पूछने के लिए संपर्क करें",
    healthNote: "आपके स्वास्थ्य के बारे में एक ज़रूरी जानकारी:",
    disclaimer: "वेबसाइट की जानकारी सामान्य है, चिकित्सकीय सलाह नहीं। स्वास्थ्य स्थितियों के उपचार में होम्योपैथी प्रभावी सिद्ध नहीं हुई है। यह प्रमाणित चिकित्सा का विकल्प नहीं है और न ही उपचार में देरी करनी चाहिए। अपनी देखभाल के लिए योग्य चिकित्सकीय पेशेवर से बात करें; आपातकाल में तुरंत सहायता लें।",
    footerTagline: ["संवेदनशील बातचीत।", "देखभाल की शुरुआत सुनने से।"],
    admin: "चित्र लाइब्रेरी",
    name: "आपका नाम",
    date: "पसंदीदा परामर्श तिथि",
    optionalPhone: "संपर्क नंबर (वैकल्पिक)",
    messagePreview: "संदेश का पूर्वावलोकन",
    openWhatsApp: "व्हाट्सऐप खोलें और संदेश भेजें",
    close: "बंद करें",
    messageTitle: "एक सम्मानजनक पहला संदेश",
    messagePrivacy: "व्हाट्सऐप में संदेश समीक्षा के लिए खुलेगा। आपके भेजने से पहले संदेश नहीं भेजा जाएगा।",
    required: "कृपया अपना नाम और पसंदीदा परामर्श तिथि भरें।",
    preferredDate: "पसंदीदा परामर्श तिथि",
    contactNumber: "संपर्क नंबर",
  },
} as const;

function currentAppPath(): AppPath {
  const pathname = window.location.pathname.replace(/\/+$/, "") || "/";
  return pathname === "/admin" || pathname === "/admin/login" ? pathname : "/";
}

function localized(value: LocalizedText, language: Language) {
  const translation = value[language]?.trim();
  const isPlaceholder = language === "hi"
    && Boolean(translation?.includes("?"))
    && /^[?\s.,!():;'"-]+$/.test(translation ?? "");
  return translation && !isPlaceholder ? translation : value.en || translation;
}

function brandLines(settings: CmsContent["settings"], language: Language) {
  const [first, ...rest] = localized(settings.websiteName, language).trim().split(/\s+/);
  return [first || "AYUSH", rest.join(" ") || (language === "hi" ? "होम्योपैथी" : "HOMEOPATHY")];
}

function siteImage(content: CmsContent, id: string) {
  const image = content.images.find((item) => item.id === id);
  return image?.src || defaultImageUrls[id] || getImageUrl(id, defaultImageUrls);
}

function formatPhone(phone: string) {
  return phone.replace(/[^\d+]/g, "");
}

function makeWhatsAppMessage(
  language: Language,
  name: string,
  date: string,
  contactNumber: string,
) {
  const signature = language === "hi"
    ? `सादर नमस्कार आदरणीय डॉक्टर साहब,\n\nमैं आपसे स्वास्थ्य संबंधी परामर्श प्राप्त करना चाहता/चाहती हूँ।\n\nकृपया अपनी सुविधानुसार मुझे अपॉइंटमेंट एवं परामर्श की प्रक्रिया के बारे में जानकारी देने की कृपा करें।\n\nधन्यवाद डॉक्टर साहब।\n\nसादर,\n${name.trim()}`
    : `Respected Doctor,\n\nGreetings!\n\nI would like to request a consultation regarding my health concerns.\n\nKindly guide me regarding appointment availability and the consultation process at your convenience.\n\nThank you for your valuable time.\n\nWarm regards,\n${name.trim()}`;
  const details = [
    date ? `${copy[language].preferredDate}: ${date}` : "",
    contactNumber.trim() ? `${copy[language].contactNumber}: ${contactNumber.trim()}` : "",
  ].filter(Boolean);
  return details.length ? `${signature}\n\n${details.join("\n")}` : signature;
}

function HeroCanvas() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 180);
    return () => window.clearTimeout(timer);
  }, []);
  return ready ? <Suspense fallback={null}><LeafCanvas /></Suspense> : null;
}

function LazyDoctorScene({ label }: { label: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: "160px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="doctor-character-scene" ref={host}>
      {visible ? <Suspense fallback={<div className="doctor-scene-placeholder" />}><DancingDoctor label={label} /></Suspense> : <div className="doctor-scene-placeholder" />}
    </div>
  );
}

function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: reduceMotion ? 0 : 0.64, delay, ease: [0.2, 0.72, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Header({ onAdmin, settings, language, onLanguageChange, text, onWhatsApp }: {
  onAdmin: () => void;
  settings: CmsContent["settings"];
  language: Language;
  onLanguageChange: (language: Language) => void;
  text: (typeof copy)[Language];
  onWhatsApp: () => void;
}) {
  const [open, setOpen] = useState(false);
  const callUrl = `tel:${formatPhone(settings.phone)}`;
  const [brandTop, brandBottom] = brandLines(settings, language);
  const navIds = ["#about", "#treatments", "#doctor", "#gallery", "#contact"];
  return (
    <header className="site-header">
      <a className="brand-lockup" href="#home" aria-label={`${localized(settings.websiteName, language)} home`}>
        <span className="brand-mark"><Leaf size={22} strokeWidth={1.7} /></span>
        <span className="brand-name"><strong>{brandTop}</strong><small>{brandBottom}</small></span>
      </a>
      <nav className={`desktop-nav ${open ? "nav-open" : ""}`} aria-label={language === "hi" ? "मुख्य नेविगेशन" : "Main navigation"}>
        {text.nav.map((title, index) => (
          <a href={navIds[index]} key={navIds[index]} onClick={() => setOpen(false)}>{title}</a>
        ))}
        <button type="button" className="nav-cta" onClick={onWhatsApp}><MessageCircle size={15} /> {text.call}</button>
      </nav>
      <div className="header-controls">
        <div className="language-switch" role="group" aria-label={language === "hi" ? "भाषा चुनें" : "Choose language"}>
          <button type="button" onClick={() => onLanguageChange("hi")} aria-pressed={language === "hi"}>हिंदी</button>
          <button type="button" onClick={() => onLanguageChange("en")} aria-pressed={language === "en"}>English</button>
        </div>
        <button className="menu-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}>
          {open ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>
      <button className="admin-shortcut" onClick={onAdmin} title={text.admin}>Admin</button>
      <a className="header-mobile-call" href={callUrl} aria-label={text.call}><Phone size={16} /></a>
    </header>
  );
}

function PageFooter({ onAdmin, settings, language, text }: {
  onAdmin: () => void;
  settings: CmsContent["settings"];
  language: Language;
  text: (typeof copy)[Language];
}) {
  const callUrl = `tel:${formatPhone(settings.phone)}`;
  const instagram = settings.instagram || "";
  const [brandTop, brandBottom] = brandLines(settings, language);
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <a className="brand-lockup footer-brand" href="#home">
          <span className="brand-mark"><Leaf size={22} strokeWidth={1.7} /></span>
          <span className="brand-name"><strong>{brandTop}</strong><small>{brandBottom}</small></span>
        </a>
        <p>{text.footerTagline[0]}<br />{text.footerTagline[1]}</p>
        <a className="footer-phone" href={callUrl}><Phone size={16} /> {settings.phone}</a>
        {instagram && <a className="instagram-link" href={instagram} target="_blank" rel="noreferrer"><Instagram size={16} /> @ayush.homeo <ArrowUpRight size={14} /></a>}
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} {localized(settings.websiteName, language)}</span>
        <p>{language === "hi" ? "परामर्श आपातकालीन या प्रमाण-आधारित चिकित्सा देखभाल का विकल्प नहीं है।" : "Consultations do not replace emergency or evidence-based medical care."}</p>
        <button type="button" onClick={onAdmin}>{text.admin}</button>
      </div>
    </footer>
  );
}

function Website({ onAdmin, content, onLanguageChange, language, contentError }: {
  onAdmin: () => void;
  content: CmsContent;
  onLanguageChange: (language: Language) => void;
  language: Language;
  contentError: boolean;
}) {
  const text = copy[language];
  const reduceMotion = useReducedMotion();
  const settings = content.settings;
  const callUrl = `tel:${formatPhone(settings.phone)}`;
  const whatsappNumber = settings.whatsappNumber.replace(/\D/g, "");
  const instagramUrl = settings.instagram || "";
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [galleryCategory, setGalleryCategory] = useState<string | null>(null);
  const [unavailableGalleryImages, setUnavailableGalleryImages] = useState<Set<string>>(() => new Set());
  const [consultationOpen, setConsultationOpen] = useState(false);
  const [patientName, setPatientName] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [consultationError, setConsultationError] = useState("");
  const availableImages = content.images.filter((image) => image.active);
  const treatments = content.treatments.filter((treatment) => treatment.active);
  const gallery = availableImages.filter((image) =>
    galleryCategory === null || image.categoryId === galleryCategory,
  );
  const galleryCategories = content.categories.filter((category) =>
    availableImages.some((image) => image.categoryId === category.id),
  );
  const doctorName = localized(settings.doctorName, language);
  const title = (image: CmsImage) => localized(image.title, language);
  const description = (image: CmsImage) => localized(image.description, language);
  const whatsAppLink = (name = patientName, date = appointmentDate, phone = contactNumber) => {
    const message = makeWhatsAppMessage(language, name, date, phone);
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  };

  function openConsultation() {
    setConsultationError("");
    setConsultationOpen(true);
  }

  function submitConsultation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!patientName.trim() || !appointmentDate) {
      setConsultationError(text.required);
      return;
    }
    setConsultationError("");
    window.open(whatsAppLink(), "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <Header
        onAdmin={onAdmin}
        settings={settings}
        language={language}
        onLanguageChange={onLanguageChange}
        text={text}
        onWhatsApp={openConsultation}
      />
      {contentError && <p className="content-load-warning" role="status">{language === "hi" ? "कुछ नवीनतम वेबसाइट बदलाव लोड नहीं हो पाए। कृपया थोड़ी देर बाद पुनः प्रयास करें।" : "Some recent website updates could not be loaded. Please try again shortly."}</p>}
      <main>
        <section className="hero-section" id="home">
          <HeroCanvas />
          <div className="hero-grain" />
          <div className="hero-inner">
            <div className="hero-copy">
              <motion.p className="eyebrow hero-eyebrow" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
                <span className="eyebrow-dot" /> {text.heroEyebrow}
              </motion.p>
              <motion.h1 initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.64 }}>
                {text.heroTitle[0]}<br /><span>{text.heroTitle[1]}</span>
              </motion.h1>
              <motion.p className="hero-description" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.82 }}>
                {text.heroDescription} <strong>{doctorName}{settings.qualifications ? ` (${settings.qualifications})` : ""}.</strong>
              </motion.p>
              <motion.div className="hero-actions" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}>
                <a className="button button-dark" href={callUrl}><Phone size={17} /> {text.callNow} <ArrowUpRight size={15} /></a>
                <button className="button button-light" type="button" onClick={openConsultation}><MessageCircle size={17} /> {text.whatsapp}</button>
              </motion.div>
              <motion.div className="hero-note" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
                <span className="note-icon"><ShieldCheck size={17} /></span>
                <span>{text.heroNote[0]}<br /><strong>{text.heroNote[1]}</strong></span>
              </motion.div>
            </div>
            <motion.div className="hero-portrait" initial={{ opacity: 0, scale: 0.94, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 1, delay: 0.66 }}>
              <div className="portrait-halo" />
              <div className="portrait-orbit portrait-orbit--outer" aria-hidden="true" />
              <div className="portrait-orbit portrait-orbit--inner" aria-hidden="true" />
              <div className="hero-doctor-stage">
                <img
                  src={siteImage(content, settings.doctorPortraitId)}
                  alt={`${doctorName}${settings.qualifications ? `, ${settings.qualifications}` : ""}, portrait`}
                  loading="eager"
                  decoding="async"
                />
              </div>
              <div className="portrait-outline" />
              <div className="portrait-medical portrait-medical--activity" aria-hidden="true"><Heart size={19} /></div>
              <div className="portrait-medical portrait-medical--pill" aria-hidden="true"><Leaf size={19} /></div>
              <div className="portrait-medical portrait-medical--plus" aria-hidden="true"><Check size={19} /></div>
              <div className="portrait-caption"><span className="portrait-caption-mark portrait-caption-photo"><img src={siteImage(content, settings.doctorPortraitId)} alt="" decoding="async" /></span><span><strong>{doctorName}</strong><small>{[settings.qualifications, text.credential].filter(Boolean).join(" · ")}</small></span><span className="portrait-caption-check"><Check size={15} /></span></div>
              <motion.div className="floating-seal" animate={reduceMotion ? undefined : { y: [0, -9, 0], rotate: [0, 3, 0] }} transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}>
                <Leaf size={22} /><span>{language === "hi" ? "देखभाल,\nसंवेदनशीलता से" : "CARE, WITH\nINTENTION"}</span>
              </motion.div>
              <div className="portrait-sparkle sparkle-one"><Sparkles size={17} /></div>
              <div className="portrait-sparkle sparkle-two"><span>✦</span></div>
            </motion.div>
          </div>
          <div className="hero-bottom">
            <span>{settings.clinicAddress || text.location} <span className="hero-bottom-dot" /> {text.online}</span>
            <a href="#about">{text.discover} <ArrowDown size={15} /></a>
            <span>01 — 06</span>
          </div>
        </section>

        <section className="intro-ribbon" aria-label={language === "hi" ? "हमारे मूल्य" : "Our values"}>
          <span><Leaf size={17} /> {text.values[0]}</span><i />
          <span><Heart size={16} /> {text.values[1]}</span><i />
          <span><Sparkles size={17} /> {text.values[2]}</span><i />
          <span><ShieldCheck size={16} /> {text.values[3]}</span>
        </section>

        <section className="approach-section section-pad" id="about">
          <Reveal className="section-lead">
            <p className="eyebrow"><span className="eyebrow-number">01</span> {text.approachEyebrow}</p>
            <h2>{text.approachTitle[0]}<br /><em>{text.approachTitle[1]}</em></h2>
          </Reveal>
          <div className="approach-grid">
            <Reveal className="approach-copy">
              <p className="large-copy">{text.approachLarge}</p>
              <p>{localized(settings.introduction, language)}</p>
              <a className="text-link" href="#doctor">{text.meetDoctor} <ArrowRight size={16} /></a>
              <div className="approach-stat"><span className="stat-leaf"><Leaf size={23} /></span><span><strong>{text.careStat}</strong><small>{text.careStatSmall}</small></span></div>
            </Reveal>
            <Reveal className="approach-art" delay={0.12}>
              <div className="art-image-wrap">
                <img src={siteImage(content, settings.approachImageId)} alt={title(content.images.find((image) => image.id === settings.approachImageId) ?? content.images[0])} loading="lazy" />
                <div className="art-caption"><span>{text.artCaption}</span><ArrowUpRight size={17} /></div>
              </div>
              <div className="art-note"><span className="art-note-icon"><Heart size={20} /></span><span><strong>{text.artNote}</strong><small>{text.artNoteSmall}</small></span></div>
            </Reveal>
          </div>
        </section>

        <section className="doctor-section" id="doctor">
          <div className="doctor-photo-panel">
            <img src={siteImage(content, settings.doctorFeatureImageId)} alt={`${doctorName}${settings.qualifications ? `, ${settings.qualifications}` : ""}`} loading="lazy" />
            <div className="doctor-photo-stamp"><Leaf size={19} /><span>{language === "hi" ? "डॉक्टर से\nमिलें" : "MEET YOUR\nDOCTOR"}</span></div>
          </div>
          <Reveal className="doctor-copy">
            <p className="eyebrow"><span className="eyebrow-number">02</span> {text.doctorEyebrow}</p>
            <h2>{text.doctorTitle[0]}<br /><em>{text.doctorTitle[1]}</em></h2>
            <p className="large-copy">{text.doctorLarge} {doctorName}{settings.qualifications ? ` (${settings.qualifications})` : ""}.</p>
            <p>{localized(settings.introduction, language)}</p>
            <div className="doctor-credential"><span><Stethoscope size={20} /></span><div><strong>{doctorName}</strong><small>{[settings.qualifications, text.credential, settings.experience].filter(Boolean).join(" · ")}</small></div></div>
            <div className="doctor-character-card">
              <LazyDoctorScene label={text.dancingLabel} />
              <span>{text.studioGreeting}</span>
            </div>
            <a className="button button-dark" href={callUrl}><Phone size={16} /> {text.callNow} <ArrowUpRight size={15} /></a>
          </Reveal>
        </section>

        <section className="care-section section-pad" id="treatments">
          <Reveal className="section-lead care-heading">
            <p className="eyebrow"><span className="eyebrow-number">03</span> {text.careEyebrow}</p>
            <h2>{text.careTitle[0]}<br /><em>{text.careTitle[1]}</em></h2>
            <p>{text.careIntro}</p>
          </Reveal>
          <div className="care-grid">
            {treatments.map((treatment, index) => {
              const image = content.images.find((item) => item.id === treatment.imageId) ?? content.images.find((item) => item.id === "medicine-still-life");
              const category = content.categories.find((item) => item.id === treatment.categoryId);
              return (
                <Reveal key={treatment.id} delay={index % 2 ? 0.08 : 0}>
                  <article className={`care-card tone-${treatment.tone}`} id={treatment.id}>
                    <div className="care-card-media">
                      {image && <img src={siteImage(content, image.id)} alt={description(image)} loading="lazy" />}
                      <span className="care-card-index">{String(index + 1).padStart(2, "0")}</span>
                      <span className="care-card-icon"><Leaf size={19} /></span>
                    </div>
                    <div className="care-card-copy">
                      <p className="eyebrow">{localized(treatment.eyebrow, language)}{category ? ` · ${localized(category.name, language)}` : ""}</p>
                      <h3>{localized(treatment.title, language)}</h3>
                      <p>{localized(treatment.description, language)}</p>
                      <button type="button" onClick={openConsultation}>{text.askQuestion} <ArrowUpRight size={15} /></button>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
          <p className="care-disclaimer"><ShieldCheck size={17} /> {text.careDisclaimer}</p>
        </section>

        <section className="consult-section" id="online-consultation">
          <div className="consult-art">
            <img src={siteImage(content, settings.consultationImageId)} alt={description(content.images.find((image) => image.id === settings.consultationImageId) ?? content.images[0])} loading="lazy" />
            <span className="consult-art-stamp"><Leaf size={19} /> {language === "hi" ? "आपके लिए\nएक शांत पल" : "A QUIETER\nMOMENT FOR YOU"}</span>
          </div>
          <Reveal className="consult-copy">
            <p className="eyebrow"><span className="eyebrow-number">04</span> {text.consultEyebrow}</p>
            <h2>{text.consultTitle[0]}<br /><em>{text.consultTitle[1]}</em></h2>
            <p>{text.consultIntro}</p>
            <div className="consult-steps">
              {text.consultSteps.map(([heading, detail], index) => (
                <div key={heading}><span>{String(index + 1).padStart(2, "0")}</span><p><strong>{heading}</strong><small>{detail}</small></p></div>
              ))}
            </div>
            <button type="button" className="button button-dark" onClick={openConsultation}><MessageCircle size={17} /> {text.enquire} <ArrowUpRight size={15} /></button>
          </Reveal>
        </section>

        <section className="gallery-section section-pad" id="gallery">
          <Reveal className="gallery-heading">
            <div><p className="eyebrow"><span className="eyebrow-number">05</span> {text.galleryEyebrow}</p><h2>{text.galleryTitle[0]}<br /><em>{text.galleryTitle[1]}</em></h2></div>
            <p>{text.galleryIntro}</p>
          </Reveal>
          <div className="gallery-filters" role="group" aria-label={text.galleryFilterLabel}>
            <button type="button" className={galleryCategory === null ? "active" : ""} aria-pressed={galleryCategory === null} onClick={() => setGalleryCategory(null)}>
              {text.galleryAll}<span>{availableImages.length}</span>
            </button>
            {galleryCategories.map((category) => {
              const count = availableImages.filter((image) => image.categoryId === category.id).length;
              return (
                <button
                  type="button"
                  key={category.id}
                  className={galleryCategory === category.id ? "active" : ""}
                  aria-pressed={galleryCategory === category.id}
                  onClick={() => setGalleryCategory(category.id)}
                >
                  {localized(category.name, language)}<span>{count}</span>
                </button>
              );
            })}
          </div>
          {gallery.length === 0 && <p className="gallery-empty">{text.galleryEmpty}</p>}
          <div className="poster-gallery">
            {gallery.map((image, index) => {
              const posterPhoto = image.categoryId === "promotional" || image.categoryId === "practice";
              const imageSource = siteImage(content, image.id);
              const imageUnavailable = !imageSource || unavailableGalleryImages.has(imageSource);
              return (
                <Reveal key={image.id} delay={index % 3 * 0.04}>
                  <button type="button" className={`gallery-tile gallery-tile-${index + 1} ${posterPhoto ? "gallery-poster" : ""}`} onClick={() => setLightbox(image.id)} disabled={imageUnavailable} aria-label={`${language === "hi" ? "खोलें" : "Open"} ${title(image)}`}>
                    {imageUnavailable
                      ? <span className="gallery-image-fallback" role="status"><ImageOff size={23} /><span>{text.galleryImageUnavailable}</span></span>
                      : <img
                        src={imageSource}
                        alt={description(image)}
                        loading="lazy"
                        onError={() => setUnavailableGalleryImages((current) => new Set(current).add(imageSource))}
                      />}
                    <span className="gallery-tile-overlay"><span>{localized(content.categories.find((category) => category.id === image.categoryId)?.name ?? { en: "", hi: "" }, language)}<strong>{title(image)}</strong></span><ArrowUpRight size={17} /></span>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="contact-orb contact-orb-one" />
          <div className="contact-orb contact-orb-two" />
          <Reveal className="contact-content">
            <p className="eyebrow"><span className="eyebrow-number">06</span> {text.contactEyebrow}</p>
            <h2>{text.contactTitle[0]}<br /><em>{text.contactTitle[1]}</em></h2>
            <p>{text.contactIntro}</p>
            <div className="contact-buttons">
              <a className="button button-cream" href={callUrl}><Phone size={17} /> {text.callNow} <span>{settings.phone}</span></a>
              <button className="button button-outline" type="button" onClick={openConsultation}><MessageCircle size={17} /> {text.whatsapp} <ArrowUpRight size={15} /></button>
            </div>
            <div className="contact-social"><span><Clock3 size={15} /> {settings.consultationTimings || text.reachOut}</span>{instagramUrl && <a href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={16} /> @ayush.homeo <ArrowUpRight size={13} /></a>}</div>
            {(settings.clinicName || settings.clinicAddress || settings.email) && (
              <div className="clinic-details">
                {settings.clinicName && <span>{settings.clinicName}</span>}
                {settings.clinicAddress && <span>{settings.clinicAddress}</span>}
                {settings.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}
              </div>
            )}
          </Reveal>
          <div className="contact-flower" aria-hidden="true"><Leaf size={98} strokeWidth={0.7} /><span>✳</span></div>
        </section>

        <aside className="medical-disclaimer">
          <ShieldCheck size={18} />
          <p><strong>{text.healthNote}</strong> {text.disclaimer}</p>
          <a href={callUrl} aria-label={`${text.callNow} ${settings.phone}`}><Phone size={16} /> <span>{settings.phone}</span></a>
        </aside>
      </main>
      <PageFooter onAdmin={onAdmin} settings={settings} language={language} text={text} />
      <div className="floating-contact">
        <a className="float-call" href={callUrl} aria-label={`${text.callNow} ${settings.phone}`}><Phone size={19} /></a>
        <button className="float-whatsapp" type="button" onClick={openConsultation} aria-label={text.whatsapp}><MessageCircle size={21} /></button>
      </div>
      <AnimatePresence>
        {lightbox && (
          <motion.div className="preview-modal-backdrop gallery-lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLightbox(null)}>
            <motion.div className="preview-modal" initial={{ scale: 0.97 }} animate={{ scale: 1 }} exit={{ scale: 0.98 }} onClick={(event) => event.stopPropagation()}>
              <button type="button" className="preview-close" onClick={() => setLightbox(null)} aria-label={text.close}><X size={20} /></button>
              <img src={siteImage(content, lightbox)} alt={description(content.images.find((image) => image.id === lightbox) ?? content.images[0])} />
              <p>{title(content.images.find((image) => image.id === lightbox) ?? content.images[0])}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {consultationOpen && (
          <motion.div className="preview-modal-backdrop consultation-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setConsultationOpen(false)}>
            <motion.section className="consultation-modal" role="dialog" aria-modal="true" aria-labelledby="consultation-title" initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }} onClick={(event) => event.stopPropagation()}>
              <button type="button" className="preview-close" onClick={() => setConsultationOpen(false)} aria-label={text.close}><X size={20} /></button>
              <p className="eyebrow"><MessageCircle size={14} /> {text.whatsapp}</p>
              <h2 id="consultation-title">{text.messageTitle}</h2>
              <form onSubmit={submitConsultation}>
                <label htmlFor="patient-name">{text.name}</label>
                <input id="patient-name" value={patientName} onChange={(event) => setPatientName(event.target.value)} autoComplete="name" required maxLength={100} />
                <label htmlFor="appointment-date">{text.date}</label>
                <input id="appointment-date" type="date" value={appointmentDate} onChange={(event) => setAppointmentDate(event.target.value)} required min={new Date().toISOString().slice(0, 10)} />
                <label htmlFor="contact-number">{text.optionalPhone}</label>
                <input id="contact-number" type="tel" value={contactNumber} onChange={(event) => setContactNumber(event.target.value)} autoComplete="tel" maxLength={30} />
                <label htmlFor="message-preview">{text.messagePreview}</label>
                <textarea id="message-preview" value={makeWhatsAppMessage(language, patientName || "[Patient Name]", appointmentDate, contactNumber)} readOnly rows={8} />
                {consultationError && <p className="form-error" role="alert">{consultationError}</p>}
                <p className="consultation-privacy">{text.messagePrivacy}</p>
                <button className="button button-dark" type="submit"><MessageCircle size={17} /> {text.openWhatsApp} <ArrowUpRight size={15} /></button>
              </form>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default function App() {
  const [path, setPath] = useState<AppPath>(currentAppPath);
  const [content, setContent] = useState<CmsContent>(DEFAULT_CMS_CONTENT);
  const [contentError, setContentError] = useState(false);
  const [language, setLanguage] = useState<Language>(() => {
    const stored = window.localStorage.getItem("ayush-language");
    return stored === "en" || stored === "hi" ? stored : DEFAULT_CMS_CONTENT.settings.defaultLanguage;
  });
  const isAdmin = path === "/admin" || path === "/admin/login";

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const navigate = useCallback((nextPath: AppPath, replace = false) => {
    if (window.location.pathname !== nextPath) {
      if (replace) window.history.replaceState({}, "", nextPath);
      else window.history.pushState({}, "", nextPath);
    }
    setPath(nextPath);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (path !== "/") return;
    let active = true;
    async function loadContent() {
      try {
        const response = await fetch("/api/content", { cache: "no-store" });
        if (!response.ok) throw new Error(`Website content request failed (${response.status}).`);
        const payload: { content?: CmsContent } = await response.json();
        if (!payload.content) throw new Error("The website content response is incomplete.");
        if (active) {
          setContent(payload.content);
          setContentError(false);
          const storedLanguage = window.localStorage.getItem("ayush-language");
          setLanguage(storedLanguage === "en" || storedLanguage === "hi"
            ? storedLanguage
            : payload.content.settings.defaultLanguage);
        }
      } catch (error) {
        if (!active) return;
        console.error("Could not load current website content:", error);
        setContentError(true);
      }
    }
    void loadContent();
    window.addEventListener("focus", loadContent);
    return () => {
      active = false;
      window.removeEventListener("focus", loadContent);
    };
  }, [path]);

  useEffect(() => {
    if (isAdmin) document.body.classList.add("admin-body");
    else document.body.classList.remove("admin-body");
    return () => document.body.classList.remove("admin-body");
  }, [isAdmin]);

  useEffect(() => {
    document.documentElement.lang = language;
    if (path !== "/") return;
    document.title = `${localized(content.settings.websiteName, language)} | ${localized(content.settings.doctorName, language)}`;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (description) description.content = localized(content.settings.introduction, language);
  }, [content, language, path]);

  useEffect(() => {
    const handleBack = () => setPath(currentAppPath());
    window.addEventListener("popstate", handleBack);
    return () => window.removeEventListener("popstate", handleBack);
  }, []);

  function changeLanguage(nextLanguage: Language) {
    setLanguage(nextLanguage);
    window.localStorage.setItem("ayush-language", nextLanguage);
  }

  return (
    <AnimatePresence mode="wait">
      {path !== "/" ? (
        <motion.div key="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="admin-root">
          <AdminDashboard path={path} onNavigate={navigate} />
        </motion.div>
      ) : (
        <motion.div key="site" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <Website onAdmin={() => navigate("/admin/login")} content={content} onLanguageChange={changeLanguage} language={language} contentError={contentError} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
