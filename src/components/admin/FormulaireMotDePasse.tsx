"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { clientNavigateur } from "@/services/supabase/navigateur";
import { Bouton } from "@/components/ui/Bouton";
import { CHEMIN_ACCUEIL_ADMIN, CHEMIN_CONNEXION } from "@/utils/admin-navigation";

/**
 * Choix d'un nouveau mot de passe depuis un lien de récupération.
 *
 * Entièrement côté navigateur, et ce n'est pas un choix de confort : selon la
 * configuration du projet, Supabase renvoie le jeton soit en paramètre `?code=`, soit
 * dans le **fragment** `#access_token=`. Or un fragment n'est jamais transmis au
 * serveur — une page rendue côté serveur ne peut structurellement pas le lire. C'est
 * exactement ce qui faisait échouer la récupération : le lien arrivait, le jeton était
 * là, et rien ne le consommait.
 *
 * Le client de navigateur de `@supabase/ssr` traite les deux formes tout seul au
 * chargement, puis pose la session en cookie — donc lisible ensuite par le serveur.
 * On se contente d'attendre qu'il ait fini.
 */

const LONGUEUR_MINIMALE = 10;

const classeSaisie =
  "w-full rounded-lg border border-trait-appuye bg-papier px-3 py-2 text-sm " +
  "transition-colors focus:border-encre focus:outline-none";

type Etape = "verification" | "pret" | "invalide";

export function FormulaireMotDePasse() {
  const router = useRouter();
  const [etape, setEtape] = useState<Etape>("verification");
  const [nouveau, setNouveau] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  useEffect(() => {
    const supabase = clientNavigateur();
    let vivant = true;

    // L'abonnement est posé avant l'interrogation : si le jeton de l'URL est traité
    // pendant qu'on attend la réponse, l'événement nous parvient quand même.
    const { data: abonnement } = supabase.auth.onAuthStateChange(
      (_evenement: AuthChangeEvent, session: Session | null) => {
        if (vivant && session) setEtape("pret");
      },
    );

    supabase.auth.getSession().then((resultat: { data: { session: Session | null } }) => {
      if (!vivant) return;
      // Un lien déjà utilisé, expiré, ou une arrivée directe sur la page : il n'y a
      // pas de session à obtenir, et il faut le dire plutôt que d'attendre sans fin.
      setEtape(resultat.data.session ? "pret" : "invalide");
    });

    return () => {
      vivant = false;
      abonnement.subscription.unsubscribe();
    };
  }, []);

  async function enregistrer(evenement: React.FormEvent) {
    evenement.preventDefault();
    setErreur(null);

    if (nouveau.length < LONGUEUR_MINIMALE) {
      setErreur(`Le mot de passe doit faire au moins ${LONGUEUR_MINIMALE} caractères.`);
      return;
    }
    // Ce compte n'a pas de second chemin de récupération une fois le lien consommé :
    // une faute de frappe non détectée ici coûterait un aller-retour par la console.
    if (nouveau !== confirmation) {
      setErreur("Les deux saisies ne correspondent pas.");
      return;
    }

    setEnCours(true);
    const { error } = await clientNavigateur().auth.updateUser({ password: nouveau });
    setEnCours(false);

    if (error) {
      setErreur(`Le changement a été refusé : ${error.message}`);
      return;
    }

    // `refresh()` avant de naviguer : la coquille du tableau de bord est rendue côté
    // serveur et lit la session en cookie. Sans ça, elle se rendrait avec l'état
    // d'avant et renverrait vers la connexion.
    router.refresh();
    router.replace(CHEMIN_ACCUEIL_ADMIN);
  }

  if (etape === "verification") {
    return <p className="text-sm text-encre-douce">Vérification du lien…</p>;
  }

  if (etape === "invalide") {
    return (
      <div>
        <p className="rounded-lg border border-encre bg-papier-creux px-4 py-3 text-sm">
          Ce lien n&apos;est plus valable. Les liens de récupération expirent, et ne
          servent qu&apos;une fois.
        </p>
        <Link
          href={CHEMIN_CONNEXION}
          className="mt-6 inline-block text-sm underline underline-offset-4"
        >
          Demander un nouveau lien
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={enregistrer} className="flex flex-col gap-5">
      {erreur && (
        <p
          role="alert"
          className="rounded-lg border border-encre bg-papier-creux px-4 py-3 text-sm"
        >
          {erreur}
        </p>
      )}

      <div>
        <label htmlFor="nouveau" className="mb-1.5 block text-sm font-medium">
          Nouveau mot de passe
        </label>
        <input
          id="nouveau"
          type="password"
          autoComplete="new-password"
          required
          value={nouveau}
          onChange={(evenement) => setNouveau(evenement.target.value)}
          className={classeSaisie}
        />
        <p className="mt-1.5 text-sm text-encre-douce">
          {LONGUEUR_MINIMALE} caractères au minimum.
        </p>
      </div>

      <div>
        <label htmlFor="confirmation" className="mb-1.5 block text-sm font-medium">
          Confirmation
        </label>
        <input
          id="confirmation"
          type="password"
          autoComplete="new-password"
          required
          value={confirmation}
          onChange={(evenement) => setConfirmation(evenement.target.value)}
          className={classeSaisie}
        />
      </div>

      <Bouton type="submit" disabled={enCours} className="w-full">
        {enCours ? "Enregistrement…" : "Choisir ce mot de passe"}
      </Bouton>
    </form>
  );
}
