"use client";

import { useEffect, useRef, useState } from "react";
import {
  FaCamera,
  FaCheckCircle,
  FaFolderOpen,
  FaPlus,
  FaTrash,
  FaUpload,
  FaVideo,
} from "react-icons/fa";

const STORAGE_KEY = "pao40_my_upload_v1";
const MAX_VIDEO_BYTES = 1024 * 1024 * 1024; // 1 GB

interface SavedUpload {
  id: string;
  name: string;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
  deleteToken: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function Pao40UploadPage() {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedUpload, setSavedUpload] = useState<SavedUpload | null>(null);

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedUpload;
        if (parsed?.id && parsed?.deleteToken) {
          setSavedUpload(parsed);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleSelectFile = (selected: File | null) => {
    setError(null);
    if (!selected) return;

    if (selected.size > MAX_VIDEO_BYTES) {
      setError("El vídeo supera 1 GB. Prueba a grabar uno un poco más corto.");
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
    setShowForm(true);
  };

  const clearSelectedFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setError(null);
    if (cameraInputRef.current) cameraInputRef.current.value = "";
    if (galleryInputRef.current) galleryInputRef.current.value = "";
  };

  const uploadToDriveWithProgress = (
    uploadUrl: string,
    videoFile: File,
    contentType: string
  ): Promise<string> =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", uploadUrl, true);
      xhr.setRequestHeader("Content-Type", contentType);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const pct = Math.min(99, Math.round((event.loaded / event.total) * 100));
          setProgress(pct);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          setProgress(100);
          try {
            const parsed = JSON.parse(xhr.responseText || "{}");
            if (parsed?.id) {
              resolve(String(parsed.id));
              return;
            }
          } catch {
            // ignore
          }
          reject(new Error("El vídeo se subió pero no se recibió confirmación de Google Drive."));
        } else {
          reject(new Error("Error al subir el vídeo a Google Drive."));
        }
      };

      xhr.onerror = () => {
        reject(new Error("Error de conexión durante la subida. Comprueba tu internet."));
      };

      xhr.send(videoFile);
    });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Por favor, escribe tu nombre antes de subir el vídeo.");
      return;
    }
    if (!file) {
      setError("Primero graba o selecciona un vídeo.");
      return;
    }

    try {
      setUploading(true);
      setProgress(2);

      // 1. Pedir sesión de subida directa a Google Drive
      const urlRes = await fetch("/api/pao40/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          fileName: file.name || "video.mp4",
          contentType: file.type || "video/mp4",
          fileSize: file.size,
        }),
      });

      const urlData = await urlRes.json();
      if (!urlRes.ok) {
        throw new Error(urlData?.error || "No se pudo iniciar la subida.");
      }

      // 2. Subir el vídeo directo a Google Drive con barra de progreso
      const driveFileId = await uploadToDriveWithProgress(
        urlData.uploadUrl,
        file,
        urlData.contentType
      );

      const uploaded: SavedUpload = {
        id: driveFileId,
        name: trimmedName,
        fileName: urlData.driveFileName || file.name || "video.mp4",
        fileSize: file.size,
        uploadedAt: urlData.uploadedAt || new Date().toISOString(),
        deleteToken: urlData.deleteToken,
      };

      setSavedUpload(uploaded);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(uploaded));
      } catch {
        // ignore
      }
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error al subir el vídeo.");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteUploaded = async () => {
    if (!savedUpload) return;
    setError(null);

    try {
      setDeleting(true);
      const res = await fetch("/api/pao40/video", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: savedUpload.id,
          deleteToken: savedUpload.deleteToken,
        }),
      });

      const data = await res.json();
      if (!res.ok && res.status !== 404) {
        throw new Error(data?.error || "No se pudo eliminar el vídeo.");
      }

      setName(savedUpload.name);
      setSavedUpload(null);
      clearSelectedFile();
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
      setShowForm(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo eliminar el vídeo.");
    } finally {
      setDeleting(false);
    }
  };

  const handleStartAnother = () => {
    setSavedUpload(null);
    setName("");
    clearSelectedFile();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setShowForm(true);
  };

  return (
    <main
      className="min-h-screen text-white px-4 py-10 flex flex-col items-center justify-center"
      style={{
        backgroundColor: "#120816",
        backgroundImage: [
          "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(217, 70, 239, 0.22), transparent 65%)",
          "radial-gradient(ellipse 70% 45% at 50% 100%, rgba(245, 158, 11, 0.16), transparent 65%)",
        ].join(", "),
      }}
    >
      <div className="w-full max-w-md flex flex-col items-center text-center">
        {/* Cabecera festiva */}
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-200 bg-amber-500/15 border border-amber-400/40 px-4 py-1.5 rounded-full mb-4">
          ✨ Sorpresa 40 Cumpleaños
        </span>

        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-pink-200 to-amber-300 mb-2">
          ¡Felices 40, Pao!
        </h1>

        <p className="text-sm sm:text-base text-purple-100/80 leading-relaxed mb-7 max-w-sm">
          Graba o sube un vídeo cortito, a ser posible en horizontal, felicitando a Pao. Es privado: nadie más podrá ver tu vídeo,
          solo se usará para montar su sorpresa.
        </p>

        {/* Inputs ocultos para cámara y galería */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="video/*"
          capture="user"
          className="hidden"
          onChange={(e) => handleSelectFile(e.target.files?.[0] ?? null)}
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(e) => handleSelectFile(e.target.files?.[0] ?? null)}
        />

        {/* Tarjeta principal */}
        <div className="w-full rounded-3xl bg-[#1C0F24]/90 border border-purple-400/25 p-5 sm:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.55)] backdrop-blur-md">
          {error && (
            <div className="mb-4 rounded-xl bg-red-500/15 border border-red-400/45 px-3.5 py-2.5 text-xs sm:text-sm text-red-200 text-left">
              {error}
            </div>
          )}

          {/* ESTADO 1: Vídeo ya subido */}
          {savedUpload ? (
            <div className="flex flex-col items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-400/50 flex items-center justify-center text-emerald-300 text-3xl">
                <FaCheckCircle />
              </div>

              <div>
                <h2 className="text-xl font-extrabold text-white mb-1">
                  ¡Gracias, {savedUpload.name}!
                </h2>
                <p className="text-xs sm:text-sm text-purple-100/75">
                  Tu vídeo de felicitación ya está guardado para la sorpresa de Pao.
                </p>
              </div>

              {previewUrl && (
                <video
                  src={previewUrl}
                  controls
                  playsInline
                  className="w-full max-h-64 rounded-2xl bg-black border border-white/10"
                />
              )}

              <div className="w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-xs text-purple-100/75 flex items-center justify-between">
                <span className="truncate pr-2">{savedUpload.fileName}</span>
                <span className="shrink-0 font-semibold text-amber-200">
                  {formatBytes(savedUpload.fileSize)}
                </span>
              </div>

              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteUploaded}
                className="w-full py-3.5 px-4 rounded-2xl bg-red-500/15 hover:bg-red-500/25 border border-red-400/45 text-red-200 font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                <FaTrash />
                {deleting ? "Eliminando vídeo..." : "Eliminar vídeo para volver a subirlo"}
              </button>

              <button
                type="button"
                onClick={handleStartAnother}
                className="text-xs text-amber-200/80 hover:text-amber-200 underline underline-offset-4 cursor-pointer"
              >
                ¿Quieres subir otro vídeo de otra persona?
              </button>
            </div>
          ) : !showForm ? (
            /* ESTADO 2: Botón inicial "Añadir vídeo" */
            <div className="flex flex-col items-center gap-4 py-3">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400/25 to-pink-500/25 border border-amber-300/40 flex items-center justify-center text-amber-200 text-2xl">
                <FaVideo />
              </div>

              <p className="text-xs sm:text-sm text-purple-100/80">
                Solo te llevará un minuto. Puedes grabarlo ahora mismo con la cámara o elegir uno que
                ya tengas en tu móvil.
              </p>

              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="w-full py-4 px-5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-pink-500 hover:brightness-110 text-[#140818] font-black text-base tracking-wide flex items-center justify-center gap-2.5 shadow-[0_10px_28px_rgba(245,158,11,0.35)] transition cursor-pointer"
              >
                <FaPlus />
                AÑADIR VÍDEO
              </button>
            </div>
          ) : (
            /* ESTADO 3: Formulario (Nombre + Cámara/Galería + Preview + Subir) */
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-left">
              <div>
                <label
                  htmlFor="sender-name"
                  className="block text-xs font-bold uppercase tracking-wider text-amber-200/90 mb-1.5"
                >
                  Tu nombre (o familia)
                </label>
                <input
                  id="sender-name"
                  type="text"
                  maxLength={60}
                  required
                  disabled={uploading}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej: Tía María, Primos de Quito..."
                  className="w-full rounded-xl bg-white/10 border border-purple-300/30 focus:border-amber-300 focus:outline-none px-4 py-3 text-base text-white placeholder:text-purple-200/45"
                />
              </div>

              {!file ? (
                <div className="flex flex-col gap-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-200/90">
                    Elige tu vídeo
                  </span>

                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => cameraInputRef.current?.click()}
                    className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-400 to-pink-500 hover:brightness-110 text-[#140818] font-extrabold text-sm flex items-center justify-center gap-2.5 shadow-[0_8px_22px_rgba(245,158,11,0.28)] transition cursor-pointer"
                  >
                    <FaCamera className="text-base" />
                    Grabar vídeo con la cámara
                  </button>

                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => galleryInputRef.current?.click()}
                    className="w-full py-3.5 px-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-purple-300/30 text-white font-bold text-sm flex items-center justify-center gap-2.5 transition cursor-pointer"
                  >
                    <FaFolderOpen className="text-base text-amber-200" />
                    Elegir vídeo de la galería
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {previewUrl && (
                    <video
                      src={previewUrl}
                      controls
                      playsInline
                      className="w-full max-h-64 rounded-2xl bg-black border border-white/15"
                    />
                  )}

                  <div className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2 text-xs text-purple-100/80 flex items-center justify-between">
                    <span className="truncate pr-2">{file.name || "Vídeo grabado"}</span>
                    <span className="shrink-0 font-semibold text-amber-200">
                      {formatBytes(file.size)}
                    </span>
                  </div>

                  {!uploading && (
                    <button
                      type="button"
                      onClick={clearSelectedFile}
                      className="w-full py-2.5 px-4 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-400/40 text-red-200 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <FaTrash />
                      Eliminar y elegir otro vídeo
                    </button>
                  )}
                </div>
              )}

              {uploading && (
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs font-bold text-amber-200">
                    <span>Subiendo vídeo... no cierres esta pantalla</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-pink-500 transition-all duration-200"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={uploading || !file}
                className="w-full py-4 px-5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-white/10 disabled:text-purple-200/40 text-[#0c1a12] font-black text-sm tracking-wide flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(52,211,153,0.3)] disabled:shadow-none transition cursor-pointer disabled:cursor-not-allowed"
              >
                <FaUpload />
                {uploading ? `SUBIENDO (${progress}%)...` : "SUBIR MI VÍDEO"}
              </button>
            </form>
          )}
        </div>

        <p className="text-[11px] text-purple-200/45 mt-6">
          🔒 Los vídeos son 100% privados y solo visibles para los organizadores.
        </p>
      </div>
    </main>
  );
}
