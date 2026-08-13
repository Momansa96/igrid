import { besoins } from "@/config/besoins";
import {
  libellesCategorie,
  libellesNiveau,
  type Formation,
  type Prestation,
  type Realisation,
  type Temoignage,
} from "@/types/contenus";

/**
 * Définition déclarative des contenus administrables.
 *
 * C'est la seule chose qu'on écrit par type de contenu : les listes, les
 * formulaires, la conversion du formulaire vers la base et l'envoi de visuels sont
 * engendrés à partir d'ici. Ajouter un cinquième type coûte un bloc `definir`, pas
 * un écran.
 *
 * **Ce qui protège cette approche d'être un piège.** Une liste blanche de colonnes
 * recopiées à la main passe le premier test puis perd en silence toute colonne
 * ajoutée ensuite — le champ existe en base, le formulaire l'ignore, et personne ne
 * s'en aperçoit avant qu'un contenu parte incomplet. Ici, `champs` doit couvrir
 * **toutes** les clés du type moins `id` : ajouter une colonne à `Prestation` sans
 * la déclarer ici casse la compilation. L'oubli se voit, il ne se subit pas.
 */

type Base = {
  libelle: string;
  /** Phrase courte sous le champ. Sert à expliquer une contrainte de la base. */
  aide?: string;
  obligatoire?: boolean;
};

export type Champ =
  | (Base & { type: "texte"; placeholder?: string })
  | (Base & { type: "texte-long"; lignes?: number })
  | (Base & { type: "slug"; derivePar: string })
  // `defaut` distingue une colonne nullable d'une colonne `not null default` : sans
  // lui, un champ laissé vide partirait en `null` et Postgres refuserait `ordre`.
  | (Base & {
      type: "nombre";
      min?: number;
      max?: number;
      suffixe?: string;
      defaut?: number;
    })
  // `defaut` vaut à la création seulement : il reprend la valeur par défaut de la
  // colonne pour qu'un contenu créé ici se comporte comme un contenu créé en SQL.
  | (Base & { type: "booleen"; defaut?: boolean })
  | (Base & { type: "choix"; options: Record<string, string> })
  | (Base & { type: "besoins" })
  | (Base & { type: "visuels" })
  | (Base & { type: "image" });

export type TypeChamp = Champ["type"];

/** `id` est engendré par Postgres ; il ne se saisit jamais. */
type ClesEditables<T> = Exclude<keyof T, "id"> & string;

type SchemaContenu<T> = {
  cle: string;
  table: string;
  /** Pluriel, pour la navigation et les titres de liste. */
  libelle: string;
  libelleSingulier: string;
  /** Accord des messages : « la réalisation a été supprimée ». */
  feminin: boolean;
  /** Colonne qui nomme une ligne dans les listes et les messages. */
  titre: ClesEditables<T>;
  /** Colonne secondaire affichée en gris dans la liste, quand elle éclaire le titre. */
  sousTitre?: ClesEditables<T>;
  tri: { colonne: ClesEditables<T>; ascendant: boolean };
  champs: { [K in ClesEditables<T>]: Champ };
};

/**
 * Version sans paramètre de type, pour manipuler les quatre schémas uniformément.
 *
 * La complétude est vérifiée à la déclaration par `definir` ; au-delà, le code
 * générique n'a plus besoin de savoir de quel type il s'agit.
 */
export type Schema = {
  cle: string;
  table: string;
  libelle: string;
  libelleSingulier: string;
  feminin: boolean;
  titre: string;
  sousTitre?: string;
  tri: { colonne: string; ascendant: boolean };
  champs: Record<string, Champ>;
};

function definir<T>(schema: SchemaContenu<T>): Schema {
  return schema as Schema;
}

/** Les sept portes d'entrée, présentées comme cases à cocher. */
const optionsBesoins = Object.fromEntries(
  besoins.map((besoin) => [besoin.cle, besoin.intitule]),
);

/**
 * `ordre` ne se lit pas dans le même sens partout, et c'est une chausse-trappe
 * héritée des tris du site : les réalisations descendent, tout le reste monte. Le
 * dire dans le formulaire évite à IGRID de découvrir l'inversion en publiant.
 */
