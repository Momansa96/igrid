import type { Metadata } from "next";
import { Instrument_Sans, JetBrains_Mono } from "next/font/google";
import { site } from "@/config/site";
import "./globals.css";

const sans = Instrument_Sans({
  variable: "--police-sans",
  subsets: ["latin"],
  display: "swap",
});

// Réservé aux étiquettes : catégories, années, numérotation. Deux graisses suffisent,
// en charger plus alourdirait la première peinture pour un gain nul.
const mono = JetBrains_Mono({
  variable: "--police-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${site.nom} — ${site.metier} à ${site.ville}`,
    template: `%s — ${site.nom}`,
  },
  description:
    "IGRID conçoit l'identité, l'affichage, les supports imprimés et les interfaces des marques béninoises. Dites-nous ce qu'il vous manque, nous vous montrons ce que nous avons déjà fait.",
  openGraph: {
    type: "website",
    locale: "fr_BJ",
    siteName: site.nom,
  },
  // La démo de prospection ne doit pas se retrouver indexée sous le nom du client
  // avant qu'il ait donné son accord.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      data-scroll-behavior="smooth"
      className={`${sans.variable} ${mono.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-papier font-sans text-encre">
        {children}
      </body>
    </html>
  );
}
