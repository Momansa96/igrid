/**
 * Coordonnées et identité IGRID.
 *
 * Sources : page Facebook officielle (fb.com/igridcom) et igrid.media, relevées le
 * 2026-08-08. À faire confirmer par le client avant mise en ligne : le site actuel
 * étant compromis, tout ce qui n'a pas été recoupé avec Facebook est suspect.
 */
export const site = {
  nom: "IGRID",
  baseline: "Creative Company",
  metier: "Agence de publicité et de création visuelle",
  ville: "Cotonou, Bénin",
  adresse: "Lot 117, Ste Rita — Cotonou, Bénin, 01 BP 1446",

  /** Détail postal, pour les données structurées. Reprend `adresse` en pièces. */
  adressePostale: {
    rue: "Lot 117, Ste Rita",
    boitePostale: "01 BP 1446",
    ville: "Cotonou",
    pays: "BJ",
  },

  // Le numéro sert à la fois d'appel et de lien WhatsApp : au Bénin, WhatsApp est
  // le canal de contact réel, l'e-mail arrive loin derrière.
  telephone: "+229 69 67 15 95",
  telephoneE164: "22969671595",

  reseaux: {
    facebook: "https://facebook.com/igridcom",
    instagram: "https://instagram.com/igridmedia",
  },

  /** Preuve sociale reprise de la page Facebook, à réactualiser avant livraison. */
  avis: { note: 100, nombre: 6 },
} as const;

/**
 * Adresse publique du site.
 *
 * Nécessaire au référencement, et pas seulement par confort : sans base absolue,
 * les URL Open Graph restent relatives et un lien partagé sur WhatsApp — le canal
 * de contact réel au Bénin — sort sans vignette ni titre.
 *
 * Vercel n'expose pas d'URL de production à la compilation sous une forme stable ;
 * on la déclare donc explicitement, avec le déploiement actuel pour repli afin
 * qu'un environnement oublié dégrade la vignette au lieu de casser la compilation.
 */
export const urlSite = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://igrid-phi.vercel.app"
).replace(/\/$/, "");

/**
 * Interrupteur d'indexation — **un seul endroit**, lu par `layout.tsx`, `robots.ts`
 * et `sitemap.ts`.
 *
 * Faux par défaut, et c'est délibéré : cette maquette emploie la marque et les
 * visuels d'IGRID. La laisser s'indexer avant leur accord publierait leur contenu
 * sous un domaine qui n'est pas le leur. Le jour de l'accord, poser
 * `NEXT_PUBLIC_SITE_INDEXABLE=true` — tout le reste du référencement est déjà en
 * place et n'attend que ça.
 */
export const siteIndexable = process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true";

/** Ouvre WhatsApp avec un message pré-rempli : le prospect n'a plus qu'à envoyer. */
export function lienWhatsApp(message: string): string {
  return `https://wa.me/${site.telephoneE164}?text=${encodeURIComponent(message)}`;
}