const AIDE_ORDRE_CROISSANT =
  "Plus le nombre est petit, plus l'entrée remonte. La valeur proposée à la création la place en tête ; modifiez-la pour la ranger ailleurs.";
const AIDE_ORDRE_DECROISSANT =
  "Plus le nombre est grand, plus l'entrée remonte. La valeur proposée à la création la place en tête ; modifiez-la pour la ranger ailleurs.";

const AIDE_PUBLIE =
  "Décoché, le contenu reste visible ici mais disparaît entièrement du site public.";

export const schemaPrestations = definir<Prestation>({
  cle: "prestations",
  table: "prestations",
  libelle: "Prestations",
  libelleSingulier: "prestation",
  feminin: true,
  titre: "titre",
  sousTitre: "resume",
  tri: { colonne: "ordre", ascendant: true },
  champs: {
    titre: { type: "texte", libelle: "Titre", obligatoire: true },
    slug: {
      type: "slug",
      libelle: "Adresse",
      derivePar: "titre",
      obligatoire: true,
      aide: "Apparaît dans l'URL. La modifier casse les liens déjà partagés.",
    },
    resume: {
      type: "texte-long",
      libelle: "Résumé",
      obligatoire: true,
      lignes: 2,
      aide: "Une à deux phrases. C'est ce qui s'affiche sur les cartes du site.",
    },
    description: { type: "texte-long", libelle: "Description", lignes: 6 },
    besoins: {
      type: "besoins",
      libelle: "Besoins couverts",
      aide: "Détermine sur quelles portes d'entrée la prestation apparaît.",
    },
    prix_min: {
      type: "nombre",
      libelle: "Prix minimum",
      min: 0,
      suffixe: "FCFA",
      aide: "Laisser vide affiche « sur devis ». Ne jamais mettre 0 pour dire « inconnu ».",
    },
    prix_max: { type: "nombre", libelle: "Prix maximum", min: 0, suffixe: "FCFA" },
    unite_prix: {
      type: "texte",
      libelle: "Unité de prix",
      placeholder: "par mois, le pack, selon le logo",
    },
    image_url: { type: "image", libelle: "Visuel" },
    ordre: { type: "nombre", libelle: "Ordre", defaut: 0, aide: AIDE_ORDRE_CROISSANT },
    publie: { type: "booleen", libelle: "Publié", defaut: true, aide: AIDE_PUBLIE },
  },
});

export const schemaRealisations = definir<Realisation>({
  cle: "realisations",
  table: "realisations",
  libelle: "Réalisations",
  libelleSingulier: "réalisation",
  feminin: true,
  titre: "titre",
  sousTitre: "client",
  tri: { colonne: "ordre", ascendant: false },
  champs: {
    titre: { type: "texte", libelle: "Titre", obligatoire: true },
    slug: {
      type: "slug",
      libelle: "Adresse",
      derivePar: "titre",
      obligatoire: true,
      aide: "Apparaît dans l'URL. La modifier casse les liens déjà partagés.",
    },
    client: {
      type: "texte",
      libelle: "Client",
      aide: "Alimente le mur de clients de l'accueil. Garder toujours la même orthographe.",
    },
    secteur: { type: "texte", libelle: "Secteur", placeholder: "Cosmétique, Restauration" },
    annee: { type: "nombre", libelle: "Année", min: 2000, max: 2100 },
    categorie: {
      type: "choix",
      libelle: "Catégorie",
      obligatoire: true,
      options: libellesCategorie,
      aide: "Sert au filtre de la page Réalisations.",
    },
    besoins: {
      type: "besoins",
      libelle: "Besoins couverts",
      aide: "Détermine sur quelles portes d'entrée la réalisation apparaît.",
    },
    resume: { type: "texte-long", libelle: "Résumé", lignes: 2 },
    contexte: {
      type: "texte-long",
      libelle: "Le parti pris",
      lignes: 6,
      aide: "Ce qu'il fallait résoudre et comment. Facultatif, pour ne bloquer aucune publication.",
    },
    visuels: {
      type: "visuels",
      libelle: "Visuels",
      obligatoire: true,
      aide: "Au moins un, exigé par la base. Le premier sert de couverture par défaut.",
    },
    couverture: {
      type: "image",
      libelle: "Couverture",
      aide: "Facultative : sans elle, le premier visuel est repris.",
    },
    ordre: { type: "nombre", libelle: "Ordre", defaut: 0, aide: AIDE_ORDRE_DECROISSANT },
    publie: { type: "booleen", libelle: "Publié", defaut: true, aide: AIDE_PUBLIE },
  },
});

