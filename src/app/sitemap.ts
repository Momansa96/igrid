import type { MetadataRoute } from "next";
import { besoins } from "@/config/besoins";
import { urlSite } from "@/config/site";
import { listerPrestations, listerRealisations } from "@/services/contenus";

/**
 * Plan du site.
 *
 * Construit depuis la base et non depuis une liste écrite à la main : une réalisation
 * publiée par IGRID depuis son tableau de bord doit entrer dans le plan sans qu'on
 * touche au code. Une liste recopiée aurait figé le site au jour de sa rédaction, et
 * personne ne s'en apercevrait — c'est précisément ce qui ne se voit pas.
 *
 * Les pages non publiées n'y figurent pas : la sécurité au niveau ligne les écarte
 * déjà des lectures, donc la question ne se pose pas ici.
 *
 * `/admin` en est absent, et `/devis?...` aussi : les variantes du configurateur sont
 * des états de formulaire, pas des pages à indexer séparément.
 */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Les formations n'ont pas d'URL propre — elles vivent toutes sur `/formations`.
  // Les y ajouter par fragment ne produirait que des doublons de cette page.
  const [prestations, realisations] = await Promise.all([
    listerPrestations(),
    listerRealisations(),
  ]);

  const url = (chemin: string) => `${urlSite}${chemin}`;

  return [
    { url: url("/"), changeFrequency: "weekly", priority: 1 },
    { url: url("/prestations"), changeFrequency: "monthly", priority: 0.9 },
    { url: url("/realisations"), changeFrequency: "weekly", priority: 0.9 },
    { url: url("/formations"), changeFrequency: "monthly", priority: 0.8 },
    // Priorité haute assumée : c'est la page qui convertit. Un visiteur qui arrive
    // dessus depuis une recherche est déjà en train de demander un devis.
    { url: url("/devis"), changeFrequency: "monthly", priority: 0.8 },

    // Les sept portes d'entrée par besoin sont l'architecture du site : ce sont
    // elles qui portent les requêtes réelles (« enseigne Cotonou », « logo Bénin »).
    ...besoins.map((besoin) => ({
      url: url(`/besoins/${besoin.cle}`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),

    ...prestations.map((prestation) => ({
      url: url(`/prestations/${prestation.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...realisations.map((realisation) => ({
      url: url(`/realisations/${realisation.slug}`),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
