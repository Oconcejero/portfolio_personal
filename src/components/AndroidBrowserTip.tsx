"use client";

import { useEffect, useState } from "react";
import { isAndroidDevice, toChromeIntentUrl } from "@/lib/androidIntents";

export default function AndroidBrowserTip() {
  const [copied, setCopied] = useState(false);
  const [chromeUrl, setChromeUrl] = useState<string | null>(null);

  useEffect(() => {
    if (isAndroidDevice() && typeof window !== "undefined") {
      setChromeUrl(toChromeIntentUrl(window.location.href));
    }
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore if clipboard is unavailable
    }
  };

  return (
    <div className="rounded-xl bg-amber-500/10 border border-amber-400/35 px-3.5 py-2.5 text-left text-xs text-amber-100/90 leading-relaxed flex flex-col gap-2">
      <p>
        <strong className="text-amber-300">¿Vienes desde Telegram o WhatsApp?</strong> Los botones
        te abrirán Chrome y Google Play automáticamente. Si algo falla, abre esta página en tu
        navegador:
      </p>
      <div className="flex flex-wrap gap-2">
        {chromeUrl && (
          <a
            href={chromeUrl}
            className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#050508] transition"
          >
            Abrir en Chrome →
          </a>
        )}
        <button
          type="button"
          onClick={handleCopy}
          className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-200 transition cursor-pointer"
        >
          {copied ? "✓ Enlace copiado" : "Copiar enlace"}
        </button>
      </div>
    </div>
  );
}