export const schemaFormations = definir<Formation>({
  cle: "formations",
  table: "formations",
  libelle: "Formations",
  libelleSingulier: "formation",
  feminin: true,
  titre: "titre",
  sousTitre: "duree_libelle",
  tri: { colonne: "ordre", ascendant: true },
  champs: {
    titre: { type: "texte", libelle: "Titre", obligatoire: true },
    slug: {
      type: "slug",
      libelle: "Adresse",
      derivePar: "titre",
      obligatoire: true,
      aide: "Apparaît dans l'URL. La modifier casse les liens déjà partagés.",
    },
    niveau: {
      type: "choix",
      libelle: "Niveau",
      obligatoire: true,
      options: libellesNiveau,
    },
    besoins: {
      type: "besoins",
      libelle: "Besoins couverts",
      aide: "Une formation relève au minimum de « Je veux apprendre à le faire moi-même ».",
    },
    duree_heures: { type: "nombre", libelle: "Durée en heures", min: 1, suffixe: "h" },
    duree_libelle: {
      type: "texte",
      libelle: "Durée affichée",
      placeholder: "8 mois, 20 h, 3 mois en cours du soir",
      aide: "Ce que lit le visiteur. Indépendant du nombre d'heures ci-dessus.",
    },
    prix: {
      type: "nombre",
      libelle: "Prix",
      min: 0,
      suffixe: "FCFA",
      aide: "Laisser vide affiche « sur devis ». L'accueil ne chiffre que les modules courts.",
    },
    resume: { type: "texte-long", libelle: "Résumé", obligatoire: true, lignes: 2 },
    programme: {
      type: "texte-long",
      libelle: "Programme",
      lignes: 8,
      aide: "Une ligne par module. C'est lui qui distingue un cursus long d'une session courte.",
    },
    prerequis: { type: "texte-long", libelle: "Prérequis", lignes: 3 },
    ordre: { type: "nombre", libelle: "Ordre", defaut: 0, aide: AIDE_ORDRE_CROISSANT },
    publie: { type: "booleen", libelle: "Publié", defaut: true, aide: AIDE_PUBLIE },
  },
});

export const schemaTemoignages = definir<Temoignage>({
  cle: "temoignages",
  table: "temoignages",
  libelle: "Témoignages",
  libelleSingulier: "témoignage",
  feminin: false,
  titre: "auteur",
  sousTitre: "entreprise",
  tri: { colonne: "ordre", ascendant: true },
  champs: {
    auteur: { type: "texte", libelle: "Auteur", obligatoire: true },
    entreprise: { type: "texte", libelle: "Entreprise" },
    texte: {
      type: "texte-long",
      libelle: "Témoignage",
      obligatoire: true,
      lignes: 4,
      aide: "Recopier l'avis tel quel. Un témoignage réécrit ne résiste pas à une vérification.",
    },
    ordre: { type: "nombre", libelle: "Ordre", defaut: 0, aide: AIDE_ORDRE_CROISSANT },
    publie: { type: "booleen", libelle: "Publié", defaut: true, aide: AIDE_PUBLIE },
  },
});

/** Ordre d'apparition dans la navigation du tableau de bord. */
export const schemas: readonly Schema[] = [
  schemaRealisations,
  schemaPrestations,
  schemaFormations,
  schemaTemoignages,
];

const parCle = new Map(schemas.map((schema) => [schema.cle, schema]));

export function schemaParCle(cle: string): Schema | undefined {
  return parCle.get(cle);
}

export { optionsBesoins };
