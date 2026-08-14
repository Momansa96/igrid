import "server-only";

import { clientPublic } from "@/services/supabase/serveur";
import type { CleBesoin } from "@/config/besoins";
import { cleClient } from "@/config/clients";
import type {
  CategorieRealisation,
  Formation,
  Prestation,
  Realisation,
  Temoignage,
} from "@/types/contenus";

/**
 * Lectures du site vitrine.
 *
 * **Un seul chemin de lecture : Supabase.** Le repli sur un catalogue local a existé
 * et a été retiré — il permettait de servir des pages qui semblaient à jour alors
 * qu'aucune modification faite depuis le tableau de bord ne s'y voyait. Sans base
 * configurée, `clientPublic()` lève : une erreur franche vaut mieux qu'un site qui
 * paraît en ligne et ne montre plus ce qu'IGRID publie.
 *
 * Le filtre `publie` n'est pas répété ici : la sécurité au niveau ligne l'applique
 * déjà côté base. Le dupliquer donnerait l'illusion que c'est le code qui protège,
 * et laisserait croire qu'on peut le retirer sans conséquence.
 *
 * **Chaque tri se termine par `cree_le`, et ce n'est pas un ornement.** `ordre` vaut
 * zéro par défaut, et rien n'oblige à le renseigner : six témoignages saisis d'affilée
 * portent donc tous la même valeur. Sur des ex æquo, Postgres ne promet aucun ordre —
 * il peut différer d'une requête à l'autre. Une page qui n'affiche qu'une partie de la
 * liste montrait alors des entrées différentes à chaque revalidation, sans qu'aucun
 * contenu ait changé. Le cas s'est produit dès la première saisie réelle.
 */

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
  let requete = clientPublic()
    .from("prestations")
    .select("*")
    .order("ordre")
    .order("cree_le");
  // `contains` sur un tableau Postgres : c'est cet appel que sert l'index GIN.
  if (besoin) requete = requete.contains("besoins", [besoin]);
  return lire<Prestation>(`prestations(besoin=${besoin ?? "tous"})`, requete);
}

export async function prestationParSlug(slug: string): Promise<Prestation | null> {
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
  let requete = clientPublic()
    .from("realisations")
    .select("*")
    .order("ordre", { ascending: false })
    .order("annee", { ascending: false, nullsFirst: false })
    .order("cree_le");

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

/**
 * Les clients pour lesquels une réalisation est publiée, dédoublonnés et triés.
 *
 * Requête dédiée plutôt que réutilisation de `listerRealisations` : la page
 * d'accueil n'en affiche que six, et un mur de clients bâti sur ces six-là aurait
 * discrètement omis les onze autres. Seule la colonne `client` est demandée — c'est
 * la seule dont ce mur a besoin.
 */
export async function listerClients(): Promise<string[]> {
  const brut = await lire<{ client: string | null }>(
    "clients",
    clientPublic().from("realisations").select("client"),
  );

  const vus = new Map<string, string>();
  for (const { client } of brut) {
    const nom = client?.trim();
    if (!nom) continue;
    // Premier orthographe rencontrée conservée : deux graphies du même client ne
    // doivent produire qu'une entrée, sans quoi le mur le nomme deux fois.
    const cle = cleClient(nom);
    if (!vus.has(cle)) vus.set(cle, nom);
  }

  return [...vus.values()].sort((a, z) => a.localeCompare(z, "fr"));
}

// --- Formations ------------------------------------------------------------

export async function listerFormations(besoin?: CleBesoin): Promise<Formation[]> {
  let requete = clientPublic()
    .from("formations")
    .select("*")
    .order("ordre")
    .order("cree_le");
  if (besoin) requete = requete.contains("besoins", [besoin]);
  return lire<Formation>(`formations(besoin=${besoin ?? "tous"})`, requete);
}

// --- Témoignages -----------------------------------------------------------

export async function listerTemoignages(): Promise<Temoignage[]> {
  return lire<Temoignage>(
    "temoignages",
    clientPublic().from("temoignages").select("*").order("ordre").order("cree_le"),
  );
}
