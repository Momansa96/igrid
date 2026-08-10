import "server-only";

import { clientPublic } from "@/services/supabase/serveur";
import { formationsDemo, prestationsDemo, realisationsDemo } from "@/data/demonstration";
import type { CleBesoin } from "@/config/besoins";
import type {
  Article,
  CategorieRealisation,
  Formation,
  Prestation,
  Realisation,
  Temoignage,
} from "@/types/contenus";

/**
 * Lectures du site vitrine.
 *
 * Le filtre `publie` n'est pas répété ici : la sécurité au niveau ligne l'applique
 * déjà côté base. Le dupliquer donnerait l'illusion que c'est le code qui protège,
 * et laisserait croire qu'on peut le retirer sans conséquence.
 */

const supabaseConfigure = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

/**
 * Repli local, réservé au développement.
 *
 * Permet de travailler l'interface avant que Supabase existe. En production, on ne
 * replie jamais : `clientPublic()` lève, et un déploiement mal configuré échoue au
 * lieu de servir un catalogue figé que personne ne pourrait mettre à jour — c'est
 * exactement le genre de panne qui passe inaperçue pendant des semaines.
 */
export const modeDemonstrationLocale =
  !supabaseConfigure && process.env.NODE_ENV !== "production";

if (modeDemonstrationLocale) {
  console.warn(
    "[igrid.donnees.locales] Supabase non configuré : le site est servi depuis src/data/demonstration.ts. " +
      "Renseigner .env.local pour lire la vraie base.",
  );
}

/**
 * Motif de journal stable, volontairement greppable : une alerte de production peut
 * s'y accrocher. Sans ça, une panne Supabase se traduirait par des pages vides
 * silencieuses, ce qui est le pire des cas — le site paraît en ligne et ne vend rien.
 */
function signalerEchec(operation: string, erreur: { message: string }): void {
  console.error(`[igrid.lecture.echec] ${operation} — ${erreur.message}`);
}

async function lire<T>(
  operation: string,
  requete: PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
): Promise<T[]> {
  const { data, error } = await requete;
  if (error) {
    signalerEchec(operation, error);
    return [];
  }
  return data ?? [];
}

// --- Prestations -----------------------------------------------------------

export async function listerPrestations(besoin?: CleBesoin): Promise<Prestation[]> {
  if (modeDemonstrationLocale) {
    return prestationsDemo
      .filter((p) => !besoin || p.besoins.includes(besoin))
      .sort((a, z) => a.ordre - z.ordre);
  }

  let requete = clientPublic().from("prestations").select("*").order("ordre");
  // `contains` sur un tableau Postgres : c'est cet appel que sert l'index GIN.
  if (besoin) requete = requete.contains("besoins", [besoin]);
  return lire<Prestation>(`prestations(besoin=${besoin ?? "tous"})`, requete);
}

export async function prestationParSlug(slug: string): Promise<Prestation | null> {
  if (modeDemonstrationLocale) {
    return prestationsDemo.find((p) => p.slug === slug) ?? null;
  }

  const { data, error } = await clientPublic()
    .from("prestations")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    signalerEchec(`prestation(${slug})`, error);
    return null;
  }
  return data as Prestation | null;
}

// --- Réalisations ----------------------------------------------------------

export async function listerRealisations(
  options: {
    besoin?: CleBesoin;
    categorie?: CategorieRealisation;
    /** Slug à retirer du résultat, pour les suggestions en bas d'une fiche. */
    saufSlug?: string;
    limite?: number;
  } = {},
): Promise<Realisation[]> {
  if (modeDemonstrationLocale) {
    const resultat = realisationsDemo
      .filter((r) => !options.besoin || r.besoins.includes(options.besoin))
      .filter((r) => !options.categorie || r.categorie === options.categorie)
      .filter((r) => !options.saufSlug || r.slug !== options.saufSlug)
      .sort((a, z) => z.ordre - a.ordre || (z.annee ?? 0) - (a.annee ?? 0));
    return options.limite ? resultat.slice(0, options.limite) : resultat;
  }

  let requete = clientPublic()
    .from("realisations")
    .select("*")
    .order("ordre", { ascending: false })
    .order("annee", { ascending: false, nullsFirst: false });

  if (options.besoin) requete = requete.contains("besoins", [options.besoin]);
  if (options.categorie) requete = requete.eq("categorie", options.categorie);
  if (options.saufSlug) requete = requete.neq("slug", options.saufSlug);
  if (options.limite) requete = requete.limit(options.limite);

  return lire<Realisation>(
    `realisations(${options.besoin ?? "-"}/${options.categorie ?? "-"})`,
    requete,
  );
}

export async function realisationParSlug(slug: string): Promise<Realisation | null> {
  if (modeDemonstrationLocale) {
    return realisationsDemo.find((r) => r.slug === slug) ?? null;
  }

  const { data, error } = await clientPublic()
    .from("realisations")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    signalerEchec(`realisation(${slug})`, error);
    return null;
  }
  return data as Realisation | null;
}

// --- Formations ------------------------------------------------------------

export async function listerFormations(besoin?: CleBesoin): Promise<Formation[]> {
  if (modeDemonstrationLocale) {
    return formationsDemo
      .filter((f) => !besoin || f.besoins.includes(besoin))
      .sort((a, z) => a.ordre - z.ordre);
  }

  let requete = clientPublic().from("formations").select("*").order("ordre");
  if (besoin) requete = requete.contains("besoins", [besoin]);
  return lire<Formation>(`formations(besoin=${besoin ?? "tous"})`, requete);
}

// --- Articles --------------------------------------------------------------

export async function listerArticles(limite?: number): Promise<Article[]> {
  // Aucun article dans le jeu local : les deux articles du site actuel sont noyés
  // dans le spam injecté et n'ont pas été repris. La page affiche son état vide.
  if (modeDemonstrationLocale) return [];

  let requete = clientPublic()
    .from("articles")
    .select("*")
    .order("date_publication", { ascending: false });
  if (limite) requete = requete.limit(limite);
  return lire<Article>("articles", requete);
}

export async function articleParSlug(slug: string): Promise<Article | null> {
  if (modeDemonstrationLocale) return null;

  const { data, error } = await clientPublic()
    .from("articles")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    signalerEchec(`article(${slug})`, error);
    return null;
  }
  return data as Article | null;
}

// --- Témoignages -----------------------------------------------------------

export async function listerTemoignages(): Promise<Temoignage[]> {
  // Volontairement vide en local : inventer un avis signé du nom d'une entreprise
  // réelle serait un faux, et s'effondrerait à la première vérification.
  if (modeDemonstrationLocale) return [];

  return lire<Temoignage>(
    "temoignages",
    clientPublic().from("temoignages").select("*").order("ordre"),
  );
}
