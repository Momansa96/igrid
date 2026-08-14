"use client";

import { useRef, useState } from "react";
import { clientNavigateur } from "@/services/supabase/navigateur";

/**
 * Envoi et ordonnancement des visuels d'un contenu.
 *
 * Les URL retenues sont émises en champs cachés portant tous le même nom : c'est
 * ainsi qu'un tableau Postgres arrive dans un `FormData`, et `lireFormulaire` les
 * relit avec `getAll`.
 *
 * L'envoi se fait depuis le navigateur, directement vers le bucket : faire transiter
 * un fichier par une action serveur le ferait passer deux fois sur le réseau, et les
 * mockups d'IGRID pèsent lourd. La policy de stockage exige `est_administrateur()`,
 * donc l'absence de session est refusée par Supabase et non par cet écran.
 */

const BUCKET = "visuels";

/** Poids au-delà duquel l'envoi est refusé avant de partir sur le réseau. */
const POIDS_MAX = 10 * 1024 * 1024;

/**
 * Nettoie un nom de fichier pour en faire une clé de stockage.
 *
 * Les accents et les espaces d'un nom de fichier béninois — « étiquette café.jpg » —
 * produisent une URL que certains clients réencodent différemment, et l'image
 * disparaît sans erreur. On préfixe par l'horodatage : deux « logo.jpg » envoyés
 * depuis deux dossiers différents ne doivent pas s'écraser l'un l'autre.
 */
function cleDeStockage(
  nom: string,
  taille: { largeur: number; hauteur: number } | null,
): string {
  const propre = nom
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^-+|-+$/g, "");
  // Les dimensions s'inscrivent entre l'horodatage et le nom. C'est ce qui permet au
  // site de r\u00e9server la bonne place avant le chargement, sans colonne suppl\u00e9mentaire
  // en base ni requ\u00eate r\u00e9seau au rendu : le stockage ne rend pas les dimensions d'un
  // objet, et une migration pour deux entiers par visuel co\u00fbterait plus cher qu'elle
  // ne rapporterait. `utils/visuels.ts` les relit.
  const mesure = taille ? `${taille.largeur}x${taille.hauteur}-` : "";
  return `${Date.now()}-${mesure}${propre || "visuel"}`;
}

/**
 * Mesure une image avant son envoi, dans le navigateur.
 *
 * C'est le seul endroit o\u00f9 ses dimensions sont connues sans co\u00fbt : les retrouver c\u00f4t\u00e9
 * serveur imposerait de ret\u00e9l\u00e9charger le fichier \u00e0 chaque rendu de page. Un \u00e9chec de
 * lecture rend `null` et n'interrompt pas l'envoi \u2014 le visuel retombe alors sur le
 * carr\u00e9 par d\u00e9faut, comme avant cette correction.
 */
function mesurer(fichier: File): Promise<{ largeur: number; hauteur: number } | null> {
  return new Promise((resoudre) => {
    const adresse = URL.createObjectURL(fichier);
    const image = new window.Image();
    image.onload = () => {
      URL.revokeObjectURL(adresse);
      resoudre({ largeur: image.naturalWidth, hauteur: image.naturalHeight });
    };
    image.onerror = () => {
      URL.revokeObjectURL(adresse);
      resoudre(null);
    };
    image.src = adresse;
  });
}

export function EnvoiVisuels({
  nom,
  valeurs,
  onChange,
  multiple,
}: {
  nom: string;
  valeurs: string[];
  onChange: (valeurs: string[]) => void;
  multiple: boolean;
}) {
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const champFichier = useRef<HTMLInputElement>(null);

  async function envoyer(fichiers: FileList | null) {
    if (!fichiers || fichiers.length === 0) return;
    setErreur(null);
    setEnCours(true);

    const supabase = clientNavigateur();
    const ajoutees: string[] = [];

    try {
      for (const fichier of Array.from(fichiers)) {
        if (fichier.size > POIDS_MAX) {
          setErreur(`« ${fichier.name} » dépasse 10 Mo. Réduisez-le avant de l'envoyer.`);
          continue;
        }

        const cle = cleDeStockage(fichier.name, await mesurer(fichier));
        const { error } = await supabase.storage.from(BUCKET).upload(cle, fichier, {
          // Un an : les clés portent un horodatage, un visuel n'est jamais remplacé
          // en place, donc rien ne peut devenir périmé derrière cette URL.
          cacheControl: "31536000",
          upsert: false,
        });

        if (error) {
          setErreur(`Envoi refusé pour « ${fichier.name} » : ${error.message}`);
          continue;
        }

        const { data } = supabase.storage.from(BUCKET).getPublicUrl(cle);
        ajoutees.push(data.publicUrl);
      }

      if (ajoutees.length > 0) {
        onChange(multiple ? [...valeurs, ...ajoutees] : ajoutees.slice(-1));
      }
    } finally {
      setEnCours(false);
      // Sans ça, réenvoyer le même fichier après l'avoir retiré ne déclenche aucun
      // événement : la valeur du champ n'aurait pas changé.
      if (champFichier.current) champFichier.current.value = "";
    }
  }

  function deplacer(depuis: number, vers: number) {
    if (vers < 0 || vers >= valeurs.length) return;
    const suite = [...valeurs];
    const [element] = suite.splice(depuis, 1);
    suite.splice(vers, 0, element);
    onChange(suite);
  }

  return (
    <div>
      {valeurs.map((url) => (
        <input key={url} type="hidden" name={nom} value={url} />
      ))}

      {valeurs.length > 0 && (
        <ul className="mb-3 flex flex-col gap-2">
          {valeurs.map((url, index) => (
            <li
              key={url}
              className="flex items-center gap-3 rounded-lg border border-trait bg-papier p-2"
            >
              {/* Image brute et non `next/image` : une URL saisie à la main peut
                  pointer hors des hôtes déclarés dans next.config.ts, et
                  l'optimiseur répondrait alors par une erreur au lieu d'un aperçu.
                  Il s'agit d'une vignette de contrôle, pas d'un visuel du site. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt=""
                className="h-14 w-14 shrink-0 rounded object-cover"
              />
              <span className="min-w-0 flex-1 truncate text-sm text-encre-douce" title={url}>
                {url.split("/").pop()}
              </span>

              {multiple && (
                <span className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => deplacer(index, index - 1)}
                    disabled={index === 0}
                    aria-label="Monter"
                    className="rounded px-2 py-1 text-sm hover:bg-papier-creux disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => deplacer(index, index + 1)}
                    disabled={index === valeurs.length - 1}
                    aria-label="Descendre"
                    className="rounded px-2 py-1 text-sm hover:bg-papier-creux disabled:opacity-30"
                  >
                    ↓
                  </button>
                </span>
              )}

              <button
                type="button"
                onClick={() => onChange(valeurs.filter((autre) => autre !== url))}
                className="shrink-0 rounded px-2 py-1 text-sm text-encre-douce hover:bg-papier-creux hover:text-encre"
              >
                Retirer
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={champFichier}
          type="file"
          accept="image/*"
          multiple={multiple}
          disabled={enCours}
          onChange={(evenement) => envoyer(evenement.target.files)}
          className="text-sm file:mr-3 file:rounded-full file:border file:border-trait-appuye file:bg-papier file:px-4 file:py-2 file:text-sm file:font-medium hover:file:bg-papier-creux"
        />
        {enCours && <span className="text-sm text-encre-douce">Envoi en cours…</span>}
      </div>

      {erreur && (
        <p role="alert" className="mt-2 text-sm text-encre">
          {erreur}
        </p>
      )}
    </div>
  );
}
