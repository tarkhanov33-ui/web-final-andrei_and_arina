// ============================================================================
// MINIMAL API CLIENT (registration-scoped)
//
// WHY THIS IS SIMPLER THAN THE FULL APP-WIDE CLIENT WOULD BE: registration
// is a PUBLIC endpoint (see backend user.routes.ts — no authMiddleware on
// POST /register). It needs no Authorization header, no token rotation
// handling, and no credentials cookie at all. Building the full
// auth-aware client (used by the dashboard) here would be dead weight for
// a form anonymous visitors use.
// ============================================================================
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export type RegistrantType = "defib_with_lora" | "defib_without_lora" | "lora_only";

export interface RegisterUserPayload {
  firstName: string;
  lastName?: string;
  mobilePhone: string;
  loraId?: string;
  registrantType: RegistrantType;
}

export async function registerVolunteer(payload: RegisterUserPayload) {
  const response = await fetch(`${API_BASE_URL}/api/users/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Registration failed.");
  }
  return data.user;
}
