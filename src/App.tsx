import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  Heart,
  Instagram,
  Leaf,
  Menu,
  MessageCircle,
  Pill,
  Phone,
  Plus,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  X,
} from "lucide-react";
import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import AdminDashboard from "./components/AdminDashboard";
import { defaultImageUrls, getImageUrl, imageAssets } from "./data/images";

const LeafCanvas = lazy(() => import("./components/LeafCanvas"));

function HeroCanvas() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 180);
    return () => window.clearTimeout(timer);
  }, []);

  return ready ? <Suspense fallback={null}><LeafCanvas /></Suspense> : null;
}

const callUrl = "tel:+916203944688";
const whatsappUrl = "https://wa.me/916203944688";
const instagramUrl = "https://www.instagram.com/ayush.homeo/";

type AppPath = "/" | "/admin" | "/admin/login";

function currentAppPath(): AppPath {
  const pathname = window.location.pathname.replace(/\/+$/, "") || "/";
  return pathname === "/admin" || pathname === "/admin/login" ? pathname : "/";
}

const concernCards = [
  {
    id: "pcos",
    number: "01",
    eyebrow: "HORMONAL HEALTH",
    title: "PCOD / PCOS",
    text: "A private, unhurried conversation about cycle changes, PCOS-related concerns and the support you are looking for.",
    image: "pcos-poster",
    imageAlt: "Supplied PCOS educational poster",
    tone: "sage",
  },
  {
    id: "womens-health",
    number: "02",
    eyebrow: "WOMEN'S WELLNESS",
    title: "Women's health",
    text: "Thoughtful consultations for menstrual and hormonal health, with space to discuss what matters to you.",
    image: "wellness-illustration",
    imageAlt: "Illustration created for the women's wellness section",
    tone: "cream",
  },
  {
    id: "hair-fall",
    number: "03",
    eyebrow: "HAIR & SCALP",
    title: "Hair fall",
    text: "Discuss changes in hair and scalp health and the personal factors that may be worth considering.",
    image: "hair-poster",
    imageAlt: "Supplied hair and scalp care poster",
    tone: "rose",
  },
  {
    id: "fatty-liver",
    number: "04",
    eyebrow: "LIVER HEALTH",
    title: "Fatty liver",
    text: "A conversation about your concerns and next steps, alongside appropriate medical assessment and follow-up.",
    image: "digestive-health",
    imageAlt: "Supplied digestive health educational poster",
    tone: "sage",
  },
  {
    id: "mental-wellness",
    number: "05",
    eyebrow: "MIND & WELLBEING",
    title: "Mental wellness",
    text: "A supportive space to discuss stress, rest and wellbeing. Urgent mental health needs deserve immediate professional care.",
    image: "cycles-poster",
    imageAlt: "Supplied educational health poster",
    tone: "cream",
  },
  {
    id: "skin-problems",
    number: "06",
    eyebrow: "SKIN HEALTH",
    title: "Skin concerns",
    text: "Talk through skin concerns and your health history with an individual consultation focused on your needs.",
    image: "care-poster",
    imageAlt: "Supplied poster about individualized consultations",
    tone: "rose",
  },
  {
    id: "general-care",
    number: "07",
    eyebrow: "EVERYDAY WELLBEING",
    title: "General care",
    text: "For general health questions and long-standing concerns, discuss your situation and suitable next steps.",
    image: "medicine-still-life",
    imageAlt: "Illustration created for the homeopathic care section",
    tone: "sage",
  },
];

const galleryImages = imageAssets.filter((asset) =>
  ["brand-poster", "doctor-feature", "doctor-profile", "digestive-health", "pcos-poster", "cycles-poster", "care-poster", "hair-poster", "social-poster"].includes(asset.id),
);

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

