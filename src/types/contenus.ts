import type { CleBesoin } from "@/config/besoins";

/**
 * Miroir TypeScript des migrations de supabase/migrations/.
 *
 * Toute modification du schéma se répercute ici dans le même commit : un type qui
 * ment est pire qu'une absence de type, parce qu'il fait taire le compilateur
 * exactement là où on aurait eu besoin de lui.
 */

export type CategorieRealisation =
  | "affichage"
  | "ui"
  | "logiciel"
  | "mobile"
  | "print"
  | "logo"
  | "video";

export const libellesCategorie: Record<CategorieRealisation, string> = {
  affichage: "Affichage",
  ui: "Interface",
  logiciel: "Logiciel",
  mobile: "Mobile",
  print: "Print",
  logo: "Logo",
  video: "Vidéo",
};

export type NiveauFormation = "debutant" | "avance" | "expert";

export const libellesNiveau: Record<NiveauFormation, string> = {
  debutant: "Débutant",
  avance: "Avancé",
  expert: "Expert",
};

export type Prestation = {
  id: string;
  slug: string;
  titre: string;
  resume: string;
  description: string | null;
  besoins: CleBesoin[];
  /** En FCFA. Null signifie « sur devis » et doit être affiché comme tel. */
  prix_min: number | null;
  prix_max: number | null;
  unite_prix: string | null;
  image_url: string | null;
  ordre: number;
  publie: boolean;
};

export type Realisation = {
  id: string;
  slug: string;
  titre: string;
  client: string | null;
  secteur: string | null;
  annee: number | null;
  categorie: CategorieRealisation;
  besoins: CleBesoin[];
  resume: string | null;
  contexte: string | null;
  visuels: string[];
  couverture: string | null;
  ordre: number;
  publie: boolean;
};

export type Formation = {
  id: string;
  slug: string;
  titre: string;
  niveau: NiveauFormation;
  besoins: CleBesoin[];
  duree_heures: number | null;
  duree_libelle: string | null;
  prix: number | null;
  resume: string;
  programme: string | null;
  prerequis: string | null;
  ordre: number;
  publie: boolean;
};

export type Temoignage = {
  id: string;
  auteur: string;
  entreprise: string | null;
  texte: string;
  ordre: number;
  publie: boolean;
};

export type Demande = {
  besoin: CleBesoin | null;
  prestation_id: string | null;
  reponses: Record<string, string>;
  budget_indique: string | null;
  echeance: string | null;
  nom: string;
  organisation: string | null;
  telephone: string;
  email: string | null;
  message: string | null;
  origine: string | null;
};

/**
 * Une demande telle que le tableau de bord la relit.
 *
 * Distincte de `Demande`, qui décrit ce qu'un visiteur dépose : les trois colonnes
 * ajoutées ici sont posées par Postgres, jamais par le formulaire public. Les
 * confondre en un seul type ferait croire que le configurateur peut écrire
 * `traitee`, alors que la policy d'écriture publique ne couvre que l'insertion.
 */
export type DemandeEnregistree = Demande & {
  id: string;
  traitee: boolean;
  cree_le: string;
};

/**
 * La couverture est dérivée plutôt que dupliquée : une réalisation dont la
 * couverture n'est pas renseignée montre son premier visuel. La contrainte SQL
 * garantit qu'il y en a toujours au moins un.
 */
export function couvertureDe(realisation: Realisation): string {
  return realisation.couverture ?? realisation.visuels[0];
}
