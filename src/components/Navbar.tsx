"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { FaGithub, FaLinkedin } from "react-icons/fa";

const NAV_ITEMS = [
  { href: "/", label: "Inicio" },
  { href: "/about", label: "Sobre mí" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/testers", label: "Testeo" },
  { href: "/contact", label: "Contacto" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  if (pathname?.startsWith("/pao40")) {
    return null;
  }

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const linkClass = (href: string) =>
    `px-3.5 py-1.5 rounded-full transition-all duration-200 ${
      isActive(href)
        ? "bg-[#EFEFEF] text-black font-semibold shadow-[0_0_14px_rgba(255,255,255,0.85)] ring-1 ring-white/80"
        : "text-black/80 hover:text-black hover:bg-white/35"
    }`;

  return (
    <nav className="w-full py-6 px-4 sm:px-6 md:px-10 bg-[#D9D9D9] border-b border-gray-300 fixed top-0 z-50">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        {/* IZQUIERDA: LOGO */}
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="text-2xl text-black font-bold tracking-tight hover:opacity-75 transition"
        >
          Neku
        </Link>

        {/* CENTRO: MENÚ ESCRITORIO */}
        <ul className="hidden md:flex items-center gap-3 sm:gap-4 text-black font-medium text-base sm:text-lg absolute left-1/2 -translate-x-1/2 whitespace-nowrap">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={linkClass(item.href)}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* BOTÓN HAMBURGUESA (solo móvil) */}
        <button
          className="md:hidden ml-auto text-black"
          onClick={() => setOpen(!open)}
          aria-label="Abrir menú"
        >
          {/* Icono simple de hamburguesa */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-7 w-7"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeWidth={2}
              d="M4 7h16M4 12h16M4 17h16"
            />
          </svg>
        </button>

        {/* MENÚ MÓVIL DESPLEGABLE */}
        {open && (
          <div className="md:hidden absolute top-full left-0 w-full bg-[#D9D9D9] border-b border-gray-300">
            <ul className="flex flex-col items-center gap-3 py-6 text-black font-medium text-lg">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={linkClass(item.href)}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* DERECHA: ICONOS */}
        <div className="hidden md:flex items-center gap-4 text-black text-xl ml-auto">
          <a
            href="https://github.com/Oconcejero"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-gray-700 transition"
          >
            <FaGithub />
          </a>

          <a
            href="https://www.linkedin.com/in/oconcejero/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-gray-700 transition"
          >
            <FaLinkedin />
          </a>
        </div>
      </div>
    </nav>
  );
}
