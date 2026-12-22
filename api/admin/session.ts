import type { VercelRequest, VercelResponse } from "../_lib/types";
import { isAuthenticated, setNoStore } from "../_lib/admin";

export default function handler(request: VercelRequest, response: VercelResponse) {
  setNoStore(response);
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ error: "Method not allowed." });
  }
  return response.status(200).json({ authenticated: isAuthenticated(request) });
}
