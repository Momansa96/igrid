"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { schemaParCle, type Schema } from "@/config/schemas-admin";
import { etatSession, traduireErreur } from "@/services/admin";
import { clientAvecSession } from "@/services/supabase/serveur";
import { lireFormulaire } from "@/utils/formulaire-admin";
import { CHEMIN_CONNEXION, destinationSure } from "@/utils/admin-navigation";
import { REPOS, type EtatFormulaire } from "@/utils/etat-formulaire";

/**
 * Écritures du tableau de bord.
 *
 * Deux règles tiennent tout ce fichier.
 *
 * **Chaque action réauthentifie.** Une action serveur est joignable par un POST
 * direct, sans passer par l'écran : le proxy garde les pages, pas les actions. La
 * sécurité au niveau ligne reste le vrai rempart — ces contrôles-ci servent à
 * refuser tôt et à dire pourquoi.
 *
 * **Rien n'est confirmé qui ne soit relu.** Une écriture qu'une policy refuse ne
 * lève pas toujours : un `update` qui ne trouve aucune ligne visible réussit en n'en
 * touchant aucune. Toutes les écritures renvoient donc leur ligne, et l'absence de
 * retour est traitée comme un échec. Afficher « enregistré » sur une requête qui n'a
 * rien écrit est le pire des mensonges, parce qu'il persiste ensuite en cache.
 */

const REFUS_NON_ADMIN =
  "Votre compte n'est pas administrateur. Demandez son inscription dans la table des administrateurs.";

/** Refuse tôt, et renvoie de quoi écrire. */
async function exigerAdministrateur() {
  const etat = await etatSession();
  if (!etat.configure) {
    return { ok: false as const, message: "Supabase n'est pas configuré sur ce déploiement." };
  }
  if (!etat.estAdministrateur) {
    return { ok: false as const, message: REFUS_NON_ADMIN };
  }
  return { ok: true as const, supabase: await clientAvecSession() };
}

/**
 * Le contenu irrigue l'accueil, les sept pages de besoin, les index et les fiches :
 * il n'existe pas de sous-ensemble à revalider qui soit plus juste que « tout ».
 * Les pages publiques ont par ailleurs un `revalidate` d'une minute — sans cet appel,
 * IGRID publierait et ne verrait rien changer pendant une minute, ce qui, en
 * démonstration, se lit comme une panne.
 */
function revaliderLeSitePublic(): void {
  revalidatePath("/", "layout");
}

function schemaOuRien(cle: unknown): Schema | null {
  return typeof cle === "string" ? (schemaParCle(cle) ?? null) : null;
}

// --- Connexion --------------------------------------------------------------

export async function seConnecter(
  _precedent: EtatFormulaire,
  donnees: FormData,
): Promise<EtatFormulaire> {
  const email = String(donnees.get("email") ?? "").trim();
  const motDePasse = String(donnees.get("motDePasse") ?? "");
  const suite = destinationSure(String(donnees.get("suite") ?? ""));

  if (!email || !motDePasse) {
    return { statut: "erreur", message: "Renseignez votre adresse et votre mot de passe." };
  }

  const supabase = await clientAvecSession();
  const { error } = await supabase.auth.signInWithPassword({ email, password: motDePasse });

  if (error) {
    // Volontairement sans distinguer « compte inconnu » de « mot de passe faux » :
    // la différence renseignerait qui cherche à savoir quels comptes existent.
    console.error(`[igrid.admin.connexion] refusée — ${error.message}`);
    return { statut: "erreur", message: "Adresse ou mot de passe incorrect." };
  }

  redirect(suite);
}

export async function seDeconnecter(): Promise<void> {
  const supabase = await clientAvecSession();
  await supabase.auth.signOut();
  redirect(CHEMIN_CONNEXION);
}

// --- Contenus ---------------------------------------------------------------

