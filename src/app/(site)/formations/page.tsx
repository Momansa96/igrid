import type { Metadata } from "next";
import Image from "next/image";
import { BoutonExterne, BoutonLien } from "@/components/ui/Bouton";
import { EnTetePage } from "@/components/EnTetePage";
import { lienWhatsApp, site } from "@/config/site";
import { listerFormations } from "@/services/contenus";
import { libellesNiveau } from "@/types/contenus";
import { formaterFcfa } from "@/utils/prix";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Formations",
  description:
    "Photoshop débutant et avancé, créativité appliquée. Sessions animées à Cotonou par IGRID.",
};

export default async function PageFormations() {
  const formations = await listerFormations();

  return (
    <>
      <EnTetePage
        etiquette="Formations"
        titre="Apprenez à produire vos visuels vous-même."
        chapo={`Sessions animées à ${site.ville} par les graphistes qui produisent au quotidien pour nos clients. Places limitées à chaque session.`}
      />

      <section className="cadre grid gap-12 pb-24 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <ul className="border-t border-trait">
          {formations.map((formation) => (
            <li
              key={formation.id}
              className="flex flex-wrap items-start justify-between gap-6 border-b border-trait py-8"
            >
              <div className="max-w-md">
                <p className="etiquette text-encre-tenue">
                  {libellesNiveau[formation.niveau]}
                  {formation.duree_libelle ? ` · ${formation.duree_libelle}` : ""}
                </p>
                <h2 className="mt-3 text-sous-titre font-medium">{formation.titre}</h2>
                <p className="mt-2 text-sm text-encre-douce">{formation.resume}</p>
                {formation.prerequis && (
                  <p className="mt-3 text-sm text-encre-tenue">
                    Prérequis : {formation.prerequis}
                  </p>
                )}
              </div>

              <div className="flex flex-col items-start gap-3 sm:items-end">
                <p className="text-sous-titre font-semibold">
                  {formation.prix !== null ? formaterFcfa(formation.prix) : "Sur devis"}
                </p>
                <BoutonExterne
                  href={lienWhatsApp(
                    `Bonjour IGRID, je souhaite m'inscrire à la formation « ${formation.titre} ». Quelles sont les prochaines dates ?`,
                  )}
                  ton="contour"
                  className="px-5 py-2.5"
                >
                  S&apos;inscrire par WhatsApp
                </BoutonExterne>
              </div>
            </li>
          ))}
        </ul>

        <aside className="lg:sticky lg:top-28">
          <div className="overflow-hidden rounded-xl bg-papier-creux">
            <Image
              src="/visuels/PS-3D.jpg"
              alt="Visuel de formation Photoshop conçu par IGRID"
              width={1181}
              height={1181}
              quality={90}
              sizes="(min-width: 1024px) 30vw, 100vw"
              className="h-auto w-full"
            />
          </div>
          <p className="mt-6 text-sm text-encre-douce">
            Vous préférez former votre équipe entière, dans vos locaux ? Nous
            construisons le programme à partir de ce que vous produisez déjà.
          </p>
          <BoutonLien href="/devis?besoin=monter-en-competence" className="mt-5 w-full">
            Demander un programme sur mesure
          </BoutonLien>
        </aside>
      </section>
    </>
  );
}
