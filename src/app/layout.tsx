import type { Metadata } from "next";
import { Instrument_Sans, JetBrains_Mono } from "next/font/google";
import { site, siteIndexable, urlSite } from "@/config/site";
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

const descriptionSite =
  "IGRID conçoit l'identité, l'affichage, les supports imprimés et les interfaces des " +
  "marques béninoises. Dites-nous ce qu'il vous manque, nous vous montrons ce que nous " +
  "avons déjà fait.";

/** Vignette de partage. Ratio 2,7 pour 1,91 attendu : les réseaux recadrent au centre. */
const vignettePartage = {
  url: "/visuels/igrid-banniere-equipe.jpg",
  width: 1860,
  height: 689,
  alt: `L'équipe d'${site.nom}, ${site.metier.toLowerCase()} à ${site.ville}`,
};

export const metadata: Metadata = {
  // Sans base absolue, toute URL relative de cette page — vignette comprise — est
  // rejetée : un lien partagé sur WhatsApp sortirait alors nu, sans titre ni image.
  metadataBase: new URL(urlSite),
  title: {
    default: `${site.nom} — ${site.metier} à ${site.ville}`,
    template: `%s — ${site.nom}`,
  },
  description: descriptionSite,
  // Le titre du template ne s'applique pas à l'accueil : `applicationName` et
  // `authors` restent au niveau du site pour ne pas être répétés par page.
  applicationName: site.nom,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_BJ",
    siteName: site.nom,
    url: "/",
    title: `${site.nom} — ${site.metier} à ${site.ville}`,
    description: descriptionSite,
    images: [vignettePartage],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.nom} — ${site.metier} à ${site.ville}`,
    description: descriptionSite,
    images: [vignettePartage.url],
  },
  // Tout le référencement est en place ; seul cet interrupteur le retient. Voir
  // `siteIndexable` dans config/site.ts pour la raison — la marque est celle d'IGRID.
  robots: siteIndexable
    ? { index: true, follow: true, googleBot: { index: true, follow: true } }
    : { index: false, follow: false },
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
