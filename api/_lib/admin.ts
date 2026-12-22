import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import type { VercelRequest, VercelResponse } from "./types.js";

const cookieName = "ayush_admin_session";
const sessionLifetime = 8 * 60 * 60;

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

function matches(candidate: string, expected: string) {
  return timingSafeEqual(digest(candidate), digest(expected));
}

function sign(expiry: string, secret: string) {
  return createHmac("sha256", secret).update(expiry).digest("base64url");
}

export function setNoStore(response: VercelResponse) {
  response.setHeader("Cache-Control", "no-store, max-age=0");
  response.setHeader("X-Content-Type-Options", "nosniff");
}

export function authenticate(phone: string, password: string) {
  const adminPhone = process.env.ADMIN_PHONE;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPhone || !adminPassword) {
    throw new Error("Admin credentials are not configured.");
  }
  return matches(phone, adminPhone) && matches(password, adminPassword);
}

export function createSession() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is not configured.");
  const expiry = String(Math.floor(Date.now() / 1000) + sessionLifetime);
  return `${expiry}.${sign(expiry, secret)}`;
}

export function isAuthenticated(request: VercelRequest) {
  const session = request.cookies?.[cookieName];
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!session || !secret) return false;
  const [expiry, signature, extra] = session.split(".");
  if (!expiry || !signature || extra || !/^\d+$/.test(expiry)) return false;
  if (Number(expiry) <= Math.floor(Date.now() / 1000)) return false;
  return matches(signature, sign(expiry, secret));
}

export function setSessionCookie(response: VercelResponse, value: string) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  response.setHeader(
    "Set-Cookie",
    `${cookieName}=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${sessionLifetime}${secure}`,
  );
}

export function clearSessionCookie(response: VercelResponse) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  response.setHeader(
    "Set-Cookie",
    `${cookieName}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${secure}`,
  );
}

export function requireAdmin(request: VercelRequest, response: VercelResponse) {
  setNoStore(response);
  if (isAuthenticated(request)) return true;
  response.status(401).json({ error: "Please sign in to manage images." });
  return false;
}

export function isAdminConfigurationError(error: unknown) {
  return error instanceof Error && error.message.includes("not configured");
}
