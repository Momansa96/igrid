/**
 * État partagé entre les actions du tableau de bord et les formulaires qui les
 * appellent.
 *
 * Dans un module à part, et non dans `app/admin/actions.ts` : un fichier marqué
 * `"use server"` ne peut exporter que des fonctions asynchrones — chacun de ses
 * exports devient un point d'entrée appelable par le réseau. Y laisser une constante
 * fait échouer le build, tardivement, à la collecte des pages.
 */

export type EtatFormulaire =
  | { statut: "repos" }
  | { statut: "erreur"; message: string };

/** État initial de `useActionState` : aucune tentative encore faite. */
export const REPOS: EtatFormulaire = { statut: "repos" };
