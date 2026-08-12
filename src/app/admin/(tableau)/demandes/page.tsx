import type { Metadata } from "next";
import { besoinParCle } from "@/config/besoins";
import { listerDemandes } from "@/services/admin";
import { BasculeDemande } from "@/components/admin/ActionsContenu";

export const metadata: Metadata = { title: "Demandes de devis" };

/**
 * Les demandes déposées par le configurateur.
 *
 * En lecture et en marquage seulement : la policy publique n'autorise que
 * l'insertion, et rien dans le tableau de bord ne doit pouvoir réécrire ce qu'un
 * prospect a saisi. Un carnet de prospects modifiable est un carnet dont on ne sait
 * plus ce qu'il contenait.
 */
export default async function PageDemandes() {
  const demandes = await listerDemandes();

  if (demandes.length === 0) {
    return (
      <>
        <h1 className="text-titre font-semibold text-balance">Demandes de devis</h1>
        <p className="mt-6 max-w-lg text-encre-douce">
          Aucune demande pour le moment. Elles arrivent ici dès qu&apos;un visiteur
          termine le configurateur en quatre questions.
        </p>
      </>
    );
  }

  return (
    <>
      <h1 className="text-titre font-semibold text-balance">Demandes de devis</h1>

      <ul className="mt-10 flex flex-col gap-4">
        {demandes.map((demande) => {
          const besoin = demande.besoin ? besoinParCle(demande.besoin) : undefined;
          const reponses = Object.entries(demande.reponses ?? {});

          return (
            <li
              key={demande.id}
              className={`rounded-xl border p-5 ${
                demande.traitee
                  ? "border-trait bg-papier-creux"
                  : "border-trait-appuye bg-papier"
              }`}
            >
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <p className="text-sous-titre font-medium">{demande.nom}</p>
                {demande.organisation && (
                  <p className="text-sm text-encre-douce">{demande.organisation}</p>
                )}
                <span className="etiquette ml-auto text-encre-tenue">
                  {/* Format explicite : `toLocaleDateString` sans locale rendrait une
                      date américaine sur un serveur américain, et 03/04 se lit alors
                      à l'envers. Les fonctions Vercel de ce projet tournent à
                      Washington. */}
                  {new Date(demande.cree_le).toLocaleDateString("fr-FR", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                    timeZone: "Africa/Porto-Novo",
                  })}
                </span>
              </div>

              <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                <a href={`tel:${demande.telephone}`} className="underline underline-offset-4">
                  {demande.telephone}
                </a>
                {demande.email && (
                  <a href={`mailto:${demande.email}`} className="underline underline-offset-4">
                    {demande.email}
                  </a>
                )}
              </p>

              {besoin && (
                <p className="mt-3 text-sm text-encre-douce">
                  Besoin : <span className="text-encre">{besoin.intitule}</span>
                </p>
              )}
              {demande.echeance && (
                <p className="mt-1 text-sm text-encre-douce">
                  Échéance : <span className="text-encre">{demande.echeance}</span>
                </p>
              )}

              {reponses.length > 0 && (
                <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                  {reponses.map(([question, reponse]) => (
                    <div key={question} className="flex gap-2">
                      <dt className="text-encre-douce">{question} :</dt>
                      <dd>{String(reponse)}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {demande.message && (
                <p className="mt-3 border-l-2 border-trait-appuye pl-4 text-sm">
                  {demande.message}
                </p>
              )}

              <div className="mt-4 flex items-center gap-3 border-t border-trait pt-3">
                <BasculeDemande id={demande.id} traitee={demande.traitee} />
                {demande.origine && (
                  <span className="etiquette ml-auto text-encre-tenue">
                    {demande.origine}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
