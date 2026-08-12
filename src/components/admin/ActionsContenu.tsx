"use client";

import { useActionState, useState } from "react";
import { basculerPublication, marquerDemande, supprimerContenu } from "@/app/admin/actions";
import { REPOS } from "@/utils/etat-formulaire";
import type { Schema } from "@/config/schemas-admin";

/**
 * Les gestes qui s'exercent sur une ligne, depuis la liste ou depuis sa fiche.
 *
 * Chacun est un formulaire autonome : imbriquer un bouton de suppression dans le
 * formulaire d'édition produirait un balisage invalide, et le navigateur
 * déciderait seul lequel des deux envoyer.
 */

const classeLien =
  "rounded-full px-3 py-1.5 text-sm transition-colors hover:bg-papier-creux";

function Erreur({ message }: { message: string }) {
  return (
    <p role="alert" className="mt-1 text-sm text-encre">
      {message}
    </p>
  );
}

/** Publie ou dépublie sans ouvrir la fiche. */
export function BasculePublication({
  schema,
  id,
  publie,
}: {
  schema: Schema;
  id: string;
  publie: boolean;
}) {
  const [etat, action, enCours] = useActionState(basculerPublication, REPOS);

  return (
    <form action={action}>
      <input type="hidden" name="_schema" value={schema.cle} />
      <input type="hidden" name="_id" value={id} />
      {/* La valeur visée, pas la valeur actuelle : deux clics rapides ne peuvent
          alors pas se lire l'un l'autre et laisser la ligne dans l'état inverse. */}
      <input type="hidden" name="_publie" value={publie ? "false" : "true"} />
      <button
        type="submit"
        disabled={enCours}
        className={`${classeLien} ${publie ? "text-encre-douce" : "font-medium text-encre"}`}
      >
        {publie ? "Dépublier" : "Publier"}
      </button>
      {etat.statut === "erreur" && <Erreur message={etat.message} />}
    </form>
  );
}

/**
 * Suppression en deux temps.
 *
 * Pas de `confirm()` natif : il bloque le fil d'exécution de la page et son
 * apparence échappe au site. Le second clic est une confirmation aussi ferme, et
 * elle reste annulable.
 */
export function BoutonSuppression({ schema, id }: { schema: Schema; id: string }) {
  const [etat, action, enCours] = useActionState(supprimerContenu, REPOS);
  const [confirme, setConfirme] = useState(false);

  return (
    <form action={action}>
      <input type="hidden" name="_schema" value={schema.cle} />
      <input type="hidden" name="_id" value={id} />

      {confirme ? (
        <span className="flex items-center gap-1">
          <button
            type="submit"
            disabled={enCours}
            className={`${classeLien} font-medium underline underline-offset-4`}
          >
            {enCours ? "Suppression…" : "Confirmer la suppression"}
          </button>
          <button
            type="button"
            onClick={() => setConfirme(false)}
            className={`${classeLien} text-encre-douce`}
          >
            Annuler
          </button>
        </span>
      ) : (
        <button
          type="button"
          onClick={() => setConfirme(true)}
          className={`${classeLien} text-encre-douce`}
        >
          Supprimer
        </button>
      )}

      {etat.statut === "erreur" && <Erreur message={etat.message} />}
    </form>
  );
}

/** Marque une demande de devis comme traitée, ou la rouvre. */
export function BasculeDemande({ id, traitee }: { id: string; traitee: boolean }) {
  const [etat, action, enCours] = useActionState(marquerDemande, REPOS);

  return (
    <form action={action}>
      <input type="hidden" name="_id" value={id} />
      <input type="hidden" name="_traitee" value={traitee ? "false" : "true"} />
      <button
        type="submit"
        disabled={enCours}
        className={`${classeLien} ${traitee ? "text-encre-douce" : "font-medium text-encre"}`}
      >
        {traitee ? "Rouvrir" : "Marquer traitée"}
      </button>
      {etat.statut === "erreur" && <Erreur message={etat.message} />}
    </form>
  );
}
