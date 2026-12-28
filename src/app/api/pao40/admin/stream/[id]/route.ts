import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/pao40Auth";
import {
  getDriveAccessToken,
  getDriveFolderId,
  isDriveConfigured,
} from "@/lib/pao40Drive";

const DRIVE_ID_REGEX = /^[a-zA-Z0-9_-]{10,100}$/;

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "No autorizado." }, { status: 401 });
    }

    if (!isDriveConfigured()) {
      return NextResponse.json({ error: "Google Drive no configurado." }, { status: 503 });
    }

    const { id } = await context.params;
    if (!DRIVE_ID_REGEX.test(id)) {
      return NextResponse.json({ error: "ID inválido." }, { status: 400 });
    }

    const accessToken = await getDriveAccessToken();
    const folderId = getDriveFolderId();

    const metaRes = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?fields=id,name,mimeType,parents`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      }
    );

    if (!metaRes.ok) {
      return NextResponse.json({ error: "Vídeo no encontrado." }, { status: 404 });
    }

    const meta = await metaRes.json();
    const parents = (meta?.parents ?? []) as string[];
    if (!parents.includes(folderId)) {
      return NextResponse.json({ error: "No permitido." }, { status: 403 });
    }

    const upstreamHeaders: Record<string, string> = {
      Authorization: `Bearer ${accessToken}`,
    };
    const range = request.headers.get("range");
    if (range) {
      upstreamHeaders.Range = range;
    }

    const upstream = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?alt=media`,
      {
        headers: upstreamHeaders,
        cache: "no-store",
      }
    );

    if (!upstream.ok && upstream.status !== 206) {
      return NextResponse.json({ error: "No se pudo leer el vídeo." }, { status: 502 });
    }

    const responseHeaders = new Headers();
    responseHeaders.set(
      "Content-Type",
      upstream.headers.get("content-type") || meta.mimeType || "video/mp4"
    );
    responseHeaders.set("Accept-Ranges", "bytes");
    responseHeaders.set("Cache-Control", "private, max-age=300");

    const contentLength = upstream.headers.get("content-length");
    if (contentLength) responseHeaders.set("Content-Length", contentLength);

    const contentRange = upstream.headers.get("content-range");
    if (contentRange) responseHeaders.set("Content-Range", contentRange);

    const url = new URL(request.url);
    if (url.searchParams.get("download") === "1") {
      const safeName = String(meta.name || "video_pao40.mp4").replace(/"/g, "");
      responseHeaders.set("Content-Disposition", `attachment; filename="${safeName}"`);
    }

    return new Response(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (err) {
    console.error("[pao40/admin/stream] Error:", err);
    return NextResponse.json({ error: "Error reproduciendo el vídeo." }, { status: 500 });
  }
}
