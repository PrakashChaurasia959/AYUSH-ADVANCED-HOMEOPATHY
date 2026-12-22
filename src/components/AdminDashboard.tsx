import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  ImagePlus,
  Images,
  Leaf,
  LoaderCircle,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { defaultImageUrls, imageAssets } from "../data/images";

type Props = {
  path: "/admin" | "/admin/login";
  onNavigate: (path: "/" | "/admin" | "/admin/login", replace?: boolean) => void;
};

async function requestJson(url: string, init?: RequestInit) {
  const response = await fetch(url, { ...init, credentials: "same-origin" });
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
  if (!response.ok) {
    throw new Error(typeof payload.error === "string" ? payload.error : "The request could not be completed.");
  }
  return payload as { authenticated?: boolean; images?: Record<string, string>; url?: string; cleanupWarning?: string };
}

export default function AdminDashboard({ path, onNavigate }: Props) {
  const [images, setImages] = useState<Record<string, string>>(defaultImageUrls);
  const [pendingFiles, setPendingFiles] = useState<Record<string, File>>({});
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const fileInputs = useRef<Record<string, HTMLInputElement | null>>({});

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
        const result = await requestJson("/api/images");
        if (active && result.images) setImages({ ...defaultImageUrls, ...result.images });
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load the image library.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onNavigate, path]);

  useEffect(
    () => () => {
      Object.values(previews).forEach(URL.revokeObjectURL);
    },
    [previews],
  );

  function chooseFile(id: string, file?: File) {
    if (!file) return;
    setError("");
    setNotice("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG or WEBP image.");
      if (fileInputs.current[id]) fileInputs.current[id]!.value = "";
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Images must be 8 MB or smaller.");
      if (fileInputs.current[id]) fileInputs.current[id]!.value = "";
      return;
    }
    const preview = URL.createObjectURL(file);
    setPreviews((previous) => {
      if (previous[id]) URL.revokeObjectURL(previous[id]);
      return { ...previous, [id]: preview };
    });
    setPendingFiles((previous) => ({ ...previous, [id]: file }));
  }

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy((previous) => ({ ...previous, login: true }));
    try {
      const session = await requestJson("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });
      if (session.authenticated !== true) {
        throw new Error("The server did not confirm your sign-in.");
      }
      setAuthenticated(true);
      setPassword("");
      onNavigate("/admin");
      const result = await requestJson("/api/images");
      if (result.images) setImages({ ...defaultImageUrls, ...result.images });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not sign in.");
    } finally {
      setBusy((previous) => ({ ...previous, login: false }));
    }
  }

  async function signOut() {
    try {
      await requestJson("/api/admin/logout", { method: "POST" });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not sign out.");
      return;
    }
    setAuthenticated(false);
    setPhone("");
    setPassword("");
    onNavigate("/admin/login", true);
  }

  async function saveImage(id: string) {
    const file = pendingFiles[id];
    if (!file) {
      fileInputs.current[id]?.click();
      return;
    }
    setBusy((previous) => ({ ...previous, [id]: true }));
    setError("");
    setNotice("");
    try {
      const result = await requestJson(`/api/images?slot=${encodeURIComponent(id)}`, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!result.url) throw new Error("The server did not return the saved image.");
      setImages((previous) => ({ ...previous, [id]: result.url! }));
      setPendingFiles((previous) => {
        const next = { ...previous };
        delete next[id];
        return next;
      });
      setPreviews((previous) => {
        if (previous[id]) URL.revokeObjectURL(previous[id]);
        const next = { ...previous };
        delete next[id];
        return next;
      });
      if (fileInputs.current[id]) fileInputs.current[id]!.value = "";
      setNotice(result.cleanupWarning ?? "Image updated. The live website now uses the new image.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Image upload failed.");
    } finally {
      setBusy((previous) => ({ ...previous, [id]: false }));
    }
  }

  async function restoreImage(id: string) {
    setBusy((previous) => ({ ...previous, [id]: true }));
    setError("");
    setNotice("");
    try {
      const result = await requestJson(`/api/images/${encodeURIComponent(id)}`, { method: "DELETE" });
      setImages((previous) => ({ ...previous, [id]: defaultImageUrls[id] }));
      setPendingFiles((previous) => {
        const next = { ...previous };
        delete next[id];
        return next;
      });
      setNotice(result.cleanupWarning ?? "The supplied original image has been restored.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The image could not be restored.");
    } finally {
      setBusy((previous) => ({ ...previous, [id]: false }));
    }
  }

  if (loading) {
    return (
      <main className="admin-loading">
        <LoaderCircle className="spin" size={25} aria-hidden="true" />
        <p>Opening your private image library…</p>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="admin-login-page">
        <a className="admin-back-link" href="/" onClick={(event) => { event.preventDefault(); onNavigate("/"); }}>
          <ArrowLeft size={17} /> Back to the website
        </a>
        <section className="login-card">
          <div className="login-emblem"><Leaf size={25} /></div>
          <p className="eyebrow">PRIVATE IMAGE LIBRARY</p>
          <h1>Welcome back.</h1>
          <p className="login-subtitle">Sign in to manage website photography and artwork.</p>
          <form onSubmit={signIn} className="login-form">
            <label htmlFor="admin-mobile">Admin mobile number</label>
            <input id="admin-mobile" type="tel" autoComplete="username" inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} required />
            <label htmlFor="admin-password">Password</label>
            <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            {error && <p className="form-error" role="alert">{error}</p>}
            <button type="submit" className="button button-dark login-submit" disabled={busy.login}>
              {busy.login ? <LoaderCircle className="spin" size={18} /> : <ShieldCheck size={18} />}
              Sign in securely
            </button>
          </form>
          <p className="login-footnote"><ShieldCheck size={14} /> Private, image-only admin access</p>
        </section>
      </main>
    );
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <a className="brand-lockup" href="/" onClick={(event) => { event.preventDefault(); onNavigate("/"); }}>
          <span className="brand-mark"><Leaf size={21} /></span>
          <span><strong>AYUSH</strong><small>IMAGE STUDIO</small></span>
        </a>
        <div className="dashboard-header-actions">
          <span className="private-badge"><ShieldCheck size={15} /> Private workspace</span>
          <button type="button" className="button-quiet" onClick={signOut}><LogOut size={16} /> Sign out</button>
        </div>
      </header>
      <section className="dashboard-intro">
        <div>
          <p className="eyebrow">YOUR VISUAL LIBRARY</p>
          <h1>Images, thoughtfully arranged.</h1>
          <p>Replace or restore website images. Your changes appear across the live website as soon as they save.</p>
        </div>
        <div className="image-count"><Images size={20} /><span><strong>{imageAssets.length}</strong><small>image slots</small></span></div>
      </section>
      <div className="dashboard-notice" role="status" aria-live="polite">
        {error && <p className="form-error"><X size={15} />{error}</p>}
        {!error && notice && <p className="form-success"><Check size={15} />{notice}</p>}
        {!error && !notice && <p><ShieldCheck size={15} />Only images can be managed here. Site text and settings are read-only.</p>}
      </div>
      <section className="image-library" aria-label="Manage website images">
        {imageAssets.map((asset, index) => {
          const currentImage = previews[asset.id] ?? images[asset.id] ?? asset.src;
          const hasCustomImage = images[asset.id] !== defaultImageUrls[asset.id];
          const isBusy = Boolean(busy[asset.id]);
          return (
            <motion.article className="image-admin-card" key={asset.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * 0.035, 0.3) }}>
              <button type="button" className={`admin-image-preview ${asset.category === "Promotional poster" || asset.category === "Practice poster" || asset.category === "Doctor" ? "portrait-preview" : ""}`} onClick={() => setPreviewId(asset.id)} aria-label={`Preview ${asset.title}`}>
                <img src={currentImage} alt={asset.description} />
                <span className="preview-overlay"><Images size={17} /> Preview</span>
              </button>
              <div className="admin-card-info">
                <span className="admin-card-category">{asset.category}</span>
                <h2>{asset.title}</h2>
                <p>{pendingFiles[asset.id] ? `Ready to upload · ${pendingFiles[asset.id].name}` : "Shown on the public website"}</p>
              </div>
              <input
                ref={(element) => { fileInputs.current[asset.id] = element; }}
                className="visually-hidden"
                type="file"
                accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                onChange={(event) => chooseFile(asset.id, event.target.files?.[0])}
                aria-label={`Choose a replacement for ${asset.title}`}
              />
              <div className="admin-card-actions">
                <button type="button" className="button button-upload" onClick={() => pendingFiles[asset.id] ? void saveImage(asset.id) : fileInputs.current[asset.id]?.click()} disabled={isBusy}>
                  {isBusy ? <LoaderCircle className="spin" size={15} /> : pendingFiles[asset.id] ? <Check size={15} /> : hasCustomImage ? <Upload size={15} /> : <ImagePlus size={15} />}
                  {isBusy ? "Saving…" : pendingFiles[asset.id] ? "Save image" : hasCustomImage ? "Replace" : "Choose image"}
                </button>
                {pendingFiles[asset.id] && (
                  <button type="button" className="button button-cancel" onClick={() => {
                    setPendingFiles((previous) => { const next = { ...previous }; delete next[asset.id]; return next; });
                    setPreviews((previous) => { URL.revokeObjectURL(previous[asset.id]); const next = { ...previous }; delete next[asset.id]; return next; });
                    if (fileInputs.current[asset.id]) fileInputs.current[asset.id]!.value = "";
                  }} disabled={isBusy}><X size={15} /> Cancel</button>
                )}
                {hasCustomImage && !pendingFiles[asset.id] && (
                  <button type="button" className="button button-restore" onClick={() => void restoreImage(asset.id)} disabled={isBusy} aria-label={`Delete replacement and restore original ${asset.title}`}>
                    {isBusy ? <LoaderCircle className="spin" size={15} /> : <><Trash2 size={15} /><span>Delete</span><RotateCcw className="restore-icon" size={13} /></>}
                  </button>
                )}
              </div>
            </motion.article>
          );
        })}
      </section>
      <footer className="dashboard-footer"><Leaf size={15} /> Your original image files are preserved as safe restore points.</footer>
      <AnimatePresence>
        {previewId && (
          <motion.div className="preview-modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPreviewId(null)}>
            <motion.div className="preview-modal" initial={{ scale: 0.97, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.98 }} onClick={(event) => event.stopPropagation()}>
              <button type="button" className="preview-close" onClick={() => setPreviewId(null)} aria-label="Close preview"><X size={20} /></button>
              <img src={previews[previewId] ?? images[previewId]} alt={imageAssets.find((asset) => asset.id === previewId)?.description ?? ""} />
              <p>{imageAssets.find((asset) => asset.id === previewId)?.title}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
