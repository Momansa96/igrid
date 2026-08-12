/**
 * Les clients nommés sur la page d'accueil.
 *
 * Ce fichier ne contient QUE ceux que la base ignore : les marques relevées sur le
 * mur de logos d'IGRID pour lesquelles aucune réalisation n'est publiée. Les autres
 * viennent de la table `realisations`, si bien qu'une réalisation publiée pour un
 * nouveau client le fait apparaître ici sans que personne y pense.
 *
 * Recopier la liste entière à la main aurait été le piège classique : elle passe le
 * premier examen puis se désynchronise en silence — onze clients ayant déjà des
 * travaux publiés manquaient au mur de logos le jour où cette section a été écrite.
 *
 * Les noms sont relevés visuellement sur le montage à 950 px. Huit logos y sont
 * illisibles à cette taille et ne figurent donc pas ici : un losange « FG », une clé
 * verte, un monogramme « de », « OAN-H », une silhouette de l'Afrique, « Norée »,
 * « Dedis », « Écœaulem ». Ils s'ajouteront quand IGRID les aura confirmés — inventer
 * le nom d'une entreprise réelle serait pire que l'omettre.
 */

export type Institution = {
  /** Affiché en tête de ligne quand le sigle est plus connu que le nom entier. */
  sigle?: string;
  nom: string;
};

/**
 * Les institutions sont séparées parce que le titre de la section les oppose aux
 * commerces : les noyer dans la masse effacerait précisément ce qu'elles prouvent.
 * Nommées en entier, elles pèsent plus qu'un blason de trente pixels.
 */
export const institutions: readonly Institution[] = [
  { sigle: "ASIN", nom: "Agence des Systèmes d'Information et du Numérique" },
  { sigle: "ANIP", nom: "Agence Nationale d'Identification des Personnes" },
  { nom: "Ministère du Numérique et de la Digitalisation" },
  { sigle: "CNSR", nom: "Centre National de Sécurité Routière" },
] as const;

/** Relevées sur le mur de logos, hors institutions et hors clients déjà en base. */
export const entreprisesHorsBase: readonly string[] = [
  "ADF Bénin",
  "HOMINTEC Engineering Services",
  "Bénin Équipements",
  "Soft Innovation Technologies",
  "AB & PI Consulting",
  "1XBET Bénin",
  "MojoCrack",
  "Cristal Tours",
  "iCare Phone Repair",
  "SeniorDev",
  "IHYMEP Afrique",
  "Scoutisme Béninois",
  "#OnDoitAgir",
  "#JeVeuxSavoir",
  "Neo Market Electronics",
  "New-Land",
  "Lesly Boutik",
  "Women Investment Fund Bénin",
  "Smart Land",
  "FG Immo",
  "Monmedenligne",
  "Pérufrika",
  "ISOTEC",
  "Nanan Style",
  "Les Bonnes Affaires",
  "Castro Négoce Inter",
  "NC Electronics",
  "Mimelo & Co",
  "Noroit",
  "Apple Land",
  "Ajù",
  "Danielle Mocktar",
  "Promo Leaders",
  "Fred Sympoz",
  "Le Nénuphar",
  "Fénou Foods",
  "Ashab Group",
  "Digital Afrique",
  "RayonVin.com",
  "Tic Tac",
  "La Bonne Fourchette",
  "SAK Plus",
  "CPID",
  "Quantum Technology",
  "Blue & Green Engineering",
] as const;

/**
 * Clé de rapprochement entre un nom saisi en base et un nom relevé sur le mur.
 *
 * Le champ `client` des réalisations est du texte libre : « ASIC-GROUP » y côtoie
 * « ASIC Group » sans que rien ne l'interdise. Comparer les chaînes telles quelles
 * afficherait donc le même client deux fois. On compare sur les lettres et les
 * chiffres seuls, accents dépliés.
 *
 * Ce rapprochement ne couvre que la graphie : casse, accents, ponctuation, espaces.
 * Il ne verra PAS « ISOTEC » et « Isotec SARL » comme un seul client — ce sont deux
 * dénominations, pas deux orthographes, et deviner qu'elles désignent la même
 * société reviendrait à fusionner des marques légitimes qui se ressemblent. Si le
 * cas se présente, la correction est de retirer l'entrée d'ici : la base fait foi.
 */
export function cleClient(nom: string): string {
  // Les marques diacritiques sont visées par leur point de code : écrites en clair
  // dans le fichier, elles deviennent invisibles à la relecture et un éditeur qui
  // renormalise la source les efface sans que le test le signale.
  return nom
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}