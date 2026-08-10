/**
 * Génère supabase/seeds/0001_donnees_demonstration.sql depuis src/data/demonstration.ts.
 *
 *   pnpm seed:sql
 *
 * Raison d'être : le jeu de démonstration existe en deux endroits par nécessité —
 * en TypeScript pour faire tourner le site sans base, en SQL pour peupler Supabase.
 * Deux copies tenues à la main divergent toujours, et c'est celle qu'on ne teste pas
 * qui part en production. On en dérive donc une de l'autre.
 *
 * Le fichier SQL produit ne doit jamais être édité à la main.
 *
 * Fonctionne grâce au retrait de types natif de Node : demonstration.ts n'a que des
 * imports `import type`, entièrement effacés à l'exécution. Y ajouter un import de
 * valeur casserait ce script.
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  formationsDemo,
  prestationsDemo,
  realisationsDemo,
} from "../src/data/demonstration.ts";

const racine = join(dirname(fileURLToPath(import.meta.url)), "..");
const destination = join(racine, "supabase/seeds/0001_donnees_demonstration.sql");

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

const lignes: string[] = [
  "-- FICHIER GÉNÉRÉ — NE PAS ÉDITER À LA MAIN.",
  "-- Source : src/data/demonstration.ts — régénérer avec `pnpm seed:sql`.",
  "--",
  "-- Provenance des données, limites d'usage et raison de l'absence de témoignages :",
  "-- voir l'en-tête de src/data/demonstration.ts.",
  "",
  "begin;",
  "",
  "-- Rejouable : on vide avant de réinsérer.",
  "delete from realisations;",
  "delete from prestations;",
  "delete from formations;",
  "",
  "insert into prestations (slug, titre, resume, description, besoins, prix_min, prix_max, unite_prix, ordre) values",
];

lignes.push(
  prestationsDemo
    .map(
      (p) =>
        `  (${texte(p.slug)}, ${texte(p.titre)}, ${texte(p.resume)}, ${texte(p.description)}, ` +
        `${tableau(p.besoins)}, ${nombre(p.prix_min)}, ${nombre(p.prix_max)}, ${texte(p.unite_prix)}, ${p.ordre})`,
    )
    .join(",\n") + ";",
);

lignes.push(
  "",
  "insert into realisations (slug, titre, client, secteur, annee, categorie, besoins, resume, contexte, visuels, ordre) values",
);

lignes.push(
  realisationsDemo
    .map(
      (r) =>
        `  (${texte(r.slug)}, ${texte(r.titre)}, ${texte(r.client)}, ${texte(r.secteur)}, ` +
        `${nombre(r.annee)}, ${texte(r.categorie)}, ${tableau(r.besoins)}, ${texte(r.resume)}, ` +
        `${texte(r.contexte)}, ${tableau(r.visuels)}, ${r.ordre})`,
    )
    .join(",\n") + ";",
);

lignes.push(
  "",
  "insert into formations (slug, titre, niveau, besoins, duree_heures, duree_libelle, prix, resume, prerequis, ordre) values",
);

lignes.push(
  formationsDemo
    .map(
      (f) =>
        `  (${texte(f.slug)}, ${texte(f.titre)}, ${texte(f.niveau)}, ${tableau(f.besoins)}, ` +
        `${nombre(f.duree_heures)}, ${texte(f.duree_libelle)}, ${nombre(f.prix)}, ` +
        `${texte(f.resume)}, ${texte(f.prerequis)}, ${f.ordre})`,
    )
    .join(",\n") + ";",
);

lignes.push("", "commit;", "");

writeFileSync(destination, lignes.join("\n"), "utf8");

console.log(
  `Seed écrit : ${destination}\n` +
    `  ${prestationsDemo.length} prestations, ${realisationsDemo.length} réalisations, ${formationsDemo.length} formations.`,
);
