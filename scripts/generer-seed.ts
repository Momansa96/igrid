/**
 * Génère supabase/seeds/0001_catalogue_initial.sql depuis src/data/catalogue-initial.ts.
 *
 *   pnpm seed:sql
 *
 * Raison d'être : le catalogue de départ doit exister en SQL pour peupler une base
 * neuve, et en TypeScript pour que le compilateur refuse un champ oublié. Deux copies
 * tenues à la main divergent toujours, et c'est celle qu'on ne teste pas qui part en
 * production. On en dérive donc une de l'autre.
 *
 * Le fichier SQL produit ne doit jamais être édité à la main.
 *
 * Fonctionne grâce au retrait de types natif de Node : catalogue-initial.ts n'a que
 * des imports `import type`, entièrement effacés à l'exécution. Y ajouter un import
 * de valeur casserait ce script.
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  formationsInitiales,
  prestationsInitiales,
  realisationsInitiales,
} from "../src/data/catalogue-initial.ts";

const racine = join(dirname(fileURLToPath(import.meta.url)), "..");
const destination = join(racine, "supabase/seeds/0001_catalogue_initial.sql");

/** Littéral texte SQL. Le doublement de l'apostrophe est ce qui protège de l'injection. */
function texte(valeur: string | null): string {
  return valeur === null ? "null" : `'${valeur.replaceAll("'", "''")}'`;
}

function nombre(valeur: number | null): string {
  return valeur === null ? "null" : String(valeur);
}

/**
 * Littéral de tableau Postgres. Chaque élément est entre guillemets doubles :
 * sans eux, un élément contenant une virgule ou une accolade serait découpé en
 * deux, silencieusement.
 */
function tableau(valeurs: readonly string[]): string {
  const elements = valeurs.map((v) => `"${v.replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"`);
  return texte(`{${elements.join(",")}}`);
}

/** Littéral SQL déduit de la valeur. Un `null` s'écrit pareil quel que soit le type. */
function litteral(valeur: unknown): string {
  if (valeur === null || valeur === undefined) return "null";
  if (Array.isArray(valeur)) return tableau(valeur as readonly string[]);
  if (typeof valeur === "number") return nombre(valeur);
  if (typeof valeur === "boolean") return valeur ? "true" : "false";
  return texte(String(valeur));
}

/** Colonne engendrée par Postgres : la recopier ferait échouer l'insertion. */
const COLONNES_EXCLUES = new Set(["id"]);

/**
 * Construit un `insert` dont les COLONNES SONT DÉDUITES DES DONNÉES.
 *
 * La version précédente énumérait les colonnes à la main. Elle a silencieusement
 * perdu `image_url` sur les prestations et `couverture` sur les réalisations :
 * les champs existaient dans le catalogue source et la base ne les a jamais reçus.
 * Une liste blanche recopiée à la main passe toujours le premier test et perd tout
 * champ ajouté ensuite.
 *
 * L'union des clés de toutes les lignes, et non celles de la première : une clé
 * absente d'un seul enregistrement suffirait sinon à faire disparaître la colonne
 * pour tous les autres.
 */
function inserer(table: string, enregistrements: readonly Record<string, unknown>[]): string {
  const colonnes = [...new Set(enregistrements.flatMap((e) => Object.keys(e)))].filter(
    (c) => !COLONNES_EXCLUES.has(c),
  );
  const valeurs = enregistrements
    .map((e) => `  (${colonnes.map((c) => litteral(e[c])).join(", ")})`)
    .join(",\n");
  return `insert into ${table} (${colonnes.join(", ")}) values\n${valeurs};`;
}

const lignes: string[] = [
  "-- FICHIER GÉNÉRÉ — NE PAS ÉDITER À LA MAIN.",
  "-- Source : src/data/catalogue-initial.ts — régénérer avec `pnpm seed:sql`.",
  "--",
  "-- Provenance des données, limites d'usage et raison de l'absence de témoignages :",
  "-- voir l'en-tête de src/data/catalogue-initial.ts.",
  "--",
  "-- À n'exécuter que sur une base neuve : les trois `delete` ci-dessous effacent",
  "-- ce qu'IGRID aurait publié depuis son tableau de bord.",
  "",
  "begin;",
  "",
  "-- Rejouable : on vide avant de réinsérer.",
  "delete from realisations;",
  "delete from prestations;",
  "delete from formations;",
  "",
  inserer("prestations", prestationsInitiales),
  "",
  inserer("realisations", realisationsInitiales),
  "",
  inserer("formations", formationsInitiales),
  "",
  "commit;",
  "",
];

writeFileSync(destination, lignes.join("\n"), "utf8");

console.log(
  `Seed écrit : ${destination}\n` +
    `  ${prestationsInitiales.length} prestations, ${realisationsInitiales.length} réalisations, ${formationsInitiales.length} formations.`,
);
