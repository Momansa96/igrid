/**
 * Génère les icônes du site depuis la géométrie mesurée de la marque IGRID.
 *
 *   pnpm icones   →   src/app/icon.svg, src/app/apple-icon.png, src/app/favicon.ico
 *
 * Raison d'être : les trois fichiers montrent le même dessin dans trois formats.
 * Tenus à la main, ils divergent à la première retouche — et c'est celui qu'on ne
 * regarde pas qui reste faux. On les dérive donc d'une seule source, ce fichier.
 *
 * Les rayons et les centres viennent de src/components/ui/Logo.tsx, eux-mêmes
 * mesurés sur public/visuels/logo.jpg. Seul le poids du trait diffère, et c'est
 * délibéré : voir TRAIT_CERCLE.
 */
import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const racine = join(dirname(fileURLToPath(import.meta.url)), "..");

// Marque réduite pour ménager une marge : une icône collée aux bords paraît sale
// dans un onglet, et iOS rogne les coins des icônes d'accueil.
const S = 0.76;

/**
 * Trait ÉPAISSI par rapport au logo réel (2,37 dans le cadre de 48).
 *
 * À l'échelle exacte, le trait tomberait à 0,79 px dans un onglet de 16 px et
 * s'afficherait comme une ligne grise indistincte — vérifié en rendant les deux
 * variantes. Rayons, centres et rapport hampe/cercle restent ceux du logo ; seul
 * le poids change. C'est une correction optique, pas une erreur de report.
 */
const TRAIT_CERCLE = 3.0;
const TRAIT_HAMPE = TRAIT_CERCLE * 0.852; // rapport mesuré : 29 px de hampe pour 34 de cercle

const g = {
  rayonFond: 10,
  exterieur: { cx: 24, cy: 24, r: 22.81 * S },
  interieur: { cx: 24, cy: 24 - 3.14 * S, r: 9.17 * S },
  hampe: { x: 24, y1: 24 + (30.03 - 24) * S, y2: 24 + (46.82 - 24) * S },
};

const FOND: [number, number, number] = [0x0e, 0x0e, 0x0d]; // --color-encre
const MARQUE: [number, number, number] = [0xfa, 0xf9, 0xf7]; // --color-papier
const a2 = (n: number) => Number(n.toFixed(2));

// --- SVG ------------------------------------------------------------------

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
  <rect width="48" height="48" rx="${g.rayonFond}" fill="#0e0e0d"/>
  <g fill="none" stroke="#faf9f7">
    <circle cx="24" cy="24" r="${a2(g.exterieur.r)}" stroke-width="${a2(TRAIT_CERCLE)}"/>
    <circle cx="24" cy="${a2(g.interieur.cy)}" r="${a2(g.interieur.r)}" stroke-width="${a2(TRAIT_CERCLE)}"/>
    <path d="M24 ${a2(g.hampe.y1)}V${a2(g.hampe.y2)}" stroke-width="${a2(TRAIT_HAMPE)}"/>
  </g>
