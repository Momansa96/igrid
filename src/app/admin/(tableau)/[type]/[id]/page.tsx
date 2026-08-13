import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { schemaParCle } from "@/config/schemas-admin";
import { ligneParId, prochainOrdre } from "@/services/admin";
import { FormulaireContenu } from "@/components/admin/FormulaireContenu";
import { BoutonSuppression } from "@/components/admin/ActionsContenu";

/** Identifiant réservé à la création : aucun uuid ne peut valoir cette chaîne. */
const NOUVEAU = "nouveau";

export async function generateMetadata(
  props: PageProps<"/admin/[type]/[id]">,
): Promise<Metadata> {
  const { type, id } = await props.params;
  const schema = schemaParCle(type);
  if (!schema) return { title: "Contenu" };
  return {
    title: id === NOUVEAU ? `Nouvelle ${schema.libelleSingulier}` : schema.libelleSingulier,
  };
}

export default async function FicheContenu(props: PageProps<"/admin/[type]/[id]">) {
  const { type, id } = await props.params;
  const schema = schemaParCle(type);
  if (!schema) notFound();

  const creation = id === NOUVEAU;
  // L'ordre proposé se calcule ici et non dans le formulaire : il demande une lecture
  // de la table, que seul le serveur peut faire avant d'afficher quoi que ce soit.
  const [ligne, ordreSuggere] = await Promise.all([
    creation ? null : ligneParId(schema, id),
    creation ? prochainOrdre(schema) : 0,
  ]);

  // Une fiche demandée sur un identifiant absent est un 404, jamais un formulaire
  // vide : sans ça, on croirait modifier un contenu et on en créerait un second.
  if (!creation && !ligne) notFound();

  return (
    <>
      <Link
        href={`/admin/${schema.cle}`}
        className="text-sm text-encre-douce transition-colors hover:text-encre"
      >
        ← {schema.libelle}
      </Link>

      <h1 className="mt-5 mb-10 text-titre font-semibold text-balance">
        {creation
          ? `Nouvelle ${schema.libelleSingulier}`
          : String(ligne?.[schema.titre] ?? schema.libelleSingulier)}
      </h1>

      <div className="max-w-2xl">
        <FormulaireContenu
          schema={schema}
          ligne={ligne as (Record<string, unknown> & { id: string }) | null}
          valeursParDefaut={{ [schema.tri.colonne]: String(ordreSuggere) }}
        />

        {ligne && (
          <div className="mt-12 border-t border-trait pt-6">
            <p className="mb-2 text-sm text-encre-douce">
              La suppression est définitive et retire le contenu du site public
              immédiatement.
            </p>
            <BoutonSuppression schema={schema} id={ligne.id} />
          </div>
        )}
      </div>
    </>
  );
}
