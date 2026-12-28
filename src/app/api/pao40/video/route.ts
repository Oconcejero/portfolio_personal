import { NextResponse } from "next/server";
import { getDriveAccessToken, isDriveConfigured } from "@/lib/pao40Drive";
import { verifyDeleteToken } from "@/lib/pao40Auth";

const DRIVE_ID_REGEX = /^[a-zA-Z0-9_-]{10,100}$/;

export async function DELETE(request: Request) {
  try {
    if (!isDriveConfigured()) {
      return NextResponse.json(
        { error: "Google Drive aún no está configurado." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const id = typeof body?.id === "string" ? body.id.trim() : "";
    const deleteToken = typeof body?.deleteToken === "string" ? body.deleteToken.trim() : "";

    if (!DRIVE_ID_REGEX.test(id) || !deleteToken) {
      return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
    }

    const accessToken = await getDriveAccessToken();

    const metaRes = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?fields=id,appProperties`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      }
    );

    if (metaRes.status === 404) {
      return NextResponse.json({ error: "Vídeo no encontrado." }, { status: 404 });
    }

    const meta = await metaRes.json();
    if (!metaRes.ok || meta?.appProperties?.pao40 !== "1") {
      return NextResponse.json({ error: "Vídeo no encontrado." }, { status: 404 });
    }

    const expectedToken = String(meta?.appProperties?.deleteToken || "");
    if (!verifyDeleteToken(expectedToken, deleteToken)) {
      return NextResponse.json(
        { error: "No autorizado para eliminar este vídeo." },
        { status: 403 }
      );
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
        { error: "No se pudo eliminar el vídeo en Google Drive." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[pao40/video DELETE] Error:", err);
    return NextResponse.json(
      { error: "No se pudo eliminar el vídeo. Inténtalo de nuevo." },
      { status: 500 }
    );
  }
}
