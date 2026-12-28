import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  buildDriveFileName,
  getDriveAccessToken,
  getDriveFolderId,
  getVideoExtension,
  isDriveConfigured,
  MAX_VIDEO_BYTES,
} from "@/lib/pao40Drive";

export async function POST(request: Request) {
  try {
    if (!isDriveConfigured()) {
      return NextResponse.json(
        { error: "Google Drive aún no está configurado en el servidor." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const fileName = typeof body?.fileName === "string" ? body.fileName : "video.mp4";
    const rawContentType = typeof body?.contentType === "string" ? body.contentType.trim() : "";
    const fileSize = typeof body?.fileSize === "number" ? body.fileSize : 0;

    if (!name || name.length > 60) {
      return NextResponse.json(
        { error: "Escribe tu nombre (máximo 60 caracteres)." },
        { status: 400 }
      );
    }

    if (fileSize <= 0 || fileSize > MAX_VIDEO_BYTES) {
      return NextResponse.json(
        { error: "El vídeo debe pesar menos de 1 GB." },
        { status: 400 }
      );
    }

    const ext = getVideoExtension(fileName, rawContentType);
    const contentType = rawContentType.startsWith("video/")
      ? rawContentType
      : ext === "mov"
        ? "video/quicktime"
        : ext === "webm"
          ? "video/webm"
          : "video/mp4";

    const accessToken = await getDriveAccessToken();
    const folderId = getDriveFolderId();
    const deleteToken = crypto.randomBytes(16).toString("hex");
    const driveFileName = buildDriveFileName(name, ext);
    const uploadedAt = new Date().toISOString();

    const requestOrigin = request.headers.get("origin") || "";
    const headers: Record<string, string> = {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Type": contentType,
      "X-Upload-Content-Length": String(fileSize),
    };
    if (requestOrigin) {
      headers.Origin = requestOrigin;
    }

    const metadata = {
      name: driveFileName,
      parents: [folderId],
      appProperties: {
        pao40: "1",
        senderName: name,
        deleteToken,
        uploadedAt,
      },
    };

    const initRes = await fetch(
      "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,size,createdTime",
      {
        method: "POST",
        headers,
        body: JSON.stringify(metadata),
        cache: "no-store",
      }
    );

    const uploadUrl = initRes.headers.get("location");
    if (!initRes.ok || !uploadUrl) {
      const errText = await initRes.text();
      console.error("[pao40/upload-url] Error iniciando subida en Drive:", initRes.status, errText);
      return NextResponse.json(
        { error: "No se pudo iniciar la subida en Google Drive." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      uploadUrl,
      deleteToken,
      contentType,
      driveFileName,
      uploadedAt,
    });
  } catch (err) {
    console.error("[pao40/upload-url] Error:", err);
    return NextResponse.json(
      { error: "No se pudo preparar la subida. Inténtalo de nuevo." },
      { status: 500 }
    );
  }
}
