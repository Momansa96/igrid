"use client";

import { useState } from "react";
import { clientNavigateur } from "@/services/supabase/navigateur";
import { CHEMIN_MOT_DE_PASSE } from "@/utils/admin-navigation";

/**
 * Demande d'un lien de récupération.
 *
 * Appelée depuis le navigateur, et pas depuis une action serveur, pour une raison
 * précise : `redirectTo` doit désigner l'hôte réellement visité. Construit côté
 * serveur, il faudrait le déduire d'un en-tête `Host` — que l'on ne devrait pas
 * croire sur parole — ou l'écrire en dur, et le lien renverrait alors les uns sur la
 * production et les autres sur une machine éteinte.
 *
 * En PKCE, cet appel dépose aussi le vérificateur dans les cookies du navigateur.
 * C'est lui qui permettra l'échange du code au retour ; émis depuis un autre
 * contexte, il ne correspondrait à rien.
 */
export function DemandeReinitialisation() {
  const [ouvert, setOuvert] = useState(false);
  const [email, setEmail] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [envoye, setEnvoye] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function demander(evenement: React.FormEvent) {
    evenement.preventDefault();
    setErreur(null);
    setEnCours(true);

    const { error } = await clientNavigateur().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}${CHEMIN_MOT_DE_PASSE}`,
    });

    setEnCours(false);
    if (error) {
      setErreur(error.message);
      return;
    }
    setEnvoye(true);
  }

  if (envoye) {
    return (
      <p className="mt-8 border-t border-trait pt-6 text-sm text-encre-douce">
        Si un compte existe pour cette adresse, un lien vient d&apos;y être envoyé. Il
        ne sert qu&apos;une fois et expire rapidement. Pensez aux indésirables.
      </p>
    );
  }

  if (!ouvert) {
    return (
      <button
        type="button"
        onClick={() => setOuvert(true)}
        className="mt-8 border-t border-trait pt-6 text-sm text-encre-douce transition-colors hover:text-encre"
      >
        Mot de passe oublié
      </button>
    );
  }

  return (
    <form onSubmit={demander} className="mt-8 border-t border-trait pt-6">
      <label htmlFor="emailRecuperation" className="mb-1.5 block text-sm font-medium">
        Recevoir un lien de récupération
      </label>
      <div className="flex gap-2">
        <input
          id="emailRecuperation"
          type="email"
          required
          value={email}
          onChange={(evenement) => setEmail(evenement.target.value)}
          className="w-full rounded-lg border border-trait-appuye bg-papier px-3 py-2 text-sm transition-colors focus:border-encre focus:outline-none"
        />
        <button
          type="submit"
          disabled={enCours}
          className="shrink-0 rounded-full border border-trait-appuye px-4 py-2 text-sm font-medium transition-colors hover:border-encre disabled:opacity-40"
        >
          {enCours ? "Envoi…" : "Envoyer"}
        </button>
      </div>

      {/* L'erreur remontée telle quelle : sur le palier gratuit, c'est le plus
          souvent la limite d'envoi du service de courrier partagé, et le message
          l'explique mieux qu'une phrase générique ne le ferait. */}
      {erreur && (
        <p role="alert" className="mt-2 text-sm">
          {erreur}
        </p>
      )}
    </form>
  );
}
