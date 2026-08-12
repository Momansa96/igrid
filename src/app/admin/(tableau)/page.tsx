import type { Metadata } from "next";
import Link from "next/link";
import { compterContenus, listerDemandes } from "@/services/admin";

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function VueDEnsemble() {
  const [compteurs, demandes] = await Promise.all([compterContenus(), listerDemandes()]);
  const aTraiter = demandes.filter((demande) => !demande.traitee);

  return (
    <>
      <h1 className="text-titre font-semibold text-balance">Vue d&apos;ensemble</h1>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {compteurs.map(({ schema, total, brouillons }) => (
          <Link
            key={schema.cle}
            href={`/admin/${schema.cle}`}
            className="group rounded-xl border border-trait bg-papier-creux p-5 transition-colors hover:border-trait-appuye hover:bg-papier"
          >
            <p className="etiquette text-encre-tenue">{schema.libelle}</p>
            {/* Un tiret, et non un zéro, quand le comptage n'a pas abouti : afficher
                « 0 » sur une table pleine ferait ressaisir un catalogue existant. */}
            <p className="mt-4 text-titre font-semibold">{total ?? "—"}</p>
            {/* Le nombre de brouillons n'est pas décoratif : c'est le seul endroit
                d'où l'on voit qu'un contenu saisi n'est jamais parti en ligne. */}
            <p className="mt-1 text-sm text-encre-douce">
              {brouillons === null
                ? "Comptage indisponible"
                : brouillons === 0
                  ? "Tout est publié"
                  : `${brouillons} non ${schema.feminin ? "publiée" : "publié"}${brouillons > 1 ? "s" : ""}`}
            </p>
          </Link>
        ))}
      </div>

      <section className="mt-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="etiquette text-encre-tenue">Demandes de devis</p>
            <h2 className="mt-3 text-sous-titre font-semibold">
              {aTraiter.length === 0
                ? "Aucune demande en attente"
                : `${aTraiter.length} demande${aTraiter.length > 1 ? "s" : ""} à traiter`}
            </h2>
          </div>
          <Link
            href="/admin/demandes"
            className="text-sm text-encre-douce transition-colors hover:text-encre"
          >
            Toutes les demandes
          </Link>
        </div>

        {aTraiter.length > 0 && (
          <ul className="divide-y divide-trait border-y border-trait">
            {aTraiter.slice(0, 5).map((demande) => (
              <li key={demande.id} className="flex flex-wrap items-baseline gap-x-4 py-4">
                <span className="font-medium">{demande.nom}</span>
                {demande.organisation && (
                  <span className="text-sm text-encre-douce">{demande.organisation}</span>
                )}
                <span className="etiquette ml-auto text-encre-tenue">
                  {demande.telephone}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
