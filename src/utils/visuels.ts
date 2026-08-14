import { dimensionsVisuels } from "@/data/dimensions-visuels";

/**
 * Dimensions réelles d'un visuel, quelle que soit son origine.
 *
 * `next/image` exige une largeur et une hauteur. Le code les donnait toutes deux à
 * 1200, si bien que le navigateur réservait un carré puis le remplaçait par le format
 * réel une fois l'image chargée. Sur les 70 visuels du dépôt, 49 % ne sont pas carrés :
 * la moitié des tuiles sautaient donc à l'affichage, et dans une mise en page en
 * colonnes un saut décale tout ce qui suit dans la même colonne.
 *
 * Deux sources, parce que les visuels ont deux origines et qu'aucune ne peut couvrir
 * l'autre :
 *
 * - ceux **livrés avec le dépôt** sont mesurés au build par `pnpm dimensions`, qui lit
 *   leur en-tête. Le serveur ne peut pas les mesurer à la volée sans lire le disque à
 *   chaque rendu ;
 * - ceux **envoyés depuis le tableau de bord** portent leurs dimensions dans leur nom
 *   de fichier, relevées dans le navigateur au moment de l'envoi. Les mesurer côté
 *   serveur imposerait de retélécharger chaque image à chaque revalidation.
 *
 * Ce qu'on ne sait pas mesurer garde le carré d'autrefois : c'est le cas des visuels
 * envoyés avant cette correction. Ils ne sont pas pires qu'avant, ils ne sont
 * simplement pas meilleurs — un `pnpm dimensions` ne les couvre pas, ils ne sont pas
 * sur le disque.
 */

/** Repli : le format le plus fréquent du fonds, et celui d'avant cette correction. */
const CARRE: Dimensions = { largeur: 1200, hauteur: 1200 };

export type Dimensions = { largeur: number; hauteur: number };

/**
 * `-1200x800-` dans un nom de fichier, tel que le pose `EnvoiVisuels`.
 *
 * Deux chiffres au minimum de chaque côté : sans ce plancher, un nom de produit comme
 * « lot-2x3-cartes » serait lu comme des dimensions de 2 par 3 pixels, et la tuile
 * s'effondrerait. Un nom qui contiendrait de vraies dimensions écrites par IGRID
 * serait, lui, correctement interprété — c'est un heureux hasard, pas une garantie.
 */
const DIMENSIONS_DANS_LE_NOM = /-(\d{2,5})x(\d{2,5})-/;

export function dimensionsDe(url: string): Dimensions {
  const dansLeNom = DIMENSIONS_DANS_LE_NOM.exec(url);
  if (dansLeNom) {
    return { largeur: Number(dansLeNom[1]), hauteur: Number(dansLeNom[2]) };
  }

  const mesure = dimensionsVisuels[url];
  if (mesure) return { largeur: mesure[0], hauteur: mesure[1] };

  return CARRE;
}
