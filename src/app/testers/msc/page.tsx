"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FaAndroid, FaApple } from "react-icons/fa";

const STORAGE_KEY = "msc_tester_group_joined_v1";
const GOOGLE_GROUP_URL = "https://groups.google.com/g/testers-msc";
const GOOGLE_PLAY_TEST_URL = "https://play.google.com/apps/testing/com.nekulab.msc";
// Cuando tengas el enlace público de TestFlight o App Store, pégalo aquí:
const APPLE_TEST_URL = "";

export default function MscTestersPage() {
  const [platform, setPlatform] = useState<"android" | "apple">("android");
  const [unlocked, setUnlocked] = useState(false);
  const pendingUnlockRef = useRef(false);

  const unlockDownload = () => {
    pendingUnlockRef.current = false;
    setUnlocked(true);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") {
        setUnlocked(true);
      }
    } catch {
      // ignore
    }

    if (typeof navigator !== "undefined" && /iPhone|iPad|iPod/i.test(navigator.userAgent)) {
      setPlatform("apple");
    }

    const onVisibility = () => {
      if (!document.hidden && pendingUnlockRef.current) {
        unlockDownload();
      }
    };
    const onFocus = () => {
      if (pendingUnlockRef.current) {
        unlockDownload();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onFocus);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  const handleStep1Click = () => {
    pendingUnlockRef.current = true;
    setTimeout(() => {
      if (pendingUnlockRef.current) {
        unlockDownload();
      }
    }, 2500);
  };

  return (
    <section
      className="min-h-screen bg-[#050508] text-white pt-20 pb-16 px-4 flex flex-col items-center overflow-x-hidden"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 65% 40% at 50% 105%, rgba(168, 85, 247, 0.14), transparent 65%)",
      }}
    >
      {/* Hero Banner panorámico estilo KickerLab con fundido suave */}
      <div className="relative w-full max-w-3xl overflow-hidden pointer-events-none select-none mb-2">
        <img
          src="/projects/MSC.jpg"
          alt="MSC · Mi Santa Cabeza"
          className="block w-full h-auto max-h-[340px] object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(5,5,8,0) 50%, rgba(5,5,8,0.4) 75%, rgba(5,5,8,0.88) 92%, #050508 100%)",
          }}
        />
      </div>

      <div className="w-full max-w-md -mt-4 relative z-10 flex flex-col items-center text-center">
        <Link
          href="/testers"
          className="text-xs font-semibold text-slate-400 hover:text-purple-300 mb-4 transition"
        >
          ← Volver a todas las apps
        </Link>

        <h1 className="text-2xl sm:text-3xl font-black tracking-wide text-purple-400 uppercase mb-1.5">
          Únete a testear la app
        </h1>
        <p className="text-slate-300 text-sm mb-7">
          Elige tu dispositivo para descargar <strong className="text-white">MSC (Mi Santa Cabeza)</strong>.
        </p>

        {/* Selector de dispositivo */}
        <div className="grid grid-cols-2 gap-3 w-full mb-5">
          <button
            type="button"
            onClick={() => setPlatform("android")}
            className={`rounded-2xl p-4 border flex flex-col items-center gap-1.5 transition cursor-pointer ${
              platform === "android"
                ? "bg-purple-500/15 border-purple-500 shadow-[0_0_18px_rgba(168,85,247,0.3)]"
                : "bg-[#11121A] border-slate-800 hover:border-slate-600"
            }`}
          >
            <FaAndroid className="text-2xl text-emerald-400" />
            <span className="font-extrabold text-sm tracking-wide">ANDROID</span>
            <span className="text-xs text-slate-400">Google Play (2 pasos)</span>
          </button>

          <button
            type="button"
            onClick={() => setPlatform("apple")}
            className={`rounded-2xl p-4 border flex flex-col items-center gap-1.5 transition cursor-pointer ${
              platform === "apple"
                ? "bg-purple-500/15 border-purple-500 shadow-[0_0_18px_rgba(168,85,247,0.3)]"
                : "bg-[#11121A] border-slate-800 hover:border-slate-600"
            }`}
          >
            <FaApple className="text-2xl text-slate-200" />
            <span className="font-extrabold text-sm tracking-wide">APPLE</span>
            <span className="text-xs text-slate-400">iOS / TestFlight</span>
          </button>
        </div>

        {/* Panel Android */}
        {platform === "android" ? (
          <div className="w-full rounded-2xl bg-[#11121A] border border-slate-800 p-5 flex flex-col gap-4">
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {unlocked ? (
                <>
                  ¡Descarga activada! Pulsa en <strong className="text-white">Descargar la app</strong>{" "}
                  con el mismo correo de Google para instalar MSC.
                </>
              ) : (
                <>
                  Usa el <strong className="text-white">mismo correo de Google</strong> que tienes en
                  Google Play. Al unirte al grupo, vuelve a esta pestaña para activar la descarga.
                </>
              )}
            </p>

            <div className="flex flex-col gap-3">
              <a
                href={GOOGLE_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleStep1Click}
                className={`w-full rounded-xl px-4 py-3.5 font-extrabold text-sm flex items-center justify-between transition ${
                  unlocked
                    ? "bg-emerald-500/15 border border-emerald-500/50 text-emerald-300"
                    : "bg-amber-400 hover:bg-amber-300 text-[#050508]"
                }`}
              >
                <span>1. UNIRME AL GRUPO</span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-black/15">
                  {unlocked ? "✓ Listo" : "Paso 1 →"}
                </span>
              </a>

              {unlocked ? (
                <a
                  href={GOOGLE_PLAY_TEST_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full rounded-xl px-4 py-3.5 font-extrabold text-sm flex items-center justify-between bg-purple-500 hover:bg-purple-400 text-white shadow-[0_0_20px_rgba(168,85,247,0.45)] transition"
                >
                  <span>2. DESCARGAR LA APP</span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-black/20">
                    Paso 2 →
                  </span>
                </a>
              ) : (
                <div
                  aria-disabled="true"
                  className="w-full rounded-xl px-4 py-3.5 font-bold text-sm flex items-center justify-between bg-[#181A28] border border-slate-800 text-slate-500 cursor-not-allowed"
                >
                  <span>2. DESCARGAR LA APP</span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-black/30">
                    🔒 Bloqueado
                  </span>
                </div>
              )}
            </div>

            {!unlocked && (
              <button
                type="button"
                onClick={unlockDownload}
                className="text-xs text-slate-400 hover:text-purple-300 underline underline-offset-4 cursor-pointer"
              >
                ¿Ya estás en el grupo? Desbloquear descarga
              </button>
            )}
          </div>
        ) : (
          /* Panel Apple */
          <div className="w-full rounded-2xl bg-[#11121A] border border-slate-800 p-5 flex flex-col gap-4">
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {APPLE_TEST_URL ? (
                <>
                  <strong className="text-white">MSC (Mi Santa Cabeza)</strong> ya está lista para
                  iPhone. Descárgala en un toque.
                </>
              ) : (
                <>
                  La versión de <strong className="text-white">iOS</strong> está en revisión en App
                  Store / TestFlight. Escríbenos si quieres acceso anticipado.
                </>
              )}
            </p>

            {APPLE_TEST_URL ? (
              <a
                href={APPLE_TEST_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full rounded-xl px-4 py-3.5 font-extrabold text-sm flex items-center justify-between bg-purple-500 hover:bg-purple-400 text-white transition"
              >
                <span>DESCARGAR EN IOS</span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-black/20">Abrir →</span>
              </a>
            ) : (
              <a
                href="mailto:misantacabeza@gmail.com?subject=Acceso%20TestFlight%20MSC%20iOS"
                className="w-full rounded-xl px-4 py-3.5 font-extrabold text-sm flex items-center justify-between bg-purple-500/20 border border-purple-500/60 hover:bg-purple-500/30 text-purple-200 transition"
              >
                <span>SOLICITAR ACCESO TESTFLIGHT</span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-black/25">Email →</span>
              </a>
            )}
          </div>
        )}

        <p className="text-xs text-slate-500 mt-6">
          ¿Dudas? Escríbenos a{" "}
          <a
            href="mailto:misantacabeza@gmail.com"
            className="text-slate-300 underline hover:text-purple-400"
          >
            misantacabeza@gmail.com
          </a>
        </p>
      </div>
    </section>
  );
}
