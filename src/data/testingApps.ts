export interface TestingApp {
  slug: string;
  name: string;
  subtitle: string;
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
    image: "/projects/MSC.jpg",
    accent: "#A855F7",
    platforms: "Android (2 pasos) · iOS",
    href: "/testers/msc",
    external: false,
  },
  {
    slug: "kickerlab",
    name: "KickerLab",
    subtitle: "Manager de fútbol online. Crea tu plantilla y compite en directo.",
    image: "/projects/KickerLab.jpg",
    accent: "#10E88A",
    platforms: "Android (2 pasos) · App Store",
    href: "https://oconcejero.github.io/kickerlabLegal/testers.html",
    external: true,
  },
  {
    slug: "dragons-knights",
    name: "Dragons & Knights",
    subtitle: "Juego de defensa de torres y batallas online.",
    image: "/projects/DragonsAndKnights.jpg",
    accent: "#F59E0B",
    platforms: "Android (2 pasos) · iOS",
    href: "https://oconcejero.github.io/dragons-knights/testers.html",
    external: true,
  },
  {
    slug: "dyrectorium",
    name: "Dyrectorium",
    subtitle: "Directorio de comunidades y canales en tiempo real.",
    image: "/projects/Dyrectorium.jpg",
    accent: "#38BDF8",
    platforms: "Android (2 pasos) · iOS",
    href: "https://oconcejero.github.io/dyrectorium-privacy/testers.html",
    external: true,
  },
];
