/**
 * Formatage des montants en francs CFA.
 *
 * Le FCFA n'a pas de décimales et se lit par tranches de mille séparées par une
 * espace insécable : « 150 000 F ». Intl le fait correctement pour la locale fr-BJ,
 * mais rend « XOF 150 000 » — d'où le suffixe posé à la main, qui est la forme
 * employée localement.
 */
const formateur = new Intl.NumberFormat("fr-BJ", { maximumFractionDigits: 0 });

export function formaterFcfa(montant: number): string {
  return `${formateur.format(montant)} F`;
}

/**
 * Fourchette de prix d'une prestation.
 *
 * Retourne « sur devis » quand aucune borne n'est connue : afficher « 0 F » ou une
 * fourchette vide ferait fuir un prospect, et inventer un prix engagerait IGRID sur
 * un montant qu'elle n'a pas fixé.
 */
export function formaterFourchette(
  min: number | null,
  max: number | null,
  unite?: string | null,
): string {
  const suffixe = unite ? ` ${unite}` : "";

  if (min === null && max === null) return "Sur devis";
  if (min !== null && max !== null && min !== max) {
    return `${formateur.format(min)} – ${formaterFcfa(max)}${suffixe}`;
  }

  const valeur = min ?? max;
  return valeur === null ? "Sur devis" : `${formaterFcfa(valeur)}${suffixe}`;
}

/** « À partir de 40 000 F », employé sur les cartes où la place manque. */
export function formaterAPartirDe(min: number | null): string {
  return min === null ? "Sur devis" : `À partir de ${formaterFcfa(min)}`;
}
