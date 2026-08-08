"use server";

import { estCleBesoin } from "@/config/besoins";
import { clientPublic } from "@/services/supabase/serveur";

export type ResultatDemande =
  | { ok: true }
  | { ok: false; message: string };

type Entree = {
  besoin: string | null;
  reponses: Record<string, string>;
  echeance: string | null;
  nom: string;
  organisation: string;
  telephone: string;
  email: string;
  message: string;
  origine: string | null;
};

/**
 * Enregistre une demande de devis.
 *
 * Contrat : cette fonction ne rend `ok: true` qu'après confirmation d'écriture par
 * Postgres. L'interface n'affiche « envoyé » qu'à partir de là — afficher un succès
 * sur une requête échouée est un mensonge que le prospect ne découvre jamais, et
 * qu'IGRID découvre en ne recevant rien.
 */
export async function enregistrerDemande(entree: Entree): Promise<ResultatDemande> {
  // Revalidation côté serveur : le client peut être contourné, et une demande sans
  // moyen de rappel est une demande perdue.
  const nom = entree.nom.trim();
  const telephone = entree.telephone.trim();

  if (nom.length < 2) {
    return { ok: false, message: "Merci d'indiquer votre nom." };
  }
  // Volontairement permissif : les numéros béninois s'écrivent avec ou sans +229,
  // avec ou sans espaces. Rejeter un format légitime coûte plus cher qu'accepter
  // une saisie approximative qu'un humain relira de toute façon.
  if (telephone.replace(/\D/g, "").length < 8) {
    return { ok: false, message: "Merci d'indiquer un numéro de téléphone joignable." };
  }

  const besoin = entree.besoin && estCleBesoin(entree.besoin) ? entree.besoin : null;

  const { error } = await clientPublic()
    .from("demandes")
    .insert({
      besoin,
      reponses: entree.reponses,
      echeance: entree.echeance,
      nom,
      organisation: entree.organisation.trim() || null,
      telephone,
      email: entree.email.trim() || null,
      message: entree.message.trim() || null,
      origine: entree.origine,
    });

  if (error) {
    // Motif stable et greppable : une alerte peut s'y accrocher. Une demande de
    // devis perdue en silence est le pire incident possible sur ce site.
    console.error(`[igrid.devis.echec] insertion refusée — ${error.message}`);
    return {
      ok: false,
      message:
        "L'envoi n'a pas abouti. Réessayez, ou contactez-nous directement par WhatsApp.",
    };
  }

  return { ok: true };
}