function useImageOverrides() {
  const [images, setImages] = useState<Record<string, string>>(defaultImageUrls);
  useEffect(() => {
    let active = true;
    fetch("/api/images", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Image library request failed (${response.status}).`);
        const payload: { images?: Record<string, string> } = await response.json();
        if (active && payload.images) setImages((current) => ({ ...current, ...payload.images }));
      })
      .catch((error: unknown) => {
        if (!import.meta.env.DEV) console.error("Could not load saved image replacements:", error);
      });
    return () => { active = false; };
  }, []);
  return images;
}

function Header({ onAdmin }: { onAdmin: () => void }) {
  const [open, setOpen] = useState(false);
  const nav = [
    ["Our approach", "#about"],
    ["Areas of care", "#treatments"],
    ["Our story", "#doctor"],
    ["Gallery", "#gallery"],
    ["Contact", "#contact"],
  ];
  return (
    <header className="site-header">
      <a className="brand-lockup" href="#home" aria-label="Ayush Advanced Homeopathy home">
        <span className="brand-mark"><Leaf size={22} strokeWidth={1.7} /></span>
        <span className="brand-name"><strong>AYUSH</strong><small>ADVANCED HOMEOPATHY</small></span>
      </a>
      <nav className={`desktop-nav ${open ? "nav-open" : ""}`} aria-label="Main navigation">
        {nav.map(([title, href]) => (
          <a href={href} key={href} onClick={() => setOpen(false)}>{title}</a>
        ))}
        <a className="nav-cta" href={callUrl}><Phone size={15} /> Speak with us</a>
      </nav>
      <button className="menu-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}>
        {open ? <X size={23} /> : <Menu size={23} />}
      </button>
      <button className="admin-shortcut" onClick={onAdmin} title="Open image library">Admin</button>
    </header>
  );
}

function PageFooter({ onAdmin }: { onAdmin: () => void }) {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <a className="brand-lockup footer-brand" href="#home">
          <span className="brand-mark"><Leaf size={22} strokeWidth={1.7} /></span>
          <span className="brand-name"><strong>AYUSH</strong><small>ADVANCED HOMEOPATHY</small></span>
        </a>
        <p>Thoughtful conversations.<br />Care that starts with listening.</p>
        <a className="footer-phone" href={callUrl}><Phone size={16} /> +91 62039 44688</a>
        <a className="instagram-link" href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={16} /> @ayush.homeo <ArrowUpRight size={14} /></a>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Ayush Advanced Homeopathy</span>
        <p>Consultations do not replace emergency or evidence-based medical care.</p>
        <button type="button" onClick={onAdmin}>Image library</button>
      </div>
    </footer>
  );
}

function Website({ onAdmin, images }: { onAdmin: () => void; images: Record<string, string> }) {
  const [lightbox, setLightbox] = useState<string | null>(null);
  return (
    <>
      <Header onAdmin={onAdmin} />
      <main>
        <section className="hero-section" id="home">
          <HeroCanvas />
          <div className="hero-grain" />
          <div className="hero-inner">
            <div className="hero-copy">
              <motion.p className="eyebrow hero-eyebrow" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
                <span className="eyebrow-dot" /> A MORE PERSONAL APPROACH TO WELLBEING
              </motion.p>
              <motion.h1 initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.64 }}>
                Natural healing.<br />
                <span>Complete care.</span>
              </motion.h1>
              <motion.p className="hero-description" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.82 }}>
                A thoughtful space to talk about your health, understand your concerns and explore care with <strong>Dr. Ayush Yadav (BHMS).</strong>
              </motion.p>
              <motion.div className="hero-actions" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}>
                <a className="button button-dark" href={callUrl}><Phone size={17} /> Call now <ArrowUpRight size={15} /></a>
                <a className="button button-light" href={whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={17} /> WhatsApp us</a>
              </motion.div>
              <motion.div className="hero-note" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
                <span className="note-icon"><ShieldCheck size={17} /></span>
                <span>One-to-one conversations<br /><strong>Online consultation information available</strong></span>
              </motion.div>
            </div>
            <motion.div className="hero-portrait" initial={{ opacity: 0, scale: 0.94, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 1, delay: 0.66 }}>
              <div className="portrait-halo" />
              <div className="portrait-orbit portrait-orbit--outer" aria-hidden="true" />
              <div className="portrait-orbit portrait-orbit--inner" aria-hidden="true" />
              <div className="portrait-cutout">
                <img src={getImageUrl("doctor-portrait", images)} alt="Portrait of Dr. Ayush Yadav" fetchPriority="high" decoding="async" />
              </div>
              <div className="portrait-outline" />
              <div className="portrait-medical portrait-medical--activity" aria-hidden="true"><Activity size={19} /></div>
              <div className="portrait-medical portrait-medical--pill" aria-hidden="true"><Pill size={19} /></div>
              <div className="portrait-medical portrait-medical--plus" aria-hidden="true"><Plus size={19} /></div>
              <div className="portrait-caption"><span className="portrait-caption-mark"><Stethoscope size={18} /></span><span><strong>Dr. Ayush Yadav</strong><small>BHMS · Homeopathic physician</small></span><span className="portrait-caption-check"><Check size={15} /></span></div>
              <motion.div className="floating-seal" animate={{ y: [0, -9, 0], rotate: [0, 3, 0] }} transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}>
                <Leaf size={22} /><span>CARE, WITH<br />INTENTION</span>
              </motion.div>
              <div className="portrait-sparkle sparkle-one"><Sparkles size={17} /></div>
              <div className="portrait-sparkle sparkle-two"><span>✦</span></div>
            </motion.div>
          </div>
          <div className="hero-bottom">
            <span>AGRA · INDIA <span className="hero-bottom-dot" /> ONLINE CONSULTATIONS</span>
            <a href="#about">DISCOVER OUR APPROACH <ArrowDown size={15} /></a>
            <span>01 — 06</span>
          </div>
        </section>

        <section className="intro-ribbon" aria-label="Our values">
          <span><Leaf size={17} /> LISTEN FIRST</span><i />
          <span><Heart size={16} /> INDIVIDUAL ATTENTION</span><i />
          <span><Sparkles size={17} /> THOUGHTFUL GUIDANCE</span><i />
          <span><ShieldCheck size={16} /> YOUR WELLBEING, RESPECTED</span>
        </section>

        <section className="approach-section section-pad" id="about">
          <Reveal className="section-lead">
            <p className="eyebrow"><span className="eyebrow-number">01</span> A CAREFUL, HUMAN APPROACH</p>
            <h2>Every health story<br />deserves <em>to be heard.</em></h2>
          </Reveal>
          <div className="approach-grid">
            <Reveal className="approach-copy">
              <p className="large-copy">Good conversations make room for the whole person — their history, daily life, questions and hopes.</p>
              <p>At Ayush Advanced Homeopathy, consultations with Dr. Ayush Yadav begin with listening. Together, you can talk through your concerns and discuss appropriate next steps for your care.</p>
              <a className="text-link" href="#doctor">Meet your doctor <ArrowRight size={16} /></a>
              <div className="approach-stat"><span className="stat-leaf"><Leaf size={23} /></span><span><strong>Care, not a template.</strong><small>Time for your questions and story.</small></span></div>
            </Reveal>
            <Reveal className="approach-art" delay={0.12}>
              <div className="art-image-wrap">
                <img src={getImageUrl("medicine-still-life", images)} alt="Original botanical illustration of a homeopathic medicine bottle" />
                <div className="art-caption"><span>SMALL DETAILS. A MORE PERSONAL CONVERSATION.</span><ArrowUpRight size={17} /></div>
              </div>
              <div className="art-note"><span className="art-note-icon"><Heart size={20} /></span><span><strong>Care begins with a conversation.</strong><small>There is no one-size-fits-all health story.</small></span></div>
            </Reveal>
          </div>
        </section>

        <section className="doctor-section" id="doctor">
          <div className="doctor-photo-panel">
            <img src={getImageUrl("doctor-feature", images)} alt="Dr. Ayush Yadav, BHMS, featured in the supplied clinic portrait" />
            <div className="doctor-photo-stamp"><Leaf size={19} /><span>MEET YOUR<br />DOCTOR</span></div>
          </div>
          <Reveal className="doctor-copy">
            <p className="eyebrow"><span className="eyebrow-number">02</span> A FACE TO YOUR CARE</p>
            <h2>Care is personal.<br /><em>So is your doctor.</em></h2>
            <p className="large-copy">Meet Dr. Ayush Yadav (BHMS).</p>
            <p>Your consultation is a chance to share what is going on, ask questions and talk through your concerns. Each conversation starts with your experience — not assumptions.</p>
            <div className="doctor-credential"><span><Stethoscope size={20} /></span><div><strong>Dr. Ayush Yadav</strong><small>BHMS · Homeopathic physician</small></div></div>
            <a className="button button-dark" href={callUrl}><Phone size={16} /> Call to enquire <ArrowUpRight size={15} /></a>
          </Reveal>
        </section>

        <section className="care-section section-pad" id="treatments">
          <Reveal className="section-lead care-heading">
            <p className="eyebrow"><span className="eyebrow-number">03</span> AREAS OF CARE</p>
            <h2>Start with what’s<br /><em>on your mind.</em></h2>
            <p>Explore some of the concerns people may wish to discuss. A consultation can help you talk through your needs and appropriate next steps.</p>
          </Reveal>
          <div className="care-grid">
            {concernCards.map((card, index) => (
              <Reveal key={card.id} delay={index % 2 ? 0.08 : 0}>
                <article className={`care-card tone-${card.tone}`} id={card.id}>
                  <div className="care-card-media">
                    <img src={getImageUrl(card.image, images)} alt={card.imageAlt} loading="lazy" />
                    <span className="care-card-index">{card.number}</span>
                    <span className="care-card-icon"><Leaf size={19} /></span>
                  </div>
                  <div className="care-card-copy">
                    <p className="eyebrow">{card.eyebrow}</p>
                    <h3>{card.title}</h3>
                    <p>{card.text}</p>
                    <a href={whatsappUrl} target="_blank" rel="noreferrer" aria-label={`Ask about ${card.title} on WhatsApp`}>Ask a question <ArrowUpRight size={15} /></a>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          <p className="care-disclaimer"><ShieldCheck size={17} /> These are topics for a consultation, not promises of treatment outcomes. Homeopathy is not a substitute for evidence-based medical care.</p>
        </section>

        <section className="consult-section" id="online-consultation">
          <div className="consult-art">
            <img src={getImageUrl("botanical-hero", images)} alt="Original green botanical artwork created for Ayush Advanced Homeopathy" loading="lazy" />
            <span className="consult-art-stamp"><Leaf size={19} /> A QUIETER<br />MOMENT FOR YOU</span>
          </div>
          <Reveal className="consult-copy">
            <p className="eyebrow"><span className="eyebrow-number">04</span> CARE, WHERE YOU ARE</p>
            <h2>Let’s talk.<br /><em>From wherever you are.</em></h2>
            <p>Online consultation enquiries are welcome. Get in touch directly to ask about availability and the best way to arrange a conversation.</p>
            <div className="consult-steps">
              <div><span>01</span><p><strong>Say hello</strong><small>Call or message with your enquiry.</small></p></div>
              <div><span>02</span><p><strong>Find a time</strong><small>Ask about consultation availability.</small></p></div>
              <div><span>03</span><p><strong>Have a conversation</strong><small>Share your questions in your own words.</small></p></div>
            </div>
            <a className="button button-dark" href={whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={17} /> Enquire on WhatsApp <ArrowUpRight size={15} /></a>
          </Reveal>
        </section>

        <section className="gallery-section section-pad" id="gallery">
          <Reveal className="gallery-heading">
            <div><p className="eyebrow"><span className="eyebrow-number">05</span> A CLOSER LOOK</p><h2>Stories, care &<br /><em>little details.</em></h2></div>
            <p>A collection of original practice images and helpful health posters. Tap any image to take a closer look.</p>
          </Reveal>
          <div className="poster-gallery">
            {galleryImages.map((asset, index) => {
              const posterPhoto = ["brand-poster", "doctor-profile", "digestive-health", "pcos-poster", "cycles-poster", "care-poster", "hair-poster", "social-poster"].includes(asset.id);
              return (
                <Reveal key={asset.id} delay={index % 3 * 0.07}>
                  <button type="button" className={`gallery-tile gallery-tile-${index + 1} ${posterPhoto ? "gallery-poster" : ""}`} onClick={() => setLightbox(asset.id)} aria-label={`Open ${asset.title}`}>
                    <img src={getImageUrl(asset.id, images)} alt={asset.description} loading="lazy" />
                    <span className="gallery-tile-overlay"><span>{asset.category}<strong>{asset.title}</strong></span><ArrowUpRight size={17} /></span>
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
            <p className="eyebrow"><span className="eyebrow-number">06</span> A FIRST CONVERSATION</p>
            <h2>Whenever you’re ready,<br /><em>we’re here to listen.</em></h2>
            <p>Questions about the practice or online consultations? Get in touch directly — no contact form, just a conversation.</p>
            <div className="contact-buttons">
              <a className="button button-cream" href={callUrl}><Phone size={17} /> Call <span>+91 62039 44688</span></a>
              <a className="button button-outline" href={whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={17} /> Message us on WhatsApp <ArrowUpRight size={15} /></a>
            </div>
            <div className="contact-social"><span><Clock3 size={15} /> Reach out to ask about availability</span><a href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={16} /> @ayush.homeo <ArrowUpRight size={13} /></a></div>
          </Reveal>
          <div className="contact-flower" aria-hidden="true"><Leaf size={98} strokeWidth={0.7} /><span>✳</span></div>
        </section>

        <aside className="medical-disclaimer">
          <ShieldCheck size={18} />
          <p><strong>An important note about your health:</strong> Website information is general and not medical advice. Homeopathy has not been shown to be effective for treating health conditions. It should not replace or delay proven medical treatment. Speak with a qualified medical professional about your care; seek urgent help for emergencies.</p>
          <a href={callUrl} aria-label="Call +91 62039 44688"><Phone size={16} /> <span>+91 62039 44688</span></a>
        </aside>
      </main>
      <PageFooter onAdmin={onAdmin} />
      <div className="floating-contact">
        <a className="float-call" href={callUrl} aria-label="Call +91 62039 44688"><Phone size={19} /></a>
        <a className="float-whatsapp" href={whatsappUrl} target="_blank" rel="noreferrer" aria-label="Chat with Ayush Advanced Homeopathy on WhatsApp"><MessageCircle size={21} /></a>
      </div>
      <AnimatePresence>
        {lightbox && (
          <motion.div className="preview-modal-backdrop gallery-lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLightbox(null)}>
            <motion.div className="preview-modal" initial={{ scale: 0.97 }} animate={{ scale: 1 }} exit={{ scale: 0.98 }} onClick={(event) => event.stopPropagation()}>
              <button type="button" className="preview-close" onClick={() => setLightbox(null)} aria-label="Close image"><X size={20} /></button>
              <img src={getImageUrl(lightbox, images)} alt={imageAssets.find((asset) => asset.id === lightbox)?.description ?? ""} />
              <p>{imageAssets.find((asset) => asset.id === lightbox)?.title}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default function App() {
  const [path, setPath] = useState<AppPath>(currentAppPath);
  const images = useImageOverrides();
  const isAdmin = path === "/admin" || path === "/admin/login";
  const navigate = useCallback((nextPath: AppPath, replace = false) => {
    if (window.location.pathname !== nextPath) {
      if (replace) window.history.replaceState({}, "", nextPath);
      else window.history.pushState({}, "", nextPath);
    }
    setPath(nextPath);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (isAdmin) document.body.classList.add("admin-body");
    else document.body.classList.remove("admin-body");
    return () => document.body.classList.remove("admin-body");
  }, [isAdmin]);

  useEffect(() => {
    const handleBack = () => setPath(currentAppPath());
    window.addEventListener("popstate", handleBack);
    return () => window.removeEventListener("popstate", handleBack);
  }, []);

  return (
    <AnimatePresence mode="wait">
      {path !== "/" ? (
        <motion.div key="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="admin-root">
          <AdminDashboard path={path} onNavigate={navigate} />
        </motion.div>
      ) : (
        <motion.div key="site" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <Website onAdmin={() => navigate("/admin/login")} images={images} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
