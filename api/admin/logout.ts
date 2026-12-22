import type { VercelRequest, VercelResponse } from "../_lib/types.js";
import { clearSessionCookie, setNoStore } from "../_lib/admin.js";

export default function handler(request: VercelRequest, response: VercelResponse) {
  setNoStore(response);
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed." });
  }
  clearSessionCookie(response);
  return response.status(200).json({ authenticated: false });
}