export async function enregistrerContenu(
  _precedent: EtatFormulaire,
  donnees: FormData,
): Promise<EtatFormulaire> {
  const schema = schemaOuRien(donnees.get("_schema"));
  if (!schema) return { statut: "erreur", message: "Type de contenu inconnu." };

  const acces = await exigerAdministrateur();
  if (!acces.ok) return { statut: "erreur", message: acces.message };

  const lecture = lireFormulaire(schema, donnees);
  if (!lecture.ok) return { statut: "erreur", message: lecture.message };

  const id = String(donnees.get("_id") ?? "").trim();

  // `.select()` sur les deux branches : c'est la ligne rendue qui prouve l'écriture.
  const { data, error } = id
    ? await acces.supabase
        .from(schema.table)
        .update(lecture.valeur)
        .eq("id", id)
        .select("id")
        .maybeSingle()
    : await acces.supabase
        .from(schema.table)
        .insert(lecture.valeur)
        .select("id")
        .maybeSingle();

  if (error) {
    console.error(`[igrid.admin.echec] ecriture(${schema.cle}) — ${error.message}`);
    return { statut: "erreur", message: traduireErreur(error, schema) };
  }

  if (!data) {
    // Ni erreur ni ligne : la policy a filtré la cible, ou l'identifiant ne
    // correspond à rien. Dans les deux cas, rien n'a été écrit.
    console.error(`[igrid.admin.echec] ecriture(${schema.cle}) — aucune ligne touchée`);
    return {
      statut: "erreur",
      message: "Rien n'a été enregistré : le contenu visé est introuvable ou vous n'y avez pas droit.",
    };
  }

  revaliderLeSitePublic();
  redirect(`/admin/${schema.cle}`);
}

export async function supprimerContenu(
  _precedent: EtatFormulaire,
  donnees: FormData,
): Promise<EtatFormulaire> {
  const schema = schemaOuRien(donnees.get("_schema"));
  if (!schema) return { statut: "erreur", message: "Type de contenu inconnu." };

  const acces = await exigerAdministrateur();
  if (!acces.ok) return { statut: "erreur", message: acces.message };

  const id = String(donnees.get("_id") ?? "").trim();
  if (!id) return { statut: "erreur", message: "Contenu à supprimer non identifié." };

  const { data, error } = await acces.supabase
    .from(schema.table)
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error(`[igrid.admin.echec] suppression(${schema.cle}) — ${error.message}`);
    return { statut: "erreur", message: traduireErreur(error, schema) };
  }
  if (!data) {
    return { statut: "erreur", message: "Rien n'a été supprimé : le contenu est introuvable." };
  }

  revaliderLeSitePublic();
  redirect(`/admin/${schema.cle}`);
}

/**
 * Publie ou dépublie sans ouvrir le formulaire.
 *
 * C'est le geste le plus fréquent d'IGRID — retirer une réalisation le temps d'un
 * accord client — et le seul qui mérite d'être à un clic depuis la liste.
 */
export async function basculerPublication(
  _precedent: EtatFormulaire,
  donnees: FormData,
): Promise<EtatFormulaire> {
  const schema = schemaOuRien(donnees.get("_schema"));
  if (!schema) return { statut: "erreur", message: "Type de contenu inconnu." };

  const acces = await exigerAdministrateur();
  if (!acces.ok) return { statut: "erreur", message: acces.message };

  const id = String(donnees.get("_id") ?? "").trim();
  const publie = donnees.get("_publie") === "true";

  const { data, error } = await acces.supabase
    .from(schema.table)
    .update({ publie })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error(`[igrid.admin.echec] publication(${schema.cle}) — ${error.message}`);
    return { statut: "erreur", message: traduireErreur(error, schema) };
  }
  if (!data) {
    return { statut: "erreur", message: "Rien n'a changé : le contenu est introuvable." };
  }

  revaliderLeSitePublic();
  return REPOS;
}

// --- Demandes ---------------------------------------------------------------

export async function marquerDemande(
  _precedent: EtatFormulaire,
  donnees: FormData,
): Promise<EtatFormulaire> {
  const acces = await exigerAdministrateur();
  if (!acces.ok) return { statut: "erreur", message: acces.message };

  const id = String(donnees.get("_id") ?? "").trim();
  const traitee = donnees.get("_traitee") === "true";

  const { data, error } = await acces.supabase
    .from("demandes")
    .update({ traitee })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error(`[igrid.admin.echec] demande — ${error.message}`);
    return { statut: "erreur", message: traduireErreur(error) };
  }
  if (!data) {
    return { statut: "erreur", message: "Rien n'a changé : la demande est introuvable." };
  }

  // Les demandes ne paraissent sur aucune page publique : rien à revalider.
  return REPOS;
}
