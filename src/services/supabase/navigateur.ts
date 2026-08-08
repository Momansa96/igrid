"use client";

import { createBrowserClient } from "@supabase/ssr";

/**
 * Client Supabase du navigateur, utilisé par le dashboard (connexion, envoi de
 * visuels) et par le dépôt d'une demande de devis.
 *
 * Mémorisé : chaque appel à createBrowserClient ouvre son propre canal de
 * rafraîchissement de session. En créer un par rendu de composant provoque des
 * déconnexions aléatoires dès que deux instances renouvellent le jeton en même
 * temps.
 */
let instance: ReturnType<typeof createBrowserClient> | null = null;

export function clientNavigateur() {
  if (instance) return instance;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !cle) {
    throw new Error(
      "Configuration Supabase absente : renseigner NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }

  instance = createBrowserClient(url, cle);
  return instance;
}
