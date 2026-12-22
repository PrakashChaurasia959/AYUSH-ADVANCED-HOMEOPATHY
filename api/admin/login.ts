import type { VercelRequest, VercelResponse } from "../_lib/types.js";
import {
  authenticate,
  createSession,
  isAdminConfigurationError,
  setNoStore,
  setSessionCookie,
} from "../_lib/admin.js";

export default function handler(request: VercelRequest, response: VercelResponse) {
  setNoStore(response);
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed." });
  }
  const body =
    request.body && typeof request.body === "object" && !Array.isArray(request.body)
      ? request.body as Record<string, unknown>
      : {};
  const { phone, password } = body;
  if (typeof phone !== "string" || typeof password !== "string") {
    return response.status(400).json({ error: "Enter your mobile number and password." });
  }
  try {
    if (!authenticate(phone, password)) {
      return response.status(401).json({ error: "The mobile number or password is incorrect." });
    }
    setSessionCookie(response, createSession());
    return response.status(200).json({ authenticated: true });
  } catch (error) {
    if (isAdminConfigurationError(error)) {
      return response.status(503).json({ error: "Admin sign-in is not configured on this server." });
    }
    console.error("Admin login failed:", error);
    return response.status(500).json({ error: "Could not sign in. Please try again." });
  }
}
