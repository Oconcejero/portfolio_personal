export const MAX_VIDEO_BYTES = 1024 * 1024 * 1024; // 1 GB por vídeo

export function isDriveConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      process.env.GOOGLE_REFRESH_TOKEN &&
      process.env.GOOGLE_DRIVE_FOLDER_ID
  );
}

export function getDriveFolderId(): string {
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID?.trim();
  if (!folderId) {
    throw new Error("Falta la variable de entorno GOOGLE_DRIVE_FOLDER_ID.");
  }
  return folderId;
}

let cachedAccessToken: string | null = null;
let cachedExpiresAt = 0;

export async function getDriveAccessToken(): Promise<string> {
  if (!isDriveConfigured()) {
    throw new Error("Google Drive no está configurado en las variables de entorno.");
  }

  const now = Date.now();
  if (cachedAccessToken && now < cachedExpiresAt - 60_000) {
    return cachedAccessToken;
  }

  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
    client_secret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN!.trim(),
    grant_type: "refresh_token",
  });

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString(),
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok || !data?.access_token) {
    console.error("[pao40Drive] Error obteniendo access_token:", data);
    throw new Error("No se pudo autenticar con Google Drive.");
  }

  cachedAccessToken = data.access_token as string;
  cachedExpiresAt = now + (Number(data.expires_in) || 3500) * 1000;
  return cachedAccessToken;
}

export function getVideoExtension(fileName?: string, contentType?: string): string {
  const fromName = fileName?.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "");
  const allowedExts = new Set(["mp4", "mov", "webm", "m4v", "3gp", "mkv", "avi", "ogv"]);
  if (fromName && allowedExts.has(fromName)) {
    return fromName;
  }

  if (contentType?.includes("quicktime")) return "mov";
  if (contentType?.includes("webm")) return "webm";
  if (contentType?.includes("3gpp")) return "3gp";
  return "mp4";
}

export function buildDriveFileName(senderName: string, ext: string): string {
  const clean = senderName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9\s_-]/g, "")
    .trim()
    .replace(/\s+/g, "_")
    .slice(0, 45);

  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate()
  ).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(
    now.getMinutes()
  ).padStart(2, "0")}`;

  return `${clean || "video_pao40"}_${stamp}.${ext}`;
}
