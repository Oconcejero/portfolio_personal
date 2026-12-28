"use client";

import { useCallback, useEffect, useState } from "react";
import {
  FaDownload,
  FaExternalLinkAlt,
  FaLock,
  FaSignOutAlt,
  FaSync,
  FaTrash,
  FaVideo,
} from "react-icons/fa";

interface AdminVideo {
  id: string;
  name: string;
  fileName: string;
  contentType: string;
  fileSize: number;
  uploadedAt: string;
  playUrl: string;
  downloadUrl: string;
  driveUrl: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export default function Pao40AdminPage() {
  const [authState, setAuthState] = useState<"checking" | "unauthenticated" | "authenticated">(
    "checking"
  );
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [videos, setVideos] = useState<AdminVideo[]>([]);
  const [loadingVideos, setLoadingVideos] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchVideos = useCallback(async () => {
    try {
      setLoadingVideos(true);
      setError(null);
      const res = await fetch("/api/pao40/admin/videos", { cache: "no-store" });
      if (res.status === 401) {
        setAuthState("unauthenticated");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "No se pudieron cargar los vídeos.");
      }
      setVideos(data.videos || []);
      setAuthState("authenticated");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error cargando vídeos.");
      setAuthState("authenticated");
    } finally {
      setLoadingVideos(false);
    }
  }, []);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    try {
      setLoggingIn(true);
      const res = await fetch("/api/pao40/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data?.error || "Contraseña incorrecta.");
        return;
      }
      setPassword("");
      await fetchVideos();
    } catch {
      setLoginError("Error de conexión al iniciar sesión.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/pao40/admin/logout", { method: "POST" });
    setVideos([]);
    setAuthState("unauthenticated");
  };

  const handleDelete = async (video: AdminVideo) => {
    const ok = window.confirm(`¿Seguro que quieres eliminar el vídeo de "${video.name}"?`);
    if (!ok) return;

    try {
      setDeletingId(video.id);
      const res = await fetch("/api/pao40/admin/videos", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: video.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "No se pudo eliminar el vídeo.");
      }
      setVideos((prev) => prev.filter((item) => item.id !== video.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al eliminar el vídeo.");
    } finally {
      setDeletingId(null);
    }
  };

  const totalSize = videos.reduce((acc, v) => acc + (v.fileSize || 0), 0);

  if (authState === "checking") {
    return (
      <main className="min-h-screen bg-[#120816] text-white flex items-center justify-center p-6">
        <p className="text-sm text-purple-200/70">Comprobando acceso...</p>
      </main>
    );
  }

  if (authState === "unauthenticated") {
    return (
      <main
        className="min-h-screen text-white px-4 py-12 flex items-center justify-center"
        style={{
          backgroundColor: "#120816",
          backgroundImage:
            "radial-gradient(ellipse 75% 45% at 50% 0%, rgba(217, 70, 239, 0.2), transparent 65%)",
        }}
      >
        <div className="w-full max-w-sm rounded-3xl bg-[#1C0F24]/95 border border-purple-400/25 p-6 shadow-2xl">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/15 border border-amber-300/40 flex items-center justify-center text-amber-200 text-lg mb-3">
              <FaLock />
            </div>
            <h1 className="text-xl font-black text-white">Zona privada · Pao 40</h1>
            <p className="text-xs text-purple-200/70 mt-1">
              Introduce tu contraseña para ver y descargar todos los vídeos.
            </p>
          </div>

          {loginError && (
            <div className="mb-4 rounded-xl bg-red-500/15 border border-red-400/45 px-3 py-2 text-xs text-red-200">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-3">
            <input
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Contraseña"
              className="w-full rounded-xl bg-white/10 border border-purple-300/30 focus:border-amber-300 focus:outline-none px-4 py-3 text-base text-white placeholder:text-purple-200/45"
            />
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-pink-500 hover:brightness-110 text-[#140818] font-black text-sm transition cursor-pointer disabled:opacity-50"
            >
              {loggingIn ? "Entrando..." : "ENTRAR"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#120816] text-white px-4 sm:px-6 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Cabecera */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 mb-6 border-b border-purple-400/20">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
              Panel privado · Pao 40
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white mt-0.5">
              Vídeos recibidos ({videos.length})
            </h1>
            <p className="text-xs text-purple-200/70 mt-1">
              Espacio total ocupado: <strong className="text-amber-200">{formatBytes(totalSize)}</strong>
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={fetchVideos}
              disabled={loadingVideos}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-purple-300/25 text-xs font-bold flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              <FaSync className={loadingVideos ? "animate-spin" : ""} />
              Actualizar
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-400/35 text-red-200 text-xs font-bold flex items-center gap-2 transition cursor-pointer"
            >
              <FaSignOutAlt />
              Salir
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-red-500/15 border border-red-400/45 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {videos.length === 0 ? (
          <div className="rounded-3xl bg-[#1C0F24]/80 border border-purple-400/20 p-12 text-center flex flex-col items-center gap-3">
            <FaVideo className="text-3xl text-purple-300/50" />
            <p className="text-base font-bold text-white">Todavía no hay vídeos subidos</p>
            <p className="text-xs text-purple-200/65 max-w-sm">
              En cuanto la familia suba sus felicitaciones en <code>neku.dev/pao40</code>, irán
              apareciendo aquí automáticamente.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((video) => (
              <div
                key={video.id}
                className="rounded-2xl bg-[#1C0F24] border border-purple-400/25 overflow-hidden flex flex-col shadow-xl"
              >
                <div className="bg-black aspect-video w-full flex items-center justify-center">
                  <video
                    src={video.playUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="p-4 flex flex-col flex-1 justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-extrabold text-white leading-snug">
                      {video.name}
                    </h2>
                    <p className="text-xs text-purple-200/65 mt-1">
                      {formatDate(video.uploadedAt)} · {formatBytes(video.fileSize)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={video.downloadUrl}
                      download={video.fileName}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-pink-500 hover:brightness-110 text-[#140818] font-extrabold text-xs flex items-center justify-center gap-2 transition"
                    >
                      <FaDownload />
                      Descargar
                    </a>
                    <a
                      href={video.driveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-purple-300/25 text-purple-100 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                      title="Abrir en Google Drive"
                    >
                      <FaExternalLinkAlt />
                      Drive
                    </a>
                    <button
                      type="button"
                      disabled={deletingId === video.id}
                      onClick={() => handleDelete(video)}
                      className="py-2.5 px-3 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-400/35 text-red-200 text-xs font-bold flex items-center justify-center transition cursor-pointer disabled:opacity-50"
                      title="Eliminar vídeo"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
