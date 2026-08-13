"use client";

import { useActionState, useState } from "react";
import { enregistrerContenu } from "@/app/admin/actions";
import { REPOS } from "@/utils/etat-formulaire";
import type { Champ, Schema } from "@/config/schemas-admin";
import { fabriquerSlug } from "@/utils/formulaire-admin";
import { ChampFormulaire } from "@/components/admin/ChampFormulaire";
import { Bouton, BoutonLien } from "@/components/ui/Bouton";

/**
 * Formulaire engendré à partir d'un schéma.
 *
 * Aucun champ n'est écrit à la main : la boucle parcourt `schema.champs`, dont la
 * complétude est garantie à la compilation. Un champ ajouté au schéma apparaît ici
 * sans que ce fichier change.
 */

type Valeurs = Record<string, unknown>;

/**
 * Valeur de départ d'un champ, à la création comme à la modification.
 *
 * Les saisies texte sont pilotées par React : leur valeur ne peut jamais être
 * `null`, sinon le champ bascule en non contrôlé et React perd le fil des frappes
 * suivantes. Les colonnes nullables sont donc ramenées à la chaîne vide, que la
 * conversion inverse retransformera en `null`.
 */
function valeurInitiale(champ: Champ, nom: string, ligne: Valeurs | null): unknown {
  const existante = ligne ? ligne[nom] : undefined;

  switch (champ.type) {
    case "texte":
    case "texte-long":
    case "slug":
    case "choix":
    case "image":
      return typeof existante === "string" ? existante : "";

    case "nombre":
      if (typeof existante === "number") return String(existante);
      if (ligne) return "";
      return champ.defaut !== undefined ? String(champ.defaut) : "";

    case "booleen":
      if (typeof existante === "boolean") return existante;
      return champ.defaut ?? false;

    case "besoins":
    case "visuels":
      return Array.isArray(existante) ? existante : [];

    default: {
      const jamais: never = champ;
      throw new Error(`Type de champ sans valeur initiale : ${JSON.stringify(jamais)}`);
    }
  }
}

export function FormulaireContenu({
  schema,
  ligne,
  valeursParDefaut,
}: {
  schema: Schema;
  ligne: (Valeurs & { id: string }) | null;
  /**
   * Valeurs calculées côté serveur pour une création — aujourd'hui le seul ordre.
   * Ignorées sur une fiche existante : elles écraseraient ce qui est déjà en base.
   */
  valeursParDefaut?: Record<string, unknown>;
}) {
  const [etat, action, enCours] = useActionState(enregistrerContenu, REPOS);

  const [valeurs, setValeurs] = useState<Valeurs>(() =>
    Object.fromEntries(
      Object.entries(schema.champs).map(([nom, champ]) => {
        const calculee = !ligne ? valeursParDefaut?.[nom] : undefined;
        return [
          nom,
          calculee !== undefined ? calculee : valeurInitiale(champ, nom, ligne),
        ];
      }),
    ),
  );

  // Une adresse déjà en ligne ne se recalcule jamais toute seule : la changer casse
  // les liens partagés. La dérivation ne vaut donc qu'à la création, et s'arrête dès
  // que quelqu'un a écrit dans le champ lui-même.
  const [adresseTouchee, setAdresseTouchee] = useState(false);

  function modifier(nom: string, valeur: unknown) {
    setValeurs((precedentes) => {
      const suivantes = { ...precedentes, [nom]: valeur };

      if (!ligne && !adresseTouchee && typeof valeur === "string") {
        for (const [nomSlug, champ] of Object.entries(schema.champs)) {
          if (champ.type === "slug" && champ.derivePar === nom) {
            suivantes[nomSlug] = fabriquerSlug(valeur);
          }
        }
      }

      return suivantes;
    });

    if (schema.champs[nom]?.type === "slug") setAdresseTouchee(true);
  }

  return (
    <form action={action} className="flex flex-col gap-7">
      <input type="hidden" name="_schema" value={schema.cle} />
      {ligne && <input type="hidden" name="_id" value={ligne.id} />}

      {etat.statut === "erreur" && (
        <p
          role="alert"
          className="rounded-lg border border-encre bg-papier-creux px-4 py-3 text-sm"
        >
          {etat.message}
        </p>
      )}

      {Object.entries(schema.champs).map(([nom, champ]) => (
        <ChampFormulaire
          key={nom}
          nom={nom}
          champ={champ}
          valeur={valeurs[nom]}
          onChange={(valeur) => modifier(nom, valeur)}
        />
      ))}

      <div className="flex flex-wrap items-center gap-3 border-t border-trait pt-6">
        <Bouton type="submit" disabled={enCours}>
          {enCours ? "Enregistrement…" : "Enregistrer"}
        </Bouton>
        <BoutonLien href={`/admin/${schema.cle}`} ton="contour">
          Annuler
        </BoutonLien>
      </div>
    </form>
  );
}
