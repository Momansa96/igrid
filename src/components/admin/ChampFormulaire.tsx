"use client";

import { optionsBesoins, type Champ } from "@/config/schemas-admin";
import { EnvoiVisuels } from "@/components/admin/EnvoiVisuels";

/**
 * Rend un champ à partir de sa seule déclaration.
 *
 * Comme la conversion inverse dans `utils/formulaire-admin.ts`, le `switch` se
 * termine sur une affectation à `never` : un type de champ ajouté au schéma sans
 * branche ici ne compile pas. Sans ce garde-fou, le champ n'apparaîtrait tout
 * simplement pas à l'écran — une colonne silencieusement inéditable, c'est-à-dire
 * exactement le piège que la définition déclarative est censée écarter.
 */

const classeSaisie =
  "w-full rounded-lg border border-trait-appuye bg-papier px-3 py-2 text-sm " +
  "transition-colors focus:border-encre focus:outline-none";

export function ChampFormulaire({
  nom,
  champ,
  valeur,
  onChange,
}: {
  nom: string;
  champ: Champ;
  valeur: unknown;
  onChange: (valeur: unknown) => void;
}) {
  const identifiant = `champ-${nom}`;
  const texte = typeof valeur === "string" ? valeur : "";
  const liste = Array.isArray(valeur) ? (valeur as string[]) : [];

  function controle() {
    switch (champ.type) {
      case "texte":
      case "slug":
        return (
          <input
            id={identifiant}
            name={nom}
            type="text"
            value={texte}
            placeholder={champ.type === "texte" ? champ.placeholder : undefined}
            onChange={(evenement) => onChange(evenement.target.value)}
            className={`${classeSaisie} ${champ.type === "slug" ? "font-mono" : ""}`}
          />
        );

      case "texte-long":
        return (
          <textarea
            id={identifiant}
            name={nom}
            rows={champ.lignes ?? 4}
            value={texte}
            onChange={(evenement) => onChange(evenement.target.value)}
            className={`${classeSaisie} resize-y`}
          />
        );

      case "nombre":
        return (
          <div className="flex items-center gap-2">
            <input
              id={identifiant}
              name={nom}
              // `inputMode` plutôt que `type="number"` : les montants s'écrivent
              // « 150 000 » avec des espaces, que la conversion retire. Un champ
              // numérique natif viderait la saisie au lieu de l'accepter.
              type="text"
              inputMode="numeric"
              value={texte}
              onChange={(evenement) => onChange(evenement.target.value)}
              className={classeSaisie}
            />
            {champ.suffixe && (
              <span className="etiquette shrink-0 text-encre-tenue">{champ.suffixe}</span>
            )}
          </div>
        );

      case "booleen":
        return (
          <label className="flex items-center gap-3 text-sm">
            <input
              id={identifiant}
              name={nom}
              type="checkbox"
              checked={valeur === true}
              onChange={(evenement) => onChange(evenement.target.checked)}
              className="h-4 w-4 accent-encre"
            />
            <span>{champ.libelle}</span>
          </label>
        );

      case "choix":
        return (
          <select
            id={identifiant}
            name={nom}
            value={texte}
            onChange={(evenement) => onChange(evenement.target.value)}
            className={classeSaisie}
          >
            <option value="">—</option>
            {Object.entries(champ.options).map(([cle, libelle]) => (
              <option key={cle} value={cle}>
                {libelle}
              </option>
            ))}
          </select>
        );

      case "besoins":
        return (
          <div className="flex flex-col gap-2">
            {Object.entries(optionsBesoins).map(([cle, intitule]) => (
              <label key={cle} className="flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  name={nom}
                  value={cle}
                  checked={liste.includes(cle)}
                  onChange={(evenement) =>
                    onChange(
                      evenement.target.checked
                        ? [...liste, cle]
                        : liste.filter((autre) => autre !== cle),
                    )
                  }
                  className="h-4 w-4 accent-encre"
                />
                <span>{intitule}</span>
              </label>
            ))}
          </div>
        );

      case "visuels":
        return (
          <EnvoiVisuels nom={nom} valeurs={liste} onChange={onChange} multiple />
        );

      case "image":
        return (
          <EnvoiVisuels
            nom={nom}
            valeurs={texte ? [texte] : []}
            onChange={(valeurs) => onChange(valeurs[0] ?? "")}
            multiple={false}
          />
        );

      default: {
        const jamais: never = champ;
        throw new Error(`Type de champ non rendu : ${JSON.stringify(jamais)}`);
      }
    }
  }

  // La case à cocher porte déjà son intitulé : le répéter au-dessus ferait lire deux
  // fois la même chose, et donnerait deux cibles de clic pour un seul contrôle.
  const libelleAuDessus = champ.type !== "booleen";

  return (
    <div>
      {libelleAuDessus && (
        <label htmlFor={identifiant} className="mb-1.5 block text-sm font-medium">
          {champ.libelle}
          {champ.obligatoire && <span className="text-encre-douce"> — obligatoire</span>}
        </label>
      )}
      {controle()}
      {champ.aide && <p className="mt-1.5 text-sm text-encre-douce">{champ.aide}</p>}
    </div>
  );
}
