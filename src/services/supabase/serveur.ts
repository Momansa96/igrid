import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

/**
 * Clients Supabase côté serveur.
 *
 * Deux variantes, et la distinction compte : les pages publiques ne doivent jamais
 * porter la session de l'administrateur, sinon les brouillons qu'il est en train
 * d'écrire apparaîtraient sur le site pour lui seul — et il croirait avoir publié.
 */

function configuration() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Échec bruyant au démarrage plutôt qu'une page vide en production : une variable
  // d'environnement oubliée sur Vercel se voit sinon uniquement au premier visiteur.
  if (!url || !cle) {
    throw new Error(
      "Configuration Supabase absente : renseigner NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }

  return { url, cle };
}

/** Lecture publique, sans session. À utiliser pour tout le site vitrine. */
export function clientPublic() {
  const { url, cle } = configuration();
  return createServerClient(url, cle, {
    cookies: { getAll: () => [], setAll: () => {} },
  });
}

/** Client porteur de la session administrateur. Réservé à /admin. */
export async function clientAvecSession() {
  const { url, cle } = configuration();
  const magasin = await cookies();

  return createServerClient(url, cle, {
    cookies: {
      getAll: () => magasin.getAll(),
      setAll: (aPoser) => {
        try {
          for (const { name, value, options } of aPoser) {
            magasin.set(name, value, options);
          }
        } catch {
          // Appelé depuis un Server Component : Next interdit d'écrire un cookie
          // ici. Le rafraîchissement du jeton est alors assuré par proxy.ts, qui
          // s'exécute avant le rendu — ignorer est correct, et non un oubli.
        }
      },
    },
  });
}
