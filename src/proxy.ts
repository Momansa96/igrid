import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import {
  CHEMIN_ACCUEIL_ADMIN,
  CHEMIN_CONNEXION,
  CHEMINS_PUBLICS,
} from "@/utils/admin-navigation";

/**
 * Garde et rafraîchissement de session pour le tableau de bord.
 *
 * Ce fichier était annoncé par un commentaire de `services/supabase/serveur.ts`
 * bien avant d'exister : `clientAvecSession()` y ignore silencieusement les écritures
 * de cookies, au motif que « le rafraîchissement du jeton est assuré par proxy.ts ».
 * Sans lui, un jeton d'accès expiré n'était jamais renouvelé et l'administrateur se
 * retrouvait déconnecté au bout d'une heure, en plein travail, sans explication.
 *
 * En Next.js 16, ce qui s'appelait `middleware.ts` s'appelle `proxy.ts` et vit à la
 * racine de `src/`. Un seul fichier par projet.
 */

/**
 * Recopie les cookies rafraîchis sur une réponse de redirection.
 *
 * Sans ça, une redirection perd le jeton que `getUser()` vient de renouveler : le
 * navigateur repart avec l'ancien, la requête suivante le fait à nouveau expirer, et
 * l'administrateur tourne en boucle entre le tableau de bord et la connexion.
 */
function reporterCookies(source: NextResponse, cible: NextResponse): NextResponse {
  for (const cookie of source.cookies.getAll()) {
    cible.cookies.set(cookie);
  }
  return cible;
}

export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Sans configuration Supabase, on laisse passer : /admin affiche alors lui-même ce
  // qu'il manque. Rediriger vers une page de connexion tout aussi inutilisable
  // donnerait à croire à un mot de passe refusé plutôt qu'à un environnement absent.
  if (!url || !cle) return NextResponse.next();

  let reponse = NextResponse.next({ request });

  const supabase = createServerClient(url, cle, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (aPoser) => {
        // Les cookies sont posés deux fois, et les deux comptent : sur la requête
        // pour que le rendu qui suit voie déjà la session renouvelée, sur la réponse
        // pour que le navigateur la conserve.
        for (const { name, value } of aPoser) request.cookies.set(name, value);
        reponse = NextResponse.next({ request });
        for (const { name, value, options } of aPoser) {
          reponse.cookies.set(name, value, options);
        }
      },
    },
  });

  // Rien entre la création du client et cet appel. `getUser()` valide le jeton
  // auprès du serveur d'authentification ; `getSession()` se contenterait de lire le
  // cookie, qu'un navigateur peut écrire — ce serait ouvrir le tableau de bord à qui
  // sait fabriquer un cookie.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const chemin = request.nextUrl.pathname;
  const surConnexion = chemin === CHEMIN_CONNEXION;
  const surPagePublique = CHEMINS_PUBLICS.includes(chemin);

  if (!user && !surPagePublique) {
    const cible = request.nextUrl.clone();
    cible.pathname = CHEMIN_CONNEXION;
    cible.search = "";
    // Mémorise la page demandée pour y revenir après la connexion. Le chemin
    // seulement, jamais l'URL complète, et l'action de connexion le repasse par
    // `destinationSure` avant de s'en servir : un paramètre de redirection accepté
    // tel quel est une redirection ouverte.
    cible.searchParams.set("suite", chemin);
    return reporterCookies(reponse, NextResponse.redirect(cible));
  }

  if (user && surConnexion) {
    const cible = request.nextUrl.clone();
    cible.pathname = CHEMIN_ACCUEIL_ADMIN;
    cible.search = "";
    return reporterCookies(reponse, NextResponse.redirect(cible));
  }

  return reponse;
}

/**
 * Le site vitrine ne porte jamais de session — `clientPublic()` lit avec un jeu de
 * cookies vide. Ne faire tourner ce proxy que sur /admin épargne un aller-retour
 * vers le serveur d'authentification à chaque visite de la vitrine.
 *
 * `:path*` accepte zéro segment : /admin lui-même est couvert.
 */
export const config = {
  matcher: ["/admin/:path*"],
};

