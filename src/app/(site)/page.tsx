import Image from "next/image";
import Link from "next/link";
import { besoins } from "@/config/besoins";
import { site } from "@/config/site";
import { BoutonLien } from "@/components/ui/Bouton";
import { GrilleRealisations } from "@/components/CarteRealisation";
import {
  listerFormations,
  listerPrestations,
  listerRealisations,
  listerTemoignages,
} from "@/services/contenus";
import { formaterAPartirDe, formaterFcfa } from "@/utils/prix";

// Le contenu change quand l'administrateur publie, pas à chaque visite. Une minute
// de fraîcheur évite de taper Supabase à chaque chargement tout en donnant à IGRID
// l'impression d'une publication immédiate lors de la démonstration.
export const revalidate = 60;

export default async function Accueil() {
  const [realisations, temoignages, prestations, formations] = await Promise.all([
    listerRealisations({ limite: 6 }),
    listerTemoignages(),
    listerPrestations(),
    listerFormations(),
  ]);

  const abonnement = prestations.find((p) => p.slug === "abonnement-mensuel");
  const formationLaMoinsChere = formations
    .filter((f) => f.prix !== null)
    .sort((a, b) => (a.prix ?? 0) - (b.prix ?? 0))[0];

  return (
    <>
      {/* --- Ouverture ------------------------------------------------------ */}
      <section className="cadre grid items-end gap-12 pt-12 pb-24 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:pt-20">
        <div>
          <p className="etiquette text-encre-tenue">
            {site.baseline} — {site.ville}
          </p>
          <h1 className="mt-8 text-affiche font-semibold text-balance">
            Ce que vous vendez mérite d&apos;être reconnu avant d&apos;être lu.
          </h1>
          <p className="mt-8 max-w-lg text-sous-titre text-encre-douce">
            Identité, affichage, packaging, supports imprimés et interfaces. Dites-nous
            ce qu&apos;il vous manque — nous vous montrons ce que nous avons déjà fait
            pour quelqu&apos;un qui était à votre place.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <BoutonLien href="/devis">Dites-nous ce qu&apos;il vous manque</BoutonLien>
            <BoutonLien href="/realisations" ton="contour">
              Voir les réalisations
            </BoutonLien>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-xl bg-papier-creux">
          <Image
            src="/visuels/publish-241.jpg"
            alt="Kakémonos de campagne conçus par IGRID pour Quoiacheter?"
            width={1378}
            height={1378}
            quality={90}
            priority
            sizes="(min-width: 1024px) 42vw, 100vw"
            className="h-auto w-full lg:aspect-4/5 lg:object-cover"
          />
        </div>
      </section>

      {/* --- Les sept portes d'entrée ---------------------------------------- */}
      <section className="border-y border-trait bg-papier-creux">
        <div className="cadre py-20 lg:py-28">
          <div className="max-w-xl">
            <p className="etiquette text-encre-tenue">Par où commencer</p>
            <h2 className="mt-5 text-titre font-semibold text-balance">
              Nous ne vous demandons pas quelle prestation vous voulez.
            </h2>
            <p className="mt-4 text-encre-douce">
              Nous vous demandons ce qui vous manque. Le reste, c&apos;est notre travail.
            </p>
          </div>

          <ul className="mt-14 border-t border-trait-appuye">
            {besoins.map((besoin, index) => (
              <li key={besoin.cle}>
                <Link
                  href={`/besoins/${besoin.cle}`}
                  className="group flex items-baseline gap-5 border-b border-trait-appuye py-6 transition-colors hover:bg-papier md:gap-10 md:py-7"
                >
                  <span className="etiquette shrink-0 text-encre-tenue">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1">
                    <span className="block text-sous-titre font-medium">
                      {besoin.intitule}
                    </span>
                    <span className="mt-1 block text-sm text-encre-douce">
                      {besoin.exemples.join(" · ")}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className="shrink-0 text-encre-tenue transition-transform duration-300 ease-scene group-hover:translate-x-1 group-hover:text-encre"
                  >
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* --- Réalisations ---------------------------------------------------- */}
      {realisations.length > 0 && (
        <section className="cadre py-20 lg:py-28">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-lg">
              <p className="etiquette text-encre-tenue">Réalisations</p>
              <h2 className="mt-5 text-titre font-semibold text-balance">
                La preuve avant l&apos;argument.
              </h2>
            </div>
            <BoutonLien href="/realisations" ton="contour">
              Tout voir
            </BoutonLien>
          </div>

          <GrilleRealisations realisations={realisations} />
        </section>
      )}

      {/* --- L'abonnement, produit récurrent aujourd'hui invisible ------------ */}
      {abonnement && (
        <section className="cadre py-8">
          <div className="rounded-2xl bg-encre px-6 py-16 text-papier md:px-16 md:py-20">
            <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
              <div>
                <p className="etiquette text-papier/50">Le plus demandé</p>
                <h2 className="mt-5 text-titre font-semibold text-balance">
                  {abonnement.titre}
                </h2>
                <p className="mt-5 max-w-xl text-papier/70">{abonnement.resume}</p>
              </div>
              <div className="lg:text-right">
                <p className="text-titre font-semibold">
                  {abonnement.prix_min !== null
                    ? formaterFcfa(abonnement.prix_min)
                    : "Sur devis"}
                </p>
                {abonnement.unite_prix && (
                  <p className="mt-1 text-sm text-papier/60">{abonnement.unite_prix}</p>
                )}
                <BoutonLien
                  href={`/prestations/${abonnement.slug}`}
                  ton="nu"
                  className="mt-6 bg-papier text-encre hover:bg-papier/85"
                >
                  Ce que comprend l&apos;abonnement
                </BoutonLien>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* --- Formations ------------------------------------------------------ */}
      {formations.length > 0 && (
        <section className="cadre grid gap-10 py-20 lg:grid-cols-[1fr_1.2fr] lg:py-28">
          <div>
            <p className="etiquette text-encre-tenue">Formations</p>
            <h2 className="mt-5 text-titre font-semibold text-balance">
              Ou apprenez à le faire vous-même.
            </h2>
            <p className="mt-5 max-w-md text-encre-douce">
              {formationLaMoinsChere
                ? `Photoshop et créativité appliquée, à Cotonou, ${formaterAPartirDe(formationLaMoinsChere.prix).toLowerCase()}.`
                : "Photoshop et créativité appliquée, à Cotonou."}
            </p>
            <BoutonLien href="/formations" ton="contour" className="mt-8">
              Voir les sessions
            </BoutonLien>
          </div>

          <ul className="divide-y divide-trait border-y border-trait">
            {formations.slice(0, 4).map((formation) => (
              <li key={formation.id}>
                <Link
                  href="/formations"
                  className="flex items-baseline justify-between gap-6 py-5 transition-colors hover:text-encre-douce"
                >
                  <span className="font-medium">{formation.titre}</span>
                  <span className="etiquette shrink-0 text-encre-tenue">
                    {formation.duree_libelle ?? ""}
                    {formation.prix !== null ? ` · ${formaterFcfa(formation.prix)}` : ""}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* --- Témoignages ----------------------------------------------------- */}
      {temoignages.length > 0 && (
        <section className="border-y border-trait bg-papier-creux">
          <div className="cadre py-20 lg:py-28">
            <p className="etiquette text-encre-tenue">
              {site.avis.note} % de recommandations · {site.avis.nombre} avis
            </p>
            <div className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
              {temoignages.slice(0, 3).map((temoignage) => (
                <blockquote key={temoignage.id}>
                  <p className="text-sous-titre text-balance">« {temoignage.texte} »</p>
                  <footer className="mt-5 text-sm text-encre-douce">
                    {temoignage.auteur}
                    {temoignage.entreprise ? ` — ${temoignage.entreprise}` : ""}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* --- Appel final ----------------------------------------------------- */}
      <section className="cadre py-24 text-center lg:py-32">
        <h2 className="mx-auto max-w-3xl text-affiche font-semibold text-balance">
          Décrivez votre besoin en quatre questions.
        </h2>
        <p className="mx-auto mt-6 max-w-lg text-encre-douce">
          Vous saurez immédiatement quelle prestation correspond et dans quelle
          fourchette de prix vous vous situez. Sans engagement, sans rendez-vous.
        </p>
        <BoutonLien href="/devis" className="mt-10">
          Commencer
        </BoutonLien>
      </section>
    </>
  );
}
