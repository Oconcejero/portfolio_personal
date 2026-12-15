import type { Metadata } from "next";
import Link from "next/link";
import { testingApps } from "../../data/testingApps";

export const metadata: Metadata = {
  title: "Testeo de Aplicaciones · Neku.dev",
  description:
    "Únete a probar las aplicaciones móviles de NekuLab en Android y iOS en 2 sencillos pasos.",
};

export default function TestersHubPage() {
  return (
    <section className="min-h-screen bg-[#070B14] text-white pt-28 pb-20 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-purple-300 bg-purple-500/15 border border-purple-500/40 px-4 py-1.5 rounded-full mb-4">
            NekuLab · Beta Testers
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-4">
            Testeo de Aplicaciones
          </h1>
          <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto">
            Elige la aplicación que quieres probar. En dos clics te unes al grupo y la
            descargas directamente en tu móvil.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {testingApps.map((app) => {
            const cardContent = (
              <div
                className="group relative overflow-hidden rounded-3xl bg-[#0F1524] border border-slate-800 hover:border-slate-500 transition-all duration-300 hover:-translate-y-1 shadow-xl flex flex-col h-full"
                style={{
                  boxShadow: `0 0 35px -12px ${app.accent}44`,
                }}
              >
                {/* Imagen gigante superior */}
                <div className="relative w-full h-56 sm:h-64 overflow-hidden bg-[#050508]">
                  <img
                    src={app.image}
                    alt={app.name}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F1524] via-[#0F1524]/30 to-transparent" />
                  <span
                    className="absolute top-4 left-4 text-xs font-bold px-3 py-1 rounded-full backdrop-blur-md border"
                    style={{
                      backgroundColor: `${app.accent}24`,
                      borderColor: `${app.accent}88`,
                      color: "#FFFFFF",
                    }}
                  >
                    {app.platforms}
                  </span>
                </div>

                {/* Texto + botón gigante */}
                <div className="p-6 flex flex-col flex-1 justify-between gap-5">
                  <div>
                    <h2 className="text-2xl font-extrabold tracking-tight text-white mb-2">
                      {app.name}
                    </h2>
                    <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
                      {app.subtitle}
                    </p>
                  </div>

                  <div
                    className="w-full py-3.5 px-5 rounded-2xl font-extrabold text-sm sm:text-base tracking-wide text-center flex items-center justify-between transition-opacity group-hover:opacity-95"
                    style={{
                      backgroundColor: app.accent,
                      color: "#050508",
                    }}
                  >
                    <span>UNIRME A TESTEAR</span>
                    <span className="text-lg leading-none">→</span>
                  </div>
                </div>
              </div>
            );

            if (app.external) {
              return (
                <a
                  key={app.slug}
                  href={app.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block h-full"
                >
                  {cardContent}
                </a>
              );
            }

            return (
              <Link key={app.slug} href={app.href} className="block h-full">
                {cardContent}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
