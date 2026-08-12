/**
 * Les besoins sont la colonne vertébrale du site : le visiteur n'entre pas par
 * « quelle prestation voulez-vous ? » mais par « qu'est-ce qui vous manque ? ».
 *
 * Ils restent en code et non en base : ce sont sept portes d'entrée qui définissent
 * l'architecture de navigation et les URL. Les rendre modifiables depuis le
 * dashboard reviendrait à laisser casser le plan du site en un clic. Les
 * prestations, elles, sont en base et se rattachent à un besoin par sa clé.
 */
export type CleBesoin =
  | "identite"
  | "visibilite-rue"
  | "reseaux-sociaux"
  | "produit-emballage"
  | "application"
  | "support-imprime"
  | "monter-en-competence";

export type Besoin = {
  cle: CleBesoin;
  /** Formulé à la première personne : c'est le visiteur qui parle, pas l'agence. */
  intitule: string;
  /** Sous-titre qui lève l'ambiguïté sur ce que le besoin recouvre. */
  precision: string;
  /** Exemples concrets, en langage client. Sert aussi de mots-clés de recherche. */
  exemples: string[];
  /**
   * Travail montré au survol du besoin sur la page d'accueil.
   *
   * Choisi à la main, et non déduit des réalisations portant la clé : trois
   * besoins ont pour première réalisation la même papeterie ASIC, si bien qu'une
   * sélection automatique répétait une image dans trois portes sur sept. Et
   * « monter-en-competence » n'a aucune réalisation — l'école ne facture pas des
   * commandes —, donc sa porte serait restée seule sans illustration.
   *
   * Champ obligatoire : un huitième besoin ajouté sans visuel ne compile pas,
   * plutôt que de laisser un trou qu'on découvrirait en production.
   */
  illustration: string;
};

export const besoins: readonly Besoin[] = [
  {
    cle: "identite",
    intitule: "Je lance une marque",
    precision: "Vous partez de zéro et il vous faut une identité qui tienne debout.",
    exemples: ["Logo", "Charte graphique", "Carte de visite", "Papeterie", "Nom et positionnement"],
    // Six logos de six secteurs : la porte se comprend sans lire la légende.
    illustration: "/visuels/logo-combin-publish1.jpg",
  },
  {
    cle: "visibilite-rue",
    intitule: "Je dois être vu dans la rue",
    precision: "Vos clients passent devant votre local sans vous remarquer.",
    exemples: ["Enseigne", "Roll-up", "Bâche", "Panneau", "Habillage de véhicule"],
    // Une enseigne posée sur sa devanture, pas une maquette à plat : c'est le
    // seul visuel du fonds qui montre le travail là où le client le verra.
    illustration: "/visuels/all-nine-megastore-enseigne.jpg",
  },
  {
    cle: "reseaux-sociaux",
    intitule: "Mes réseaux sociaux sont vides",
    precision: "Vous publiez trop peu, ou toujours la même chose.",
    exemples: ["Flyer animé", "Vidéo courte", "Visuels mensuels", "Community management"],
    illustration: "/visuels/johora-pastries-journee-femmes.jpg",
  },
  {
    cle: "produit-emballage",
    intitule: "J'ai un produit à habiller",
    precision: "Le produit est bon, l'emballage ne le vend pas.",
    exemples: ["Étiquette", "Packaging", "Sticker", "Mockup produit"],
    illustration: "/visuels/coiffure-express-etiquettes.jpg",
  },
  {
    cle: "application",
    intitule: "J'ai besoin d'une application ou d'un site",
    precision: "Il vous faut un écran, pas une affiche.",
    exemples: ["Interface mobile", "Interface logicielle", "Maquette UI/UX", "Refonte de site"],
    illustration: "/visuels/design_interfaces_design.jpg",
  },
  {
    cle: "support-imprime",
    intitule: "J'ai un document à imprimer",
    precision: "Un support qui doit être lu, pas seulement regardé.",
    exemples: ["Flyer", "Magazine", "Catalogue", "Affiche", "Dépliant"],
    illustration: "/visuels/publish-261.jpg",
  },
  {
    cle: "monter-en-competence",
    intitule: "Je veux apprendre à le faire moi-même",
    precision: "Vous préférez internaliser plutôt que sous-traiter.",
    exemples: [
      "Cursus de huit mois",
      "Cours du soir certifiés",
      "Photoshop débutant",
      "Photoshop avancé",
    ],
    // L'un des deux visuels Spanic sans date, avec spanic-elite-de-demain. Les
    // autres annoncent une rentrée déjà passée — spanic-rentree affiche « 02 mars »
    // en gros — et dateraient le site à chaque visite. Celui-ci plutôt que l'autre
    // pour ne pas montrer deux fois la même personne : la section de l'école, plus
    // bas dans la page, emploie déjà spanic-formation-certifiee.
    illustration: "/visuels/spanic-art-et-finesse.jpg",
  },
] as const;

const parCle = new Map(besoins.map((b) => [b.cle, b]));

export function besoinParCle(cle: string): Besoin | undefined {
  return parCle.get(cle as CleBesoin);
}

export function estCleBesoin(valeur: string): valeur is CleBesoin {
  return parCle.has(valeur as CleBesoin);
}
