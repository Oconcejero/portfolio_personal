"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FaAndroid, FaApple } from "react-icons/fa";

const STORAGE_KEY = "msc_tester_android_step_v2";
const LEGACY_STORAGE_KEY = "msc_tester_group_joined_v1";
const GOOGLE_GROUP_URL = "https://groups.google.com/g/testers-msc";
const GOOGLE_PLAY_TEST_URL = "https://play.google.com/apps/testing/com.nekulab.msc";
const GOOGLE_PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.nekulab.msc";
// Cuando tengas el enlace público de TestFlight o App Store, pégalo aquí:
const APPLE_TEST_URL = "";

export default function MscTestersPage() {
  const [platform, setPlatform] = useState<"android" | "apple">("android");
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const pendingStepRef = useRef<0 | 1 | 2>(0);

  const advanceToStep = (targetStep: 1 | 2) => {
    pendingStepRef.current = 0;
    setStep((prev) => {
      const next = (targetStep > prev ? targetStep : prev) as 0 | 1 | 2;
      try {
        localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  useEffect(() => {
    try {
      const saved = parseInt(localStorage.getItem(STORAGE_KEY) || "0", 10);
      if (saved === 1 || saved === 2) {
        setStep(saved);
      } else if (localStorage.getItem(LEGACY_STORAGE_KEY) === "1") {
        setStep(1);
      }
    } catch {
      // ignore
    }

    if (typeof navigator !== "undefined" && /iPhone|iPad|iPod/i.test(navigator.userAgent)) {
      setPlatform("apple");
    }

    const flushPending = () => {
      if (pendingStepRef.current === 1 || pendingStepRef.current === 2) {
        advanceToStep(pendingStepRef.current);
      }
    };

    const onVisibility = () => {
      if (!document.hidden) {
        flushPending();
      }
    };
    const onFocus = () => {
      flushPending();
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onFocus);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  const handleStepClick = (nextStep: 1 | 2) => {
    pendingStepRef.current = nextStep;
    setTimeout(() => {
      if (pendingStepRef.current === nextStep) {
        advanceToStep(nextStep);
      }
    }, 2000);
  };

  const step1Done = step >= 1;
  const step2Done = step >= 2;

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
            <span className="text-xs text-slate-400">Google Play (3 pasos)</span>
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

        {/* Panel Android (3 pasos secuenciales) */}
        {platform === "android" ? (
          <div className="w-full rounded-2xl bg-[#11121A] border border-slate-800 p-5 flex flex-col gap-4">
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {step === 0 && (
                <>
                  Usa el <strong className="text-white">mismo correo de Google</strong> que tienes en
                  Google Play. Completa cada paso y vuelve a esta pestaña para desbloquear el siguiente.
                </>
              )}
              {step === 1 && (
                <>
                  ¡Paso 1 listo! Ahora pulsa el <strong className="text-white">Paso 2</strong> y toca en{" "}
                  <em className="text-purple-300">«Become a tester» / «Convertirse en tester»</em>.
                </>
              )}
              {step === 2 && (
                <>
                  ¡Acceso activado! Ya puedes pulsar el <strong className="text-white">Paso 3</strong>{" "}
                  para instalar <strong className="text-white">MSC</strong> directamente desde Google Play.
                </>
              )}
            </p>

            <div className="flex flex-col gap-3">
              {/* Paso 1: Grupo de Google */}
              <a
                href={GOOGLE_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleStepClick(1)}
                className={`w-full rounded-xl px-4 py-3.5 font-extrabold text-sm flex items-center justify-between transition ${
                  step1Done
                    ? "bg-emerald-500/15 border border-emerald-500/50 text-emerald-300"
                    : "bg-amber-400 hover:bg-amber-300 text-[#050508]"
                }`}
              >
                <span>1. UNIRME AL GRUPO</span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-black/15 whitespace-nowrap">
                  {step1Done ? "✓ Listo" : "Paso 1 →"}
                </span>
              </a>

              {/* Paso 2: Opt-in Become a tester */}
              {step1Done ? (
                <a
                  href={GOOGLE_PLAY_TEST_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleStepClick(2)}
                  className={`w-full rounded-xl px-4 py-3.5 font-extrabold text-sm flex items-center justify-between transition ${
                    step2Done
                      ? "bg-emerald-500/15 border border-emerald-500/50 text-emerald-300"
                      : "bg-purple-500 hover:bg-purple-400 text-white shadow-[0_0_20px_rgba(168,85,247,0.45)]"
                  }`}
                >
                  <span>2. ACTIVAR ACCESO TESTER</span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-black/20 whitespace-nowrap">
                    {step2Done ? "✓ Listo" : "Paso 2 →"}
                  </span>
                </a>
              ) : (
                <div
                  aria-disabled="true"
                  className="w-full rounded-xl px-4 py-3.5 font-bold text-sm flex items-center justify-between bg-[#181A28] border border-slate-800 text-slate-500 cursor-not-allowed"
                >
                  <span>2. ACTIVAR ACCESO TESTER</span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-black/30 whitespace-nowrap">
                    🔒 Bloqueado
                  </span>
                </div>
              )}

              {/* Paso 3: Descarga directa en Google Play */}
              {step2Done ? (
                <a
                  href={GOOGLE_PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full rounded-xl px-4 py-3.5 font-extrabold text-sm flex items-center justify-between bg-emerald-500 hover:bg-emerald-400 text-[#050508] shadow-[0_0_20px_rgba(16,185,129,0.45)] transition"
                >
                  <span>3. DESCARGAR EN GOOGLE PLAY</span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-black/15 whitespace-nowrap">
                    Instalar →
                  </span>
                </a>
              ) : (
                <div
                  aria-disabled="true"
                  className="w-full rounded-xl px-4 py-3.5 font-bold text-sm flex items-center justify-between bg-[#181A28] border border-slate-800 text-slate-500 cursor-not-allowed"
                >
                  <span>3. DESCARGAR EN GOOGLE PLAY</span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-black/30 whitespace-nowrap">
                    🔒 Bloqueado
                  </span>
                </div>
              )}
            </div>

            {!step2Done && (
              <button
                type="button"
                onClick={() => advanceToStep(2)}
                className="text-xs text-slate-400 hover:text-purple-300 underline underline-offset-4 cursor-pointer"
              >
                ¿Ya eres tester? Desbloquear descarga directa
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