</svg>
`;
writeFileSync(join(racine, "src/app/icon.svg"), svg, "utf8");

// --- Rendu matriciel ------------------------------------------------------

function dansFond(x: number, y: number): boolean {
  const r = g.rayonFond;
  const dx = Math.max(Math.abs(x - 24) - (24 - r), 0);
  const dy = Math.max(Math.abs(y - 24) - (24 - r), 0);
  return Math.hypot(dx, dy) <= r;
}

function surMarque(x: number, y: number): boolean {
  const anneau = (c: { cx: number; cy: number; r: number }) =>
    Math.abs(Math.hypot(x - c.cx, y - c.cy) - c.r) <= TRAIT_CERCLE / 2;
  const hampe =
    Math.abs(x - g.hampe.x) <= TRAIT_HAMPE / 2 && y >= g.hampe.y1 && y <= g.hampe.y2;
  return anneau(g.exterieur) || anneau(g.interieur) || hampe;
}

/** RVBA suréchantillonné : sans ça, un cercle fin donne un escalier bien visible. */
function pixels(taille: number): Buffer {
  const k = taille / 48;
  const ss = 4;
  const buf = Buffer.alloc(taille * taille * 4);
  for (let py = 0; py < taille; py++) {
    for (let px = 0; px < taille; px++) {
      let nFond = 0;
      let nMarque = 0;
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const x = (px + (sx + 0.5) / ss) / k;
          const y = (py + (sy + 0.5) / ss) / k;
          if (!dansFond(x, y)) continue;
          nFond++;
          if (surMarque(x, y)) nMarque++;
        }
      }
      const part = nFond === 0 ? 0 : nMarque / nFond;
      const i = (py * taille + px) * 4;
      for (let c = 0; c < 3; c++) {
        buf[i + c] = Math.round(FOND[c] * (1 - part) + MARQUE[c] * part);
      }
      buf[i + 3] = Math.round((nFond / (ss * ss)) * 255);
    }
  }
  return buf;
}

// --- Encodage PNG ---------------------------------------------------------

const tableCrc = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = -1;
  for (const o of buf) c = tableCrc[(c ^ o) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function morceau(type: string, donnees: Buffer): Buffer {
  const t = Buffer.from(type, "ascii");
  const longueur = Buffer.alloc(4);
  longueur.writeUInt32BE(donnees.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, donnees])));
  return Buffer.concat([longueur, t, donnees, crc]);
}

function png(taille: number): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(taille, 0);
  ihdr.writeUInt32BE(taille, 4);
  ihdr[8] = 8; // bits par canal
  ihdr[9] = 6; // RVBA

  const px = pixels(taille);
  const parLigne = taille * 4;
  // Chaque ligne est précédée de son octet de filtre, ici 0 (aucun).
  const brut = Buffer.alloc(taille * (parLigne + 1));
  for (let y = 0; y < taille; y++) {
    brut[y * (parLigne + 1)] = 0;
    px.copy(brut, y * (parLigne + 1) + 1, y * parLigne, (y + 1) * parLigne);
  }

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    morceau("IHDR", ihdr),
    morceau("IDAT", deflateSync(brut, { level: 9 })),
    morceau("IEND", Buffer.alloc(0)),
  ]);
}

// iOS ignore les icônes SVG : sans ce PNG, un raccourci sur l'écran d'accueil
// afficherait une capture de la page à la place de la marque.
writeFileSync(join(racine, "src/app/apple-icon.png"), png(180));

// --- Encodage ICO ---------------------------------------------------------

/**
 * L'ICO reste servi pour les clients qui demandent /favicon.ico sans lire le HTML.
 * Depuis Vista, un ICO peut contenir des PNG tels quels : on empile donc trois
 * tailles plutôt que d'inventer un encodage BMP.
 */
function ico(tailles: number[]): Buffer {
  const images = tailles.map((t) => png(t));
  const entete = Buffer.alloc(6);
  entete.writeUInt16LE(0, 0); // réservé
  entete.writeUInt16LE(1, 2); // type : icône
  entete.writeUInt16LE(images.length, 4);

  let offset = 6 + 16 * images.length;
  const repertoire = images.map((img, i) => {
    const e = Buffer.alloc(16);
    e[0] = tailles[i] >= 256 ? 0 : tailles[i];
    e[1] = tailles[i] >= 256 ? 0 : tailles[i];
    e[2] = 0; // palette
    e[3] = 0; // réservé
    e.writeUInt16LE(1, 4); // plans
    e.writeUInt16LE(32, 6); // bits par pixel
    e.writeUInt32LE(img.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += img.length;
    return e;
  });

  return Buffer.concat([entete, ...repertoire, ...images]);
}

writeFileSync(join(racine, "src/app/favicon.ico"), ico([16, 32, 48]));

console.log(
  "Icônes écrites : src/app/icon.svg, src/app/apple-icon.png (180), src/app/favicon.ico (16/32/48).",
);
