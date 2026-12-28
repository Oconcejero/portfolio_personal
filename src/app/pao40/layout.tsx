import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "¡Felices 40, Pao! · Sube tu vídeo sorpresa",
  description: "Envía tu vídeo de felicitación para los 40 años de Pao.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function Pao40Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
