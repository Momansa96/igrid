/**
 * Coordonnées et identité IGRID.
 *
 * Source unique de tout ce que le site affiche de l'agence : en-tête, pied de page,
 * données structurées, titres de page. Une coordonnée qui change se change ici, et
 * nulle part ailleurs.
 *
 * Valeurs relevées le 2026-08-08 sur la page Facebook officielle et l'ancien site.
 * À confirmer par IGRID.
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

  /** Preuve sociale reprise de la page Facebook. À réactualiser périodiquement. */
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
 * on la déclare donc explicitement. Le repli n'est pas une configuration — il évite
 * qu'un environnement oublié casse la compilation, et doit être remplacé par la vraie
 * adresse sur chaque déploiement.
 */
export const urlSite = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://igrid-phi.vercel.app"
).replace(/\/$/, "");

/**
 * Interrupteur d'indexation — **un seul endroit**, lu par `layout.tsx`, `robots.ts`
 * et `sitemap.ts`.
 *
 * Faux par défaut, et c'est délibéré : un déploiement dont le contenu n'a pas encore
 * été validé ne doit pas se faire indexer par accident. Ce qui entre dans l'index met
 * des semaines à en sortir.
 *
 * Le jour de l'ouverture, poser `NEXT_PUBLIC_SITE_INDEXABLE=true` et redéployer — la
 * variable est lue à la compilation. Tout le reste du référencement est déjà en place
 * et n'attend que ça ; voir docs/REFERENCEMENT.md.
 */
export const siteIndexable = process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true";

/** Ouvre WhatsApp avec un message pré-rempli : le prospect n'a plus qu'à envoyer. */
export function lienWhatsApp(message: string): string {
  return `https://wa.me/${site.telephoneE164}?text=${encodeURIComponent(message)}`;
}
