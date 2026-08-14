import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { besoinParCle, besoins, estCleBesoin } from "@/config/besoins";
import { site } from "@/config/site";
import { BoutonLien } from "@/components/ui/Bouton";
import { CartePrestation } from "@/components/CartePrestation";
import { FilDAriane } from "@/components/DonneesStructurees";
import { EnTetePage } from "@/components/EnTetePage";
import { GrilleRealisations } from "@/components/CarteRealisation";
import { ListeFormations } from "@/components/CarteFormation";
import {
  listerFormations,
  listerPrestations,
  listerRealisations,
} from "@/services/contenus";

export const revalidate = 60;

// Sept besoins figés en code : les pré-rendre toutes coûte sept pages statiques et
// supprime la latence du premier visiteur sur chacune.
export function generateStaticParams() {
  return besoins.map((besoin) => ({ cle: besoin.cle }));
}

export async function generateMetadata(
  props: PageProps<"/besoins/[cle]">,
): Promise<Metadata> {
  const { cle } = await props.params;
  const besoin = besoinParCle(cle);
  if (!besoin) return {};

  const chemin = `/besoins/${besoin.cle}`;
  const description = `${besoin.precision} ${besoin.exemples.join(", ")}.`;

  return {
    title: besoin.intitule,
    description,
    alternates: { canonical: chemin },
    openGraph: {
      url: chemin,
      title: `${besoin.intitule} — ${site.nom}, ${site.adressePostale.ville}`,
      description,
    },
  };
}

export default async function PageBesoin(props: PageProps<"/besoins/[cle]">) {
  const { cle } = await props.params;
  // Une clé inconnue est un 404 franc, pas une page vide : sans ça, une faute de
  // frappe dans une URL partagée renverrait un site apparemment cassé.
  if (!estCleBesoin(cle)) notFound();

  const besoin = besoinParCle(cle);
  if (!besoin) notFound();

  const [prestations, realisations, formations] = await Promise.all([
    listerPrestations(cle),
    listerRealisations({ besoin: cle, limite: 6 }),
    listerFormations(cle),
  ]);

  return (
    <>
      <FilDAriane etapes={[{ nom: besoin.intitule, chemin: `/besoins/${besoin.cle}` }]} />

      <EnTetePage etiquette="Votre besoin" titre={besoin.intitule} chapo={besoin.precision}>
        <ul className="flex flex-wrap gap-2">
          {besoin.exemples.map((exemple) => (
            <li
              key={exemple}
              className="rounded-full border border-trait px-4 py-1.5 text-sm text-encre-douce"
            >
              {exemple}
            </li>
          ))}
        </ul>
      </EnTetePage>

      {prestations.length > 0 && (
        <section className="cadre pb-20">
          <h2 className="etiquette text-encre-tenue">Ce que nous faisons pour ça</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {prestations.map((prestation) => (
              <CartePrestation key={prestation.id} prestation={prestation} />
            ))}
          </div>
        </section>
      )}

      {formations.length > 0 && (
        <section className="cadre pb-20">
          <h2 className="etiquette text-encre-tenue">Ce que nous vous apprenons à faire</h2>
          <ListeFormations formations={formations} niveauTitre="h3" className="mt-8" />
        </section>
      )}

      {/* Le repli ne s'affiche que si rien ne répond au besoin : le montrer sous une
          liste de formations reviendrait à contredire la page juste au-dessus. */}
      {prestations.length === 0 && formations.length === 0 && (
        <section className="cadre pb-20">
          <h2 className="etiquette text-encre-tenue">Ce que nous faisons pour ça</h2>
          <p className="mt-8 max-w-lg text-encre-douce">
            Aucune prestation n&apos;est encore rattachée à ce besoin. Décrivez-le nous
            directement, nous vous répondrons avec une proposition chiffrée.
          </p>
        </section>
      )}

      {realisations.length > 0 && (
        <section className="border-y border-trait bg-papier-creux">
          <div className="cadre py-20">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
              <h2 className="max-w-lg text-titre font-semibold text-balance">
                Ce que nous avons déjà fait pour quelqu&apos;un qui était à votre place.
              </h2>
              <BoutonLien href="/realisations" ton="contour">
                Toutes les réalisations
              </BoutonLien>
            </div>
            <GrilleRealisations realisations={realisations} />
          </div>
        </section>
      )}

      <section className="cadre py-24 text-center">
        <h2 className="mx-auto max-w-2xl text-titre font-semibold text-balance">
          Décrivez votre situation, nous vous disons dans quelle fourchette vous êtes.
        </h2>
        <BoutonLien href={`/devis?besoin=${besoin.cle}`} className="mt-8">
          Demander un devis
        </BoutonLien>
      </section>
    </>
  );
}
