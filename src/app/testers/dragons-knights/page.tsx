"use client";

import Link from "next/link";
import { Cinzel } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import { FaAndroid, FaApple } from "react-icons/fa";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

const STORAGE_KEY = "dk_tester_android_step_v2";
const GOOGLE_GROUP_URL = "https://groups.google.com/g/testers-dragons--knights";
const GOOGLE_PLAY_TEST_URL = "https://play.google.com/apps/testing/com.nekulabs.dragonsknights";
const GOOGLE_PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.nekulabs.dragonsknights";
// Cuando tengas el enlace público de TestFlight o App Store, pégalo aquí:
const APPLE_TEST_URL = "";

export default function DragonsKnightsTestersPage() {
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
      className="relative min-h-screen text-[#f3e5cd] pt-24 pb-20 px-4 flex flex-col items-center overflow-x-hidden"
      style={{
        backgroundColor: "#090604",
        backgroundImage: [
          "radial-gradient(circle at 20% 12%, rgba(249, 115, 22, 0.18), transparent 45%)",
          "radial-gradient(circle at 80% 18%, rgba(217, 119, 6, 0.15), transparent 45%)",
          "linear-gradient(180deg, rgba(9, 6, 4, 0.58) 0%, rgba(14, 8, 4, 0.78) 48%, rgba(9, 6, 4, 0.94) 100%)",
          "url('/projects/dragons-knights/bg.jpg')",
        ].join(", "),
        backgroundSize: "cover",
        backgroundPosition: "center top",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="w-full max-w-lg relative z-10 flex flex-col items-center text-center">
        {/* Enlace de vuelta */}
        <Link
          href="/testers"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200/80 hover:text-amber-200 bg-[#1a1008]/75 border border-amber-700/45 hover:border-amber-500/70 px-3.5 py-1.5 rounded-full mb-5 backdrop-blur-sm transition"
        >
          ← Volver a todas las apps
        </Link>

        {/* Logo flotante oficial sobre el fondo volcánico */}
        <img
          src="/projects/dragons-knights/logo.png"
          alt="Dragons & Knights: War of the Realms"
          className="w-[260px] sm:w-[320px] h-auto mb-3 select-none pointer-events-none drop-shadow-[0_14px_28px_rgba(0,0,0,0.85)]"
        />

        {/* Título medieval dorado */}
        <h1
          className={`${cinzel.className} text-2xl sm:text-3xl font-black tracking-wider uppercase text-transparent bg-clip-text bg-gradient-to-b from-[#fef08a] via-[#facc15] to-[#d97706] drop-shadow-[0_3px_14px_rgba(245,158,11,0.45)] mb-2`}
        >
          Únete a testear la app
        </h1>

        {/* Separador ornamental medieval */}
        <div className="flex items-center justify-center gap-3 w-48 mb-3 opacity-80">
          <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-amber-500/70" />
          <span className="text-amber-400 text-xs">◆</span>
          <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-amber-500/70" />
        </div>

        <p className="text-[#e2d2b8] text-sm sm:text-[15px] leading-relaxed max-w-md mb-7">
          Elige tu dispositivo para acceder a la prueba privada de{" "}
          <strong className="text-[#fef3c7]">Dragons &amp; Knights</strong>.
        </p>

        {/* Selector de dispositivo estilo escudo forjado */}
        <div className="grid grid-cols-2 gap-3.5 w-full mb-5">
          <button
            type="button"
            onClick={() => setPlatform("android")}
            className={`relative rounded-2xl p-4 border-2 flex flex-col items-center gap-1.5 transition-all duration-200 cursor-pointer ${
              platform === "android"
                ? "bg-gradient-to-b from-[#173620]/95 to-[#0b1f12]/95 border-emerald-400/85 shadow-[inset_0_1px_0_rgba(134,239,172,0.35),0_0_24px_rgba(34,197,94,0.28)]"
                : "bg-gradient-to-b from-[#24160c]/90 to-[#140c06]/95 border-amber-700/45 hover:border-amber-500/75 shadow-[inset_0_1px_0_rgba(253,224,71,0.14)]"
            }`}
          >
            <FaAndroid
              className={`text-2xl ${
                platform === "android" ? "text-emerald-300" : "text-emerald-400/80"
              }`}
            />
            <span className={`${cinzel.className} font-extrabold text-sm tracking-wider text-[#fef3c7]`}>
              ANDROID
            </span>
            <span
              className={`text-xs ${
                platform === "android" ? "text-emerald-200/90" : "text-[#b7a184]"
              }`}
            >
              Google Play (3 pasos)
            </span>
          </button>

          <button
            type="button"
            onClick={() => setPlatform("apple")}
            className={`relative rounded-2xl p-4 border-2 flex flex-col items-center gap-1.5 transition-all duration-200 cursor-pointer ${
              platform === "apple"
                ? "bg-gradient-to-b from-[#3b2410]/95 to-[#1f1208]/95 border-amber-400/90 shadow-[inset_0_1px_0_rgba(254,240,138,0.35),0_0_24px_rgba(245,158,11,0.3)]"
                : "bg-gradient-to-b from-[#24160c]/90 to-[#140c06]/95 border-amber-700/45 hover:border-amber-500/75 shadow-[inset_0_1px_0_rgba(253,224,71,0.14)]"
            }`}
          >
            <FaApple className="text-2xl text-[#f5e7cf]" />
            <span className={`${cinzel.className} font-extrabold text-sm tracking-wider text-[#fef3c7]`}>
              APPLE
            </span>
            <span
              className={`text-xs ${
                platform === "apple" ? "text-amber-200/90" : "text-[#b7a184]"
              }`}
            >
              iOS / TestFlight
            </span>
          </button>
        </div>

        {/* Panel Android (Pergamino oscuro / Hierro forjado con 3 pasos) */}
        {platform === "android" ? (
          <div className="relative w-full rounded-2xl bg-gradient-to-b from-[#1d120a]/95 to-[#110a05]/95 border-2 border-amber-700/60 p-5 sm:p-6 flex flex-col gap-4 backdrop-blur-md shadow-[inset_0_1px_0_rgba(253,224,71,0.22),0_20px_50px_rgba(0,0,0,0.75)]">
            {/* Remaches dorados en las 4 esquinas */}
            <span className="pointer-events-none absolute top-2.5 left-2.5 w-1.5 h-1.5 rounded-full bg-amber-400/75 shadow-[0_0_6px_rgba(250,204,21,0.8)]" />
            <span className="pointer-events-none absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-amber-400/75 shadow-[0_0_6px_rgba(250,204,21,0.8)]" />
            <span className="pointer-events-none absolute bottom-2.5 left-2.5 w-1.5 h-1.5 rounded-full bg-amber-400/75 shadow-[0_0_6px_rgba(250,204,21,0.8)]" />
            <span className="pointer-events-none absolute bottom-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-amber-400/75 shadow-[0_0_6px_rgba(250,204,21,0.8)]" />

            <p className="text-xs sm:text-sm text-[#dfd0b8] leading-relaxed px-2">
              {step === 0 && (
                <>
                  Usa el <strong className="text-[#fef3c7]">mismo correo de Google</strong> que tienes en
                  Google Play. Completa cada paso y vuelve a esta pestaña para desbloquear el siguiente.
                </>
              )}
              {step === 1 && (
                <span className="block rounded-xl bg-emerald-950/65 border border-emerald-500/45 px-3.5 py-2.5 text-emerald-100">
                  ✅ ¡Paso 1 listo! Ahora pulsa el <strong className="text-white">Paso 2</strong> y toca en{" "}
                  <em className="text-amber-200">«Become a tester» / «Convertirse en tester»</em>.
                </span>
              )}
              {step === 2 && (
                <span className="block rounded-xl bg-emerald-950/65 border border-emerald-500/45 px-3.5 py-2.5 text-emerald-100">
                  ⚔️ ¡Acceso activado! Ya puedes pulsar el <strong className="text-white">Paso 3</strong>{" "}
                  para instalar <strong className="text-[#fef3c7]">Dragons &amp; Knights</strong> desde Google Play.
                </span>
              )}
            </p>

            <div className="flex flex-col gap-3">
              {/* Paso 1: Grupo de Google */}
              <a
                href={GOOGLE_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleStepClick(1)}
                className={`w-full rounded-xl px-4 py-3.5 font-extrabold text-sm flex items-center justify-between border-2 transition-all duration-150 hover:-translate-y-0.5 ${
                  step1Done
                    ? "bg-gradient-to-b from-[#165c32] to-[#0e3f22] border-emerald-400/80 text-emerald-100 shadow-[inset_0_1px_0_rgba(167,243,208,0.28)]"
                    : "bg-gradient-to-b from-[#f59e0b] via-[#d97706] to-[#9a3412] border-[#fde047]/85 text-white shadow-[inset_0_1px_0_rgba(254,249,195,0.45),0_8px_22px_rgba(217,119,6,0.38)]"
                }`}
              >
                <span className={`${cinzel.className} tracking-wide text-left`}>1. UNIRME AL GRUPO</span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-black/30 whitespace-nowrap">
                  {step1Done ? "✓ Hecho" : "Paso 1 →"}
                </span>
              </a>

              {/* Paso 2: Opt-in Become a tester */}
              {step1Done ? (
                <a
                  href={GOOGLE_PLAY_TEST_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleStepClick(2)}
                  className={`w-full rounded-xl px-4 py-3.5 font-extrabold text-sm flex items-center justify-between border-2 transition-all duration-150 hover:-translate-y-0.5 ${
                    step2Done
                      ? "bg-gradient-to-b from-[#165c32] to-[#0e3f22] border-emerald-400/80 text-emerald-100 shadow-[inset_0_1px_0_rgba(167,243,208,0.28)]"
                      : "bg-gradient-to-b from-[#f59e0b] via-[#d97706] to-[#9a3412] border-[#fde047]/85 text-white shadow-[inset_0_1px_0_rgba(254,249,195,0.45),0_8px_24px_rgba(245,158,11,0.42)]"
                  }`}
                >
                  <span className={`${cinzel.className} tracking-wide text-left`}>2. ACTIVAR ACCESO TESTER</span>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-black/30 whitespace-nowrap">
                    {step2Done ? "✓ Hecho" : "Paso 2 →"}
                  </span>
                </a>
              ) : (
                <div
                  aria-disabled="true"
                  className="w-full rounded-xl px-4 py-3.5 font-bold text-sm flex items-center justify-between bg-[#1a110a]/85 border-2 border-amber-900/35 text-[#8a755b] cursor-not-allowed"
                >
                  <span className={`${cinzel.className} tracking-wide text-left`}>2. ACTIVAR ACCESO TESTER</span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-black/35 whitespace-nowrap">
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
                  className="w-full rounded-xl px-4 py-3.5 font-extrabold text-sm flex items-center justify-between border-2 bg-gradient-to-b from-[#22c55e] via-[#16a34a] to-[#14532d] border-emerald-300/90 text-white shadow-[inset_0_1px_0_rgba(220,252,231,0.45),0_8px_26px_rgba(34,197,94,0.45)] transition-all duration-150 hover:-translate-y-0.5"
                >
                  <span className={`${cinzel.className} tracking-wide text-left`}>3. DESCARGAR EN GOOGLE PLAY</span>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-black/30 whitespace-nowrap">
                    Instalar →
                  </span>
                </a>
              ) : (
                <div
                  aria-disabled="true"
                  className="w-full rounded-xl px-4 py-3.5 font-bold text-sm flex items-center justify-between bg-[#1a110a]/85 border-2 border-amber-900/35 text-[#8a755b] cursor-not-allowed"
                >
                  <span className={`${cinzel.className} tracking-wide text-left`}>3. DESCARGAR EN GOOGLE PLAY</span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-black/35 whitespace-nowrap">
                    🔒 Bloqueado
                  </span>
                </div>
              )}
            </div>

            {!step2Done && (
              <button
                type="button"
                onClick={() => advanceToStep(2)}
                className="text-xs text-amber-200/70 hover:text-amber-200 underline underline-offset-4 cursor-pointer transition"
              >
                ¿Ya eres tester? Desbloquear descarga directa
              </button>
            )}
          </div>
        ) : (
          /* Panel Apple */
          <div className="relative w-full rounded-2xl bg-gradient-to-b from-[#1d120a]/95 to-[#110a05]/95 border-2 border-amber-700/60 p-5 sm:p-6 flex flex-col gap-4 backdrop-blur-md shadow-[inset_0_1px_0_rgba(253,224,71,0.22),0_20px_50px_rgba(0,0,0,0.75)]">
            <span className="pointer-events-none absolute top-2.5 left-2.5 w-1.5 h-1.5 rounded-full bg-amber-400/75 shadow-[0_0_6px_rgba(250,204,21,0.8)]" />
            <span className="pointer-events-none absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-amber-400/75 shadow-[0_0_6px_rgba(250,204,21,0.8)]" />
            <span className="pointer-events-none absolute bottom-2.5 left-2.5 w-1.5 h-1.5 rounded-full bg-amber-400/75 shadow-[0_0_6px_rgba(250,204,21,0.8)]" />
            <span className="pointer-events-none absolute bottom-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-amber-400/75 shadow-[0_0_6px_rgba(250,204,21,0.8)]" />

            <p className="text-xs sm:text-sm text-[#dfd0b8] leading-relaxed">
              {APPLE_TEST_URL ? (
                <>
                  <strong className="text-[#fef3c7]">Dragons &amp; Knights</strong> ya está lista para
                  iPhone. Descárgala en un toque.
                </>
              ) : (
                <>
                  La versión de <strong className="text-[#fef3c7]">iOS (TestFlight)</strong> estará
                  disponible muy pronto. Escríbenos si quieres acceso anticipado.
                </>
              )}
            </p>

            {APPLE_TEST_URL ? (
              <a
                href={APPLE_TEST_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full rounded-xl px-4 py-3.5 font-extrabold text-sm flex items-center justify-between border-2 bg-gradient-to-b from-[#f59e0b] via-[#d97706] to-[#9a3412] border-[#fde047]/85 text-white shadow-[inset_0_1px_0_rgba(254,249,195,0.45),0_8px_22px_rgba(217,119,6,0.38)] transition hover:-translate-y-0.5"
              >
                <span className={`${cinzel.className} tracking-wide`}>DESCARGAR EN IOS</span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-black/30">Abrir →</span>
              </a>
            ) : (
              <a
                href="mailto:nekulabs@gmail.com?subject=Acceso%20TestFlight%20Dragons%20%26%20Knights%20iOS"
                className="w-full rounded-xl px-4 py-3.5 font-extrabold text-sm flex items-center justify-between border-2 bg-gradient-to-b from-[#3d230d] to-[#231307] border-amber-500/70 hover:border-amber-400 text-amber-100 shadow-[inset_0_1px_0_rgba(253,224,71,0.2)] transition hover:-translate-y-0.5"
              >
                <span className={`${cinzel.className} tracking-wide text-left`}>SOLICITAR ACCESO TESTFLIGHT</span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-black/30 whitespace-nowrap">Email →</span>
              </a>
            )}
          </div>
        )}

        <p className="text-xs text-[#a89275] mt-6">
          ¿Dudas? Escríbenos a{" "}
          <a
            href="mailto:nekulabs@gmail.com"
            className="text-amber-200/90 underline hover:text-amber-300"
          >
            nekulabs@gmail.com
          </a>
        </p>
      </div>
    </section>
  );
}
