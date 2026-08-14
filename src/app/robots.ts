import type { MetadataRoute } from "next";
import { siteIndexable, urlSite } from "@/config/site";

/**
 * robots.txt.
 *
 * Deux états, pilotés par le même interrupteur que la balise `robots` du layout :
 * les laisser diverger produirait le pire des cas — une page qui s'annonce
 * indexable dans son en-tête et interdite dans le fichier, ou l'inverse.
 *
 * `/admin` reste interdit dans les deux cas. Il répond une page de connexion, donc
 * rien de sensible ne fuiterait, mais un tableau de bord dans les résultats de
 * recherche invite à s'y essayer.
 */
export default function robots(): MetadataRoute.Robots {
  if (!siteIndexable) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin" },
    sitemap: `${urlSite}/sitemap.xml`,
    host: urlSite,
  };
}
