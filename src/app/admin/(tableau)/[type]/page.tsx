import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { schemaParCle } from "@/config/schemas-admin";
import { listerPourAdmin } from "@/services/admin";
import { BasculePublication, BoutonSuppression } from "@/components/admin/ActionsContenu";
import { BoutonLien } from "@/components/ui/Bouton";

export async function generateMetadata(
  props: PageProps<"/admin/[type]">,
): Promise<Metadata> {
  const { type } = await props.params;
  const schema = schemaParCle(type);
  return { title: schema ? schema.libelle : "Contenu" };
}

/** Rend une valeur de colonne en texte de liste, sans se soucier de son type. */
function apercu(valeur: unknown): string {
  if (valeur === null || valeur === undefined) return "";
  if (Array.isArray(valeur)) return valeur.join(", ");
  return String(valeur);
}

export default async function ListeContenus(props: PageProps<"/admin/[type]">) {
  const { type } = await props.params;
  const schema = schemaParCle(type);
  // Une clé inconnue est un 404 franc : une URL fautive ne doit pas rendre une liste
  // vide, qu'on lirait comme « il n'y a rien » plutôt que « cette page n'existe pas ».
  if (!schema) notFound();

  const lignes = await listerPourAdmin(schema);

  return (
    <>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="etiquette text-encre-tenue">
            {lignes.length} {lignes.length > 1 ? "entrées" : "entrée"}
          </p>
          <h1 className="mt-3 text-titre font-semibold text-balance">{schema.libelle}</h1>
        </div>
        <BoutonLien href={`/admin/${schema.cle}/nouveau`}>
          Ajouter {schema.feminin ? "une" : "un"} {schema.libelleSingulier}
        </BoutonLien>
      </div>

      {lignes.length === 0 ? (
        <p className="max-w-lg text-encre-douce">
          Aucun contenu pour le moment. Le site public n&apos;affichera cette section
          que lorsqu&apos;elle contiendra au moins une entrée publiée.
        </p>
      ) : (
        <ul className="divide-y divide-trait border-y border-trait">
          {lignes.map((ligne) => {
            const publie = ligne.publie === true;
            const sousTitre = schema.sousTitre ? apercu(ligne[schema.sousTitre]) : "";

            return (
              <li
                key={ligne.id}
                className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4"
              >
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/admin/${schema.cle}/${ligne.id}`}
                    className="font-medium transition-colors hover:text-encre-douce"
                  >
                    {apercu(ligne[schema.titre]) || "Sans titre"}
                  </Link>
                  {sousTitre && (
                    <p className="mt-0.5 truncate text-sm text-encre-douce">{sousTitre}</p>
                  )}
                </div>

                {!publie && (
                  <span className="etiquette rounded-full border border-trait-appuye px-2.5 py-1 text-encre-tenue">
                    Brouillon
                  </span>
                )}

                <div className="flex items-center gap-1">
                  <BasculePublication schema={schema} id={ligne.id} publie={publie} />
                  <BoutonSuppression schema={schema} id={ligne.id} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
