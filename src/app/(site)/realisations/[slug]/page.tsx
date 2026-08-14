import type { Metadata } from "next";
import Image from "next/image";
import { dimensionsDe } from "@/utils/visuels";
import Link from "next/link";
import { notFound } from "next/navigation";
import { besoinParCle } from "@/config/besoins";
import { BoutonLien } from "@/components/ui/Bouton";
import { DonneesRealisation, FilDAriane } from "@/components/DonneesStructurees";
import { GrilleRealisations } from "@/components/CarteRealisation";
import { listerRealisations, realisationParSlug } from "@/services/contenus";
import { couvertureDe, libellesCategorie } from "@/types/contenus";

export const revalidate = 60;

// Même raison que sur les prestations : le portfolio est ce qu'on montre en premier
// à un prospect, et c'est la page qu'on ne veut pas voir attendre la base.
export async function generateStaticParams() {
  const realisations = await listerRealisations();
  return realisations.map((realisation) => ({ slug: realisation.slug }));
}

export async function generateMetadata(
  props: PageProps<"/realisations/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const realisation = await realisationParSlug(slug);
  if (!realisation) return {};

  const chemin = `/realisations/${realisation.slug}`;
  const titre = realisation.client
    ? `${realisation.titre} — ${realisation.client}`
    : realisation.titre;
  const description = realisation.resume ?? undefined;

  return {
    title: titre,
    description,
    alternates: { canonical: chemin },
    // La couverture en vignette : une réalisation partagée sans son visuel perd
    // l'essentiel de ce qu'elle avait à montrer.
    openGraph: {
      type: "article",
      url: chemin,
      title: titre,
      description,
      images: [{ url: couvertureDe(realisation), alt: realisation.titre }],
    },
  };
}

export default async function PageRealisation(props: PageProps<"/realisations/[slug]">) {
  const { slug } = await props.params;
  const realisation = await realisationParSlug(slug);
  if (!realisation) notFound();

  const premierBesoin = realisation.besoins[0];
  const voisines = await listerRealisations({
    besoin: premierBesoin,
    saufSlug: realisation.slug,
    limite: 3,
  });

  return (
    <article>
      <FilDAriane
        etapes={[
          { nom: "Réalisations", chemin: "/realisations" },
          { nom: realisation.titre, chemin: `/realisations/${realisation.slug}` },
        ]}
      />
      <DonneesRealisation
        titre={realisation.titre}
        resume={realisation.resume}
        chemin={`/realisations/${realisation.slug}`}
        visuels={realisation.visuels}
        annee={realisation.annee}
        client={realisation.client}
      />

      <header className="cadre pt-12 pb-12 lg:pt-20">
        <p className="etiquette text-encre-tenue">
          {libellesCategorie[realisation.categorie]}
          {realisation.annee ? ` · ${realisation.annee}` : ""}
        </p>
        <h1 className="mt-6 max-w-4xl text-titre font-semibold text-balance">
          {realisation.titre}
        </h1>
        {realisation.resume && (
          <p className="mt-5 max-w-2xl text-sous-titre text-encre-douce">
            {realisation.resume}
          </p>
        )}

        <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-5 border-t border-trait pt-8">
          {realisation.client && (
            <div>
              <dt className="etiquette text-encre-tenue">Client</dt>
              <dd className="mt-1.5 font-medium">{realisation.client}</dd>
            </div>
          )}
          {realisation.secteur && (
            <div>
              <dt className="etiquette text-encre-tenue">Secteur</dt>
              <dd className="mt-1.5 font-medium">{realisation.secteur}</dd>
            </div>
          )}
          {realisation.annee && (
            <div>
              <dt className="etiquette text-encre-tenue">Année</dt>
              <dd className="mt-1.5 font-medium">{realisation.annee}</dd>
            </div>
          )}
        </dl>
      </header>

      {/* Un visuel par ligne, en pleine largeur de gouttière. Une réalisation peut
          en avoir un seul comme en avoir douze : c'est l'empilement vertical, et
          non une grille figée, qui absorbe les deux cas sans trou. */}
      {/* Les dimensions réelles comptent doublement ici : une fiche peut empiler douze
          visuels, et un carré annoncé à tort décale non pas une tuile mais toute la
          suite de la page à chaque image chargée. */}
      <div className="cadre space-y-6 pb-16">
        {realisation.visuels.map((visuel, index) => {
          const { largeur, hauteur } = dimensionsDe(visuel);
          return (
            <div key={visuel} className="overflow-hidden rounded-xl bg-papier-creux">
              <Image
                src={visuel}
                alt={`${realisation.titre} — visuel ${index + 1}`}
                width={largeur}
                height={hauteur}
                quality={90}
                priority={index === 0}
                sizes="(min-width: 1280px) 84rem, 100vw"
                className="h-auto w-full"
              />
            </div>
          );
        })}
      </div>

      {realisation.contexte && (
        <section className="cadre pb-16">
          <div className="max-w-2xl">
            <p className="etiquette text-encre-tenue">Le parti pris</p>
            <p className="mt-5 text-sous-titre">{realisation.contexte}</p>
          </div>
        </section>
      )}

      {realisation.besoins.length > 0 && (
        <section className="cadre pb-20">
          <p className="etiquette text-encre-tenue">Répond au besoin</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {realisation.besoins.map((cle) => {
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

      <section className="border-t border-trait bg-papier-creux">
        <div className="cadre py-20 text-center">
          <h2 className="mx-auto max-w-2xl text-titre font-semibold text-balance">
            Un projet du même ordre ?
          </h2>
          <BoutonLien
            href={`/devis${premierBesoin ? `?besoin=${premierBesoin}` : ""}`}
            className="mt-8"
          >
            Demander un devis
          </BoutonLien>
        </div>
      </section>

      {voisines.length > 0 && (
        <section className="cadre py-20">
          <h2 className="mb-10 text-titre font-semibold">À voir aussi</h2>
          <GrilleRealisations realisations={voisines} />
        </section>
      )}
    </article>
  );
}
