/**
 * Chemins du tableau de bord, partagés par le proxy et par l'action de connexion.
 *
 * Dans un module à part plutôt que dans `proxy.ts` : Next traite ce fichier de façon
 * particulière, et y puiser une fonction depuis une action serveur entraînerait tout
 * le proxy dans son paquet.
 */

export const CHEMIN_CONNEXION = "/admin/connexion";
export const CHEMIN_ACCUEIL_ADMIN = "/admin";
export const CHEMIN_MOT_DE_PASSE = "/admin/mot-de-passe";

/**
 * Les deux pages de /admin atteignables sans session.
 *
 * `mot-de-passe` en fait partie **par nécessité** : le porteur d'un lien de
 * récupération n'a pas encore de session au moment où son navigateur ouvre la page —
 * c'est la page elle-même qui échange le jeton contre une session. La garder derrière
 * la garde reviendrait à exiger d'être connecté pour pouvoir se reconnecter.
 *
 * L'ouvrir ne l'expose pas : sans jeton valide, elle n'affiche aucun formulaire, et
 * le changement de mot de passe est de toute façon refusé par Supabase.
 */
export const CHEMINS_PUBLICS: readonly string[] = [CHEMIN_CONNEXION, CHEMIN_MOT_DE_PASSE];

/**
 * Filtre la destination de redirection après connexion.
 *
 * Un `?suite=` recopié tel quel dans une redirection est une redirection ouverte : il
 * suffit d'envoyer un lien `/admin/connexion?suite=https://ailleurs` pour qu'une
 * personne authentifiée atterrisse hors du site en croyant être chez elle. Seuls les
 * chemins internes au tableau de bord sont acceptés.
 *
 * `//ailleurs` et `/\ailleurs` sont des chemins pour un `startsWith` naïf mais des
 * URL absolues pour un navigateur : d'où le rejet explicite du second caractère.
 */
export function destinationSure(suite: string | null | undefined): string {
  if (!suite) return CHEMIN_ACCUEIL_ADMIN;
  if (suite.startsWith("//") || suite.startsWith("/\\")) return CHEMIN_ACCUEIL_ADMIN;
  if (!suite.startsWith(CHEMIN_ACCUEIL_ADMIN)) return CHEMIN_ACCUEIL_ADMIN;
  return suite;
}
