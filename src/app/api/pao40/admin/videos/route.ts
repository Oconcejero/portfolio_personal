import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/pao40Auth";
import {
  getDriveAccessToken,
  getDriveFolderId,
  isDriveConfigured,
} from "@/lib/pao40Drive";

const DRIVE_ID_REGEX = /^[a-zA-Z0-9_-]{10,100}$/;

interface DriveFileItem {
  id: string;
  name: string;
  mimeType?: string;
  size?: string;
  createdTime?: string;
  appProperties?: {
    pao40?: string;
    senderName?: string;
    uploadedAt?: string;
  };
}

export async function GET() {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "No autorizado." }, { status: 401 });
    }

    if (!isDriveConfigured()) {
      return NextResponse.json(
        { error: "Google Drive no está configurado en el servidor." },
        { status: 503 }
      );
    }

    const accessToken = await getDriveAccessToken();
    const folderId = getDriveFolderId();

    const q = `'${folderId}' in parents and trashed = false`;
    const params = new URLSearchParams({
      q,
      fields: "files(id,name,mimeType,size,createdTime,appProperties)",
      orderBy: "createdTime desc",
      pageSize: "100",
    });

    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      }
    );

    const data = await res.json();
    if (!res.ok) {
      console.error("[pao40/admin/videos GET] Drive error:", data);
      return NextResponse.json(
        { error: "No se pudieron listar los vídeos de Google Drive." },
        { status: 500 }
      );
    }

    const files = (data.files ?? []) as DriveFileItem[];

    const videos = files
      .filter((f) => !f.mimeType || f.mimeType.startsWith("video/"))
      .map((f) => ({
        id: f.id,
        name: f.appProperties?.senderName || f.name.replace(/\.[^.]+$/, ""),
        fileName: f.name,
        contentType: f.mimeType || "video/mp4",
        fileSize: Number(f.size) || 0,
        uploadedAt: f.appProperties?.uploadedAt || f.createdTime || new Date().toISOString(),
        playUrl: `/api/pao40/admin/stream/${encodeURIComponent(f.id)}`,
        downloadUrl: `/api/pao40/admin/stream/${encodeURIComponent(f.id)}?download=1`,
        driveUrl: `https://drive.google.com/file/d/${encodeURIComponent(f.id)}/view`,
      }));

    return NextResponse.json({ videos });
  } catch (err) {
    console.error("[pao40/admin/videos GET] Error:", err);
    return NextResponse.json(
      { error: "No se pudieron cargar los vídeos." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "No autorizado." }, { status: 401 });
    }

    if (!isDriveConfigured()) {
      return NextResponse.json(
        { error: "Google Drive no está configurado en el servidor." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const id = typeof body?.id === "string" ? body.id.trim() : "";

    if (!DRIVE_ID_REGEX.test(id)) {
      return NextResponse.json({ error: "ID inválido." }, { status: 400 });
    }

    const accessToken = await getDriveAccessToken();
    const folderId = getDriveFolderId();

    // Comprobar que el archivo pertenece a la carpeta de Pao 40
    const metaRes = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?fields=id,parents`,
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

    const delRes = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      }
    );

    if (!delRes.ok && delRes.status !== 404) {
      return NextResponse.json(
        { error: "No se pudo eliminar el vídeo." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[pao40/admin/videos DELETE] Error:", err);
    return NextResponse.json(
      { error: "No se pudo eliminar el vídeo." },
      { status: 500 }
    );
  }
}
