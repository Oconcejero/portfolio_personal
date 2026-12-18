export interface TestingApp {
  slug: string;
  name: string;
  subtitle: string;
  footerDescription: string;
  image: string;
  accent: string;
  platforms: string;
  href: string;
  external?: boolean;
}

export const testingApps: TestingApp[] = [
  {
    slug: "msc",
    name: "MSC · Mi Santa Cabeza",
    subtitle: "Apunta ideas y cambios de tus proyectos con audio, imágenes y texto.",
    footerDescription:
      "MSC · Mi Santa Cabeza es tu cuaderno inteligente de proyectos: captura ideas, notas de voz, imágenes y cambios al instante para no perder ningún detalle mientras creas.",
    image: "/projects/MSC.jpg",
    accent: "#A855F7",
    platforms: "Android (3 pasos) · App Store",
    href: "/testers/msc",
    external: false,
  },
  {
    slug: "kickerlab",
    name: "KickerLab",
    subtitle: "Manager de fútbol online. Crea tu plantilla y compite en directo.",
    footerDescription:
      "KickerLab es un juego online de manager de fútbol donde construyes tu plantilla, gestionas tácticas, disputas partidos en vivo y compites por llegar a lo más alto del ranking.",
    image: "/projects/KickerLab.jpg",
    accent: "#10E88A",
    platforms: "Android (3 pasos) · App Store",
    href: "/testers/kickerlab",
    external: false,
  },
  {
    slug: "dragons-knights",
    name: "Dragons & Knights",
    subtitle: "Juego de defensa de torres y batallas online.",
    footerDescription:
      "Dragons & Knights: War of the Realms es un juego de defensa de torres y estrategia online donde disparas, multiplicas tus tropas y conquistas reinos en batallas en tiempo real.",
    image: "/projects/DragonsAndKnights.jpg",
    accent: "#F59E0B",
    platforms: "Android (3 pasos) · App Store",
    href: "/testers/dragons-knights",
    external: false,
  },
  {
    slug: "dyrectorium",
    name: "Dyrectorium",
    subtitle: "Directorio de comunidades y canales en tiempo real.",
    footerDescription:
      "Dyrectorium es un directorio en tiempo real de comunidades, creadores y marcas diseñado para descubrir canales activos y conectar personas con intereses comunes.",
    image: "/projects/Dyrectorium.jpg",
    accent: "#38BDF8",
    platforms: "Android (3 pasos) · App Store",
    href: "/testers/dyrectorium",
    external: false,
  },
  {
    slug: "photocombat",
    name: "PhotoCombat",
    subtitle: "Compite en duelos de fotografía, sube tus mejores fotos y escala en el ranking.",
    footerDescription:
      "PhotoCombat es una app social de duelos fotográficos donde subes tus mejores capturas, votas en enfrentamientos en directo y escalas posiciones en el ranking.",
    image: "/projects/PhotoCombat.jpg",
    accent: "#FF6B00",
    platforms: "Android (3 pasos) · App Store",
    href: "/testers/photocombat",
    external: false,
  },
];
