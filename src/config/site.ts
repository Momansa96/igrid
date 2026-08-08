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

/** Ouvre WhatsApp avec un message pré-rempli : le prospect n'a plus qu'à envoyer. */
export function lienWhatsApp(message: string): string {
  return `https://wa.me/${site.telephoneE164}?text=${encodeURIComponent(message)}`;
}
