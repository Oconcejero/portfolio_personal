"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FaAndroid, FaApple } from "react-icons/fa";
import AndroidBrowserTip from "@/components/AndroidBrowserTip";
import {
  isAndroidDevice,
  toChromeIntentUrl,
  toPlayStoreIntentUrl,
} from "@/lib/androidIntents";

const STORAGE_KEY = "photocombat_tester_android_step_v2";
const GOOGLE_GROUP_URL = "https://groups.google.com/g/testers-photocombat";
const GOOGLE_PLAY_TEST_URL = "https://play.google.com/apps/testing/com.nekucho.Photocombat";
const GOOGLE_PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.nekucho.Photocombat&hl=en-US&ah=52oWzpO7AHw6OFb1Z7uA1uQo5fw";
const APPLE_STORE_URL = "https://apps.apple.com/us/app/photocombat/id6811843475";

export default function PhotoCombatTestersPage() {
  const [platform, setPlatform] = useState<"android" | "apple">("android");
  const [isAndroid, setIsAndroid] = useState(false);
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
      }
    } catch {
      // ignore
    }

    if (isAndroidDevice()) {
      setIsAndroid(true);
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
  const groupHref = isAndroid ? toChromeIntentUrl(GOOGLE_GROUP_URL) : GOOGLE_GROUP_URL;
  const testHref = isAndroid ? toChromeIntentUrl(GOOGLE_PLAY_TEST_URL) : GOOGLE_PLAY_TEST_URL;
  const storeHref = isAndroid ? toPlayStoreIntentUrl(GOOGLE_PLAY_STORE_URL) : GOOGLE_PLAY_STORE_URL;
  const linkTargetProps = isAndroid ? {} : { target: "_blank" as const, rel: "noopener noreferrer" };

  return (
    <section
      className="min-h-screen bg-[#040A1E] text-white pt-16 pb-16 px-4 flex flex-col items-center overflow-x-hidden"
      style={{
        backgroundImage: [
          "radial-gradient(ellipse 65% 40% at 50% 0%, rgba(29, 78, 216, 0.25), transparent 65%)",
          "radial-gradient(ellipse 60% 35% at 50% 105%, rgba(255, 107, 0, 0.14), transparent 65%)",
        ].join(", "),
      }}
    >
      {/* Hero Banner oficial de PhotoCombat con fundido suave */}
      <div
        className="relative w-full max-w-[820px] overflow-hidden pointer-events-none select-none bg-[#040A1E]"
        style={{
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
          maskImage:
            "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)",
        }}
      >
        <img
          src="/projects/PhotoCombat.jpg"
          alt="PhotoCombat"
          className="block w-full h-auto max-h-[360px] object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(4,10,30,0) 54%, rgba(4,10,30,0.42) 74%, rgba(4,10,30,0.88) 90%, #040A1E 100%)",
          }}
        />
      </div>

      <div className="w-full max-w-md -mt-6 relative z-10 flex flex-col items-center text-center">
        <Link
          href="/testers"
          className="text-xs font-semibold text-slate-400 hover:text-[#FF7A1A] mb-3 transition"
        >
          ← Volver a todas las apps
        </Link>

        <h1 className="text-2xl sm:text-3xl font-black tracking-wide uppercase text-transparent bg-clip-text bg-gradient-to-r from-[#FF9A3D] via-[#FF6B00] to-[#F97316] mb-1.5">
          Únete a testear la app
        </h1>
        <p className="text-slate-300 text-sm mb-6">
          Elige tu dispositivo para descargar <strong className="text-white">PhotoCombat</strong>.
        </p>

        {/* Selector de dispositivo */}
        <div className="grid grid-cols-2 gap-3 w-full mb-5">
          <button
            type="button"
            onClick={() => setPlatform("android")}
            className={`rounded-2xl p-4 border flex flex-col items-center gap-1.5 transition cursor-pointer ${
              platform === "android"
                ? "bg-gradient-to-b from-[#FF6B00]/22 to-[#0A1330]/95 border-[#FF6B00] shadow-[0_0_22px_rgba(255,107,0,0.28)]"
                : "bg-[#0A1330]/90 border-[#1E3160]/70 hover:border-[#FF6B00]/60"
            }`}
          >
            <FaAndroid className="text-2xl text-[#FF7A1A]" />
            <span className="font-extrabold text-sm tracking-wide">ANDROID</span>
            <span className="text-xs text-slate-400">Google Play (3 pasos)</span>
          </button>

          <button
            type="button"
            onClick={() => setPlatform("apple")}
            className={`rounded-2xl p-4 border flex flex-col items-center gap-1.5 transition cursor-pointer ${
              platform === "apple"
                ? "bg-gradient-to-b from-[#FF6B00]/22 to-[#0A1330]/95 border-[#FF6B00] shadow-[0_0_22px_rgba(255,107,0,0.28)]"
                : "bg-[#0A1330]/90 border-[#1E3160]/70 hover:border-[#FF6B00]/60"
            }`}
          >
            <FaApple className="text-2xl text-slate-100" />
            <span className="font-extrabold text-sm tracking-wide">APPLE</span>
            <span className="text-xs text-slate-400">App Store (directo)</span>
          </button>
        </div>

        {/* Panel Android (3 pasos secuenciales) */}
        {platform === "android" ? (
          <div className="w-full rounded-2xl bg-[#0A1330]/90 border border-[#1B2C58] p-5 flex flex-col gap-4 backdrop-blur-md">
            <AndroidBrowserTip />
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
                  <em className="text-[#FF8A33]">«Become a tester» / «Convertirse en tester»</em>.
                </>
              )}
              {step === 2 && (
                <>
                  ¡Acceso activado! Ya puedes pulsar el <strong className="text-white">Paso 3</strong>{" "}
                  para instalar <strong className="text-white">PhotoCombat</strong> directamente desde
                  Google Play.
                </>
              )}
            </p>

            <div className="flex flex-col gap-3">
              {/* Paso 1: Grupo de Google */}
              <a
                href={groupHref}
                {...linkTargetProps}
                onClick={() => handleStepClick(1)}
                className={`w-full rounded-xl px-4 py-3.5 font-extrabold text-sm flex items-center justify-between transition ${
                  step1Done
                    ? "bg-[#FF6B00]/15 border border-[#FF6B00]/50 text-[#FFA35C]"
                    : "bg-[#F5B731] hover:bg-[#f8c44f] text-[#040A1E]"
                }`}
              >
                <span>1. UNIRME AL GRUPO</span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-black/20 whitespace-nowrap">
                  {step1Done ? "✓ Listo" : "Paso 1 →"}
                </span>
              </a>

              {/* Paso 2: Opt-in Become a tester */}
              {step1Done ? (
                <a
                  href={testHref}
                  {...linkTargetProps}
                  onClick={() => handleStepClick(2)}
                  className={`w-full rounded-xl px-4 py-3.5 font-extrabold text-sm flex items-center justify-between transition ${
                    step2Done
                      ? "bg-[#FF6B00]/15 border border-[#FF6B00]/50 text-[#FFA35C]"
                      : "bg-[#F5B731] hover:bg-[#f8c44f] text-[#040A1E] shadow-[0_0_20px_rgba(245,183,49,0.35)]"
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
                  className="w-full rounded-xl px-4 py-3.5 font-bold text-sm flex items-center justify-between bg-[#0E1A3D] border border-[#1B2C58] text-slate-500 cursor-not-allowed"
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
                  href={storeHref}
                  {...linkTargetProps}
                  className="w-full rounded-xl px-4 py-3.5 font-extrabold text-sm flex items-center justify-between bg-gradient-to-r from-[#FF6B00] via-[#F97316] to-[#FB923C] hover:brightness-110 text-white shadow-[0_0_24px_rgba(255,107,0,0.45)] transition"
                >
                  <span>3. DESCARGAR EN GOOGLE PLAY</span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-black/25 whitespace-nowrap">
                    Instalar →
                  </span>
                </a>
              ) : (
                <div
                  aria-disabled="true"
                  className="w-full rounded-xl px-4 py-3.5 font-bold text-sm flex items-center justify-between bg-[#0E1A3D] border border-[#1B2C58] text-slate-500 cursor-not-allowed"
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
                className="text-xs text-slate-400 hover:text-[#FF7A1A] underline underline-offset-4 cursor-pointer"
              >
                ¿Ya eres tester? Desbloquear descarga directa
              </button>
            )}
          </div>
        ) : (
          /* Panel Apple (App Store directo) */
          <div className="w-full rounded-2xl bg-[#0A1330]/90 border border-[#1B2C58] p-5 flex flex-col gap-4 backdrop-blur-md">
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              <strong className="text-white">PhotoCombat</strong> ya está disponible para iPhone y
              iPad. Descárgala directamente desde la App Store en un toque.
            </p>

            <a
              href={APPLE_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full rounded-xl px-4 py-3.5 font-extrabold text-sm flex items-center justify-between bg-gradient-to-r from-[#FF6B00] via-[#F97316] to-[#FB923C] hover:brightness-110 text-white shadow-[0_0_24px_rgba(255,107,0,0.45)] transition"
            >
              <span>DESCARGAR EN APP STORE</span>
              <span className="text-xs px-2.5 py-1 rounded-full bg-black/25">Abrir →</span>
            </a>
          </div>
        )}

        <p className="text-xs text-slate-500 mt-6">
          ¿Dudas? Escríbenos a{" "}
          <a
            href="mailto:nekulabs@gmail.com"
            className="text-slate-300 underline hover:text-[#FF7A1A]"
          >
            nekulabs@gmail.com
          </a>
        </p>
      </div>
    </section>
  );
}
