import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "pao40_admin_session";
const TOKEN_PAYLOAD = "pao40-admin-session-v1";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isAdminPasswordConfigured(): boolean {
  return Boolean(process.env.PAO40_ADMIN_PASSWORD?.trim());
}

export function verifyAdminPassword(password: string): boolean {
  const expected = process.env.PAO40_ADMIN_PASSWORD;
  if (!expected || !password) return false;
  return safeEqual(password, expected);
}

export function createAdminSessionToken(): string {
  const secret = process.env.PAO40_ADMIN_PASSWORD;
  if (!secret) {
    throw new Error("Falta la variable de entorno PAO40_ADMIN_PASSWORD.");
  }
  return crypto.createHmac("sha256", secret).update(TOKEN_PAYLOAD).digest("hex");
}

export async function isAdminAuthenticated(): Promise<boolean> {
  if (!isAdminPasswordConfigured()) return false;
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return false;

  const expected = createAdminSessionToken();
  return safeEqual(token, expected);
}

export function verifyDeleteToken(expected: string, provided: string): boolean {
  if (!expected || !provided) return false;
  return safeEqual(expected, provided);
}
