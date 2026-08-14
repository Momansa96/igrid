/**
 * Génère src/data/dimensions-visuels.ts depuis les fichiers de public/visuels/.
 *
 *   pnpm dimensions
 *
 * Raison d'être : les tuiles de réalisation gardent une hauteur libre — IGRID produit
 * du carré, du portrait et du paysage, et forcer un ratio unique recadrerait la moitié
 * de leurs travaux. Mais `next/image` exige une largeur et une hauteur, et le code les
 * donnait toutes deux à 1200. Le navigateur réservait donc un carré, puis le
 * remplaçait par le format réel au chargement.
 *
 * Ce n'est pas anecdotique : sur les 70 visuels du dépôt, 49 % ne sont PAS carrés. La
 * moitié des tuiles sautaient donc à l'affichage, et dans une mise en page en colonnes
 * un saut décale tout ce qui suit dans la même colonne.
 *
 * Les visuels envoyés depuis le tableau de bord, eux, portent leurs dimensions dans
 * leur nom de fichier — voir `utils/visuels.ts`. Ce script ne couvre que les fichiers
 * livrés avec le dépôt, qui n'ont pas ce nom-là.
 *
 * Le fichier produit ne doit jamais être édité à la main. Le relancer après tout ajout
 * dans public/visuels/.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const racine = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(racine, "public/visuels");
const destination = join(racine, "src/data/dimensions-visuels.ts");

type Taille = [largeur: number, hauteur: number];

/**
 * Lit les dimensions dans l'en-tête d'un PNG.
 *
 * La largeur et la hauteur vivent dans le bloc IHDR, toujours en premier, à des
 * décalages fixes. Pas besoin de parcourir le fichier.
 */
function taillePng(octets: Buffer): Taille | null {
  const signature = "89504e470d0a1a0a";
  if (octets.subarray(0, 8).toString("hex") !== signature) return null;
  return [octets.readUInt32BE(16), octets.readUInt32BE(20)];
}

/**
 * Lit les dimensions dans l'en-tête d'un JPEG.
 *
 * Il faut parcourir les segments jusqu'au marqueur de début de trame (SOFn), le seul
 * qui porte les dimensions. Les marqueurs SOF2 (progressif) et SOF0 (baseline) sont
 * tous deux courants dans un export de graphiste, d'où la liste plutôt qu'un test sur
 * une seule valeur. Les marqueurs 0xC4, 0xC8 et 0xCC en sont exclus : ce sont des
 * tables, pas des trames, et les confondre donne des dimensions aberrantes.
 */
function tailleJpeg(octets: Buffer): Taille | null {
  if (octets.readUInt16BE(0) !== 0xffd8) return null;

  let position = 2;
  while (position < octets.length - 9) {
    if (octets[position] !== 0xff) {
      position += 1;
      continue;
    }
    const marqueur = octets[position + 1];
    const estTrame =
      marqueur >= 0xc0 && marqueur <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marqueur);

    if (estTrame) {
      return [octets.readUInt16BE(position + 7), octets.readUInt16BE(position + 5)];
    }
    position += 2 + octets.readUInt16BE(position + 2);
  }
  return null;
}

const mesures: Array<[string, Taille]> = [];
const ignores: string[] = [];

for (const nom of readdirSync(source).sort()) {
  if (!/\.(jpe?g|png)$/i.test(nom)) continue;

  const octets = readFileSync(join(source, nom));
  const taille = /\.png$/i.test(nom) ? taillePng(octets) : tailleJpeg(octets);

  // Un fichier illisible est signalé et non deviné : une dimension inventée
  // réintroduirait exactement le décalage qu'on corrige ici.
  if (!taille) {
    ignores.push(nom);
    continue;
  }
  mesures.push([`/visuels/${nom}`, taille]);
}

const lignes = mesures
  .map(([chemin, [l, h]]) => `  ${JSON.stringify(chemin)}: [${l}, ${h}],`)
  .join("\n");

writeFileSync(
  destination,
  `// FICHIER GÉNÉRÉ par scripts/generer-dimensions-visuels.ts — ne pas éditer.
// Relancer \`pnpm dimensions\` après tout ajout dans public/visuels/.

/** Dimensions réelles des visuels livrés avec le dépôt, en pixels. */
export const dimensionsVisuels: Record<string, [largeur: number, hauteur: number]> = {
${lignes}
};
`,
  "utf8",
);

console.log(`${mesures.length} visuels mesurés → ${destination}`);
if (ignores.length > 0) {
  console.warn(`${ignores.length} illisibles, laissés de côté : ${ignores.join(", ")}`);
}
