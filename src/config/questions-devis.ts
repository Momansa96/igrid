import type { CleBesoin } from "@/config/besoins";

/**
 * Configurateur de devis : une question contextuelle par besoin.
 *
 * Parti pris : quatre étapes, jamais plus. Un brief complet se remplit mal et se lit
 * mal ; l'objectif n'est pas de tout savoir, mais d'en savoir assez pour qu'IGRID
 * sache à quoi s'attendre avant le premier échange.
 *
 * Les fourchettes portées par les options viennent des tarifs publiés par IGRID
 * (page Offres, relevée le 2026-08-08). Une option sans fourchette affiche « sur
 * devis » : mieux vaut ne rien annoncer qu'annoncer un montant qu'IGRID devra
 * ensuite démentir.
 */

export type OptionQuestion = {
  valeur: string;
  intitule: string;
  /** Bornes en FCFA. `null` = non chiffrable sans échange. */
  fourchette: [number, number] | null;
};

export type QuestionBesoin = {
  intitule: string;
  options: OptionQuestion[];
};

export const questionsParBesoin: Record<CleBesoin, QuestionBesoin> = {
  identite: {
    intitule: "Où en êtes-vous de votre identité ?",
    options: [
      { valeur: "de-zero", intitule: "Je pars de zéro, tout est à créer", fourchette: null },
      { valeur: "refonte", intitule: "J'ai un logo, il a mal vieilli", fourchette: null },
      {
        valeur: "declinaison",
        intitule: "Mon logo me convient, il me faut les supports",
        fourchette: null,
      },
    ],
  },

  "visibilite-rue": {
    intitule: "Combien de supports faut-il produire ?",
    options: [
      { valeur: "un", intitule: "Un seul roll-up ou une enseigne", fourchette: [20000, 20000] },
      { valeur: "quelques", intitule: "Deux à cinq supports", fourchette: [40000, 100000] },
      {
        valeur: "signaletique",
        intitule: "Toute la signalétique d'un local ou d'un véhicule",
        fourchette: null,
      },
    ],
  },

  "reseaux-sociaux": {
    intitule: "À quel rythme publiez-vous ?",
    options: [
      { valeur: "lot-5", intitule: "Un lot ponctuel de 5 visuels", fourchette: [40000, 40000] },
      { valeur: "lot-20", intitule: "Un lot de 20 visuels", fourchette: [120000, 120000] },
      {
        valeur: "continu",
        intitule: "En continu, tous les mois",
        fourchette: [150000, 150000],
      },
    ],
  },

  "produit-emballage": {
    intitule: "Combien de références à habiller ?",
    options: [
      { valeur: "une", intitule: "Une seule référence", fourchette: [5000, 5000] },
      { valeur: "gamme", intitule: "Une gamme de 2 à 6 références", fourchette: [10000, 30000] },
      {
        valeur: "gamme-large",
        intitule: "Plus de 6 références",
        fourchette: null,
      },
    ],
  },

  application: {
    intitule: "Qu'attendez-vous exactement ?",
    options: [
      { valeur: "maquettes", intitule: "Des maquettes d'écrans à faire développer", fourchette: null },
      { valeur: "refonte", intitule: "Refaire l'apparence d'un produit existant", fourchette: null },
      { valeur: "complet", intitule: "La conception et la réalisation", fourchette: null },
    ],
  },

  "support-imprime": {
    intitule: "Quel type de document ?",
    options: [
      { valeur: "flyer", intitule: "Un flyer ou un dépliant", fourchette: null },
      { valeur: "catalogue", intitule: "Un catalogue ou un magazine", fourchette: null },
      { valeur: "serie", intitule: "Une série de supports pour une campagne", fourchette: null },
    ],
  },

  "monter-en-competence": {
    intitule: "Qui suit la formation ?",
    options: [
      { valeur: "moi", intitule: "Moi seul", fourchette: [70000, 100000] },
      { valeur: "equipe", intitule: "Mon équipe, dans nos locaux", fourchette: null },
    ],
  },
};

export const echeances = [
  { valeur: "urgent", intitule: "Cette semaine" },
  { valeur: "mois", intitule: "Dans le mois" },
  { valeur: "trimestre", intitule: "Dans les trois mois" },
  { valeur: "explore", intitule: "Je me renseigne" },
] as const;
