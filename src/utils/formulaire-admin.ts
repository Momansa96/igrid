import { estCleBesoin } from "@/config/besoins";
import type { Champ, Schema } from "@/config/schemas-admin";

/**
 * Conversion d'un formulaire du tableau de bord vers une ligne de base.
 *
 * Le `switch` sur `champ.type` n'a pas de branche par défaut : sa clause finale
 * assigne le cas restant à `never`. Ajouter un type de champ au schéma sans le
 * traiter ici casse donc la compilation, au lieu de laisser une valeur partir
 * silencieusement à `undefined` — ce qui, sur un `update`, laisse l'ancienne valeur
 * en place et donne à croire que la modification a été enregistrée.
 */

export type Resultat<T> = { ok: true; valeur: T } | { ok: false; message: string };

/** Le slug voyage dans l'URL : minuscules, chiffres et tirets, rien d'autre. */
const FORMAT_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Dérive un slug d'un titre.
 *
 * `normalize("NFD")` sépare les accents de leur lettre pour pouvoir les retirer :
 * sans ça « Identité » donnerait « identit » et deux titres ne différant que par
 * leurs accents produiraient le même slug, donc un conflit d'unicité incompréhensible.
 */
export function fabriquerSlug(source: string): string {
  return source
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function texteDe(donnees: FormData, nom: string): string {
  const brut = donnees.get(nom);
  return typeof brut === "string" ? brut.trim() : "";
}

/** Les champs multiples arrivent en plusieurs entrées de même nom. */
function textesDe(donnees: FormData, nom: string): string[] {
  return donnees
    .getAll(nom)
    .filter((valeur): valeur is string => typeof valeur === "string")
    .map((valeur) => valeur.trim())
    .filter(Boolean);
}

function lireChamp(nom: string, champ: Champ, donnees: FormData): Resultat<unknown> {
  const manque = (): Resultat<unknown> => ({
    ok: false,
    message: `« ${champ.libelle} » est obligatoire.`,
  });

  switch (champ.type) {
    case "texte":
    case "texte-long": {
      const valeur = texteDe(donnees, nom);
      if (!valeur) return champ.obligatoire ? manque() : { ok: true, valeur: null };
      return { ok: true, valeur };
    }

    case "slug": {
      const valeur = texteDe(donnees, nom);
      if (!valeur) return champ.obligatoire ? manque() : { ok: true, valeur: null };
      if (!FORMAT_SLUG.test(valeur)) {
        return {
          ok: false,
          message: `« ${champ.libelle} » ne peut contenir que des minuscules, des chiffres et des tirets. Proposition : ${fabriquerSlug(valeur) || "adresse"}.`,
        };
      }
      return { ok: true, valeur };
    }

    case "nombre": {
      const brut = texteDe(donnees, nom);
      if (!brut) {
        if (champ.defaut !== undefined) return { ok: true, valeur: champ.defaut };
        return champ.obligatoire ? manque() : { ok: true, valeur: null };
      }
      // Les montants se saisissent volontiers avec des espaces : « 150 000 ».
      const nombre = Number(brut.replace(/\s/g, ""));
      if (!Number.isInteger(nombre)) {
        return { ok: false, message: `« ${champ.libelle} » doit être un nombre entier.` };
      }
      if (champ.min !== undefined && nombre < champ.min) {
        return { ok: false, message: `« ${champ.libelle} » ne peut pas être inférieur à ${champ.min}.` };
      }
      if (champ.max !== undefined && nombre > champ.max) {
        return { ok: false, message: `« ${champ.libelle} » ne peut pas dépasser ${champ.max}.` };
      }
      return { ok: true, valeur: nombre };
    }

    case "booleen":
      // Une case décochée n'est pas envoyée par le navigateur : c'est son absence,
      // et non une valeur « false », qui la signale.
      return { ok: true, valeur: donnees.get(nom) !== null };

    case "choix": {
      const valeur = texteDe(donnees, nom);
      if (!valeur) return champ.obligatoire ? manque() : { ok: true, valeur: null };
      if (!Object.keys(champ.options).includes(valeur)) {
        return { ok: false, message: `« ${champ.libelle} » : valeur inconnue.` };
      }
      return { ok: true, valeur };
    }

    case "besoins": {
      // Le domaine `cle_besoin` rejette une clé inconnue à l'écriture ; on filtre
      // ici pour que le message soit lisible plutôt qu'une erreur de contrainte.
      const cles = textesDe(donnees, nom).filter(estCleBesoin);
      if (champ.obligatoire && cles.length === 0) return manque();
      return { ok: true, valeur: cles };
    }

    case "visuels": {
      const urls = textesDe(donnees, nom);
      if (champ.obligatoire && urls.length === 0) {
        return {
          ok: false,
          message: `« ${champ.libelle} » : il en faut au moins un, la base le refuse sinon.`,
        };
      }
      return { ok: true, valeur: urls };
    }

    case "image": {
      const valeur = texteDe(donnees, nom);
      if (!valeur) return champ.obligatoire ? manque() : { ok: true, valeur: null };
      return { ok: true, valeur };
    }

    default: {
      // Exhaustivité : si un type de champ est ajouté au schéma sans branche ici,
      // cette affectation ne compile pas.
      const jamais: never = champ;
      throw new Error(`Type de champ non traité : ${JSON.stringify(jamais)}`);
    }
  }
}

/**
 * Construit la ligne à écrire à partir du schéma et du formulaire soumis.
 *
 * Toutes les colonnes du schéma sont écrites, y compris celles laissées vides : sur
 * une modification, omettre une colonne conserverait son ancienne valeur, si bien
 * qu'un champ vidé à l'écran resterait rempli en base.
 */
export function lireFormulaire(
  schema: Schema,
  donnees: FormData,
): Resultat<Record<string, unknown>> {
  const ligne: Record<string, unknown> = {};

  for (const [nom, champ] of Object.entries(schema.champs)) {
    const resultat = lireChamp(nom, champ, donnees);
    if (!resultat.ok) return resultat;
    ligne[nom] = resultat.valeur;
  }

  return { ok: true, valeur: ligne };
}
