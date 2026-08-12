"use client";

import { useActionState } from "react";
import { seConnecter } from "@/app/admin/actions";
import { REPOS } from "@/utils/etat-formulaire";
import { Bouton } from "@/components/ui/Bouton";

const classeSaisie =
  "w-full rounded-lg border border-trait-appuye bg-papier px-3 py-2 text-sm " +
  "transition-colors focus:border-encre focus:outline-none";

export function FormulaireConnexion({ suite }: { suite: string }) {
  const [etat, action, enCours] = useActionState(seConnecter, REPOS);

  return (
    <form action={action} className="flex flex-col gap-5">
      {/* La destination vient de l'URL, mais elle est refiltrée côté serveur par
          `destinationSure` : un champ caché se modifie depuis le navigateur. */}
      <input type="hidden" name="suite" value={suite} />

      {etat.statut === "erreur" && (
        <p
          role="alert"
          className="rounded-lg border border-encre bg-papier-creux px-4 py-3 text-sm"
        >
          {etat.message}
        </p>
      )}

      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
          Adresse électronique
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          className={classeSaisie}
        />
      </div>

      <div>
        <label htmlFor="motDePasse" className="mb-1.5 block text-sm font-medium">
          Mot de passe
        </label>
        <input
          id="motDePasse"
          name="motDePasse"
          type="password"
          autoComplete="current-password"
          required
          className={classeSaisie}
        />
      </div>

      <Bouton type="submit" disabled={enCours} className="w-full">
        {enCours ? "Connexion…" : "Se connecter"}
      </Bouton>
    </form>
  );
}
