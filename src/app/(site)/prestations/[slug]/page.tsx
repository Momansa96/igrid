import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { besoinParCle } from "@/config/besoins";
import { site } from "@/config/site";
import { BoutonLien } from "@/components/ui/Bouton";
import { DonneesPrestation, FilDAriane } from "@/components/DonneesStructurees";
import { EnTetePage } from "@/components/EnTetePage";
import { GrilleRealisations } from "@/components/CarteRealisation";
import {
  listerPrestations,
  listerRealisations,
  prestationParSlug,
} from "@/services/contenus";
import { formaterFourchette } from "@/utils/prix";

export const revalidate = 60;

// Pré-rendues à la compilation : sans ça, chaque première visite d'une fiche
// attendait un aller-retour vers une base hébergée en Irlande, mesuré jusqu'à 1,4 s.
// Une prestation publiée après coup reste servie à la demande puis mise en cache.
export async function generateStaticParams() {
  const prestations = await listerPrestations();
  return prestations.map((prestation) => ({ slug: prestation.slug }));
}

export async function generateMetadata(
  props: PageProps<"/prestations/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const prestation = await prestationParSlug(slug);
  if (!prestation) return {};

  const chemin = `/prestations/${prestation.slug}`;
  // Le nom de la ville dans le titre : les requêtes qui amènent un client à une
  // agence sont locales — « enseigne Cotonou », pas « enseigne ».
  const titre = `${prestation.titre} à ${site.adressePostale.ville}`;

  return {
    title: titre,
    description: prestation.resume,
    alternates: { canonical: chemin },
    openGraph: {
      type: "article",
      url: chemin,
      title: `${titre} — ${site.nom}`,
      description: prestation.resume,
      ...(prestation.image_url ? { images: [prestation.image_url] } : {}),
    },
  };
}

export default async function PagePrestation(props: PageProps<"/prestations/[slug]">) {
  const { slug } = await props.params;
  const prestation = await prestationParSlug(slug);
  if (!prestation) notFound();

  // Les réalisations montrées sont celles qui partagent un besoin avec la
  // prestation : c'est ce lien qui transforme une fiche tarifaire en preuve.
  const premierBesoin = prestation.besoins[0];
  const realisations = premierBesoin
    ? await listerRealisations({ besoin: premierBesoin, limite: 3 })
    : [];

  return (
    <>
      <FilDAriane
        etapes={[
          { nom: "Prestations", chemin: "/prestations" },
          { nom: prestation.titre, chemin: `/prestations/${prestation.slug}` },
        ]}
      />
      <DonneesPrestation
        titre={prestation.titre}
        resume={prestation.resume}
        chemin={`/prestations/${prestation.slug}`}
        prixMin={prestation.prix_min}
        prixMax={prestation.prix_max}
      />

      <EnTetePage
        etiquette="Prestation"
        titre={prestation.titre}
        chapo={prestation.resume}
      >
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-trait pt-8">
          <p className="text-titre font-semibold">
            {formaterFourchette(
              prestation.prix_min,
              prestation.prix_max,
              prestation.unite_prix,
            )}
          </p>
          <BoutonLien
            href={`/devis?prestation=${prestation.slug}${
              premierBesoin ? `&besoin=${premierBesoin}` : ""
            }`}
          >
            Demander un devis
          </BoutonLien>
        </div>
      </EnTetePage>

      {prestation.description && (
        <section className="cadre pb-16">
          <p className="max-w-2xl text-sous-titre text-encre-douce">
            {prestation.description}
          </p>
        </section>
      )}

      {prestation.besoins.length > 0 && (
        <section className="cadre pb-16">
          <p className="etiquette text-encre-tenue">Répond à</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {prestation.besoins.map((cle) => {
              const besoin = besoinParCle(cle);
              if (!besoin) return null;
              return (
                <li key={cle}>
                  <Link
                    href={`/besoins/${cle}`}
                    className="inline-block rounded-full border border-trait px-4 py-2 text-sm transition-colors hover:border-encre hover:bg-papier-creux"
                  >
                    {besoin.intitule}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {realisations.length > 0 && (
        <section className="border-t border-trait bg-papier-creux">
          <div className="cadre py-20">
            <h2 className="mb-10 text-titre font-semibold text-balance">
              Dans le même registre.
            </h2>
            <GrilleRealisations realisations={realisations} />
          </div>
        </section>
      )}
    </>
  );
}
