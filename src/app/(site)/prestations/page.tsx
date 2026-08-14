import type { Metadata } from "next";
import Link from "next/link";
import { besoins } from "@/config/besoins";
import { CartePrestation } from "@/components/CartePrestation";
import { EnTetePage } from "@/components/EnTetePage";
import { listerPrestations } from "@/services/contenus";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Prestations et tarifs à Cotonou",
  description:
    "Identité, affichage, packaging, supports imprimés, interfaces et abonnement mensuel — avec les tarifs pratiqués.",
  alternates: { canonical: "/prestations" },
  openGraph: { url: "/prestations", title: "Prestations et tarifs — IGRID, Cotonou" },
};

export default async function PagePrestations() {
  const prestations = await listerPrestations();

  return (
    <>
      <EnTetePage
        etiquette="Prestations"
        titre="Ce que nous faisons, et ce que ça coûte."
        chapo="Les tarifs affichés sont ceux que nous pratiquons. Quand un projet ne se chiffre pas sans en parler, nous l'écrivons plutôt que d'annoncer un prix qui changerait."
      />

      <section className="cadre pb-16">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {prestations.map((prestation) => (
            <CartePrestation key={prestation.id} prestation={prestation} />
          ))}
        </div>
      </section>

      <section className="cadre pb-24">
        <p className="etiquette text-encre-tenue">Vous ne savez pas laquelle choisir</p>
        <p className="mt-4 max-w-xl text-sous-titre">
          Partez plutôt de ce qu&apos;il vous manque.
        </p>
        <ul className="mt-8 flex flex-wrap gap-2">
          {besoins.map((besoin) => (
            <li key={besoin.cle}>
              <Link
                href={`/besoins/${besoin.cle}`}
                className="inline-block rounded-full border border-trait px-4 py-2 text-sm transition-colors hover:border-encre hover:bg-papier-creux"
              >
                {besoin.intitule}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
