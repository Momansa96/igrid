import type { Metadata } from "next";
import Image from "next/image";
import { BoutonLien } from "@/components/ui/Bouton";
import { DonneesFormations, FilDAriane } from "@/components/DonneesStructurees";
import { EnTetePage } from "@/components/EnTetePage";
import { ListeFormations } from "@/components/CarteFormation";
import { site } from "@/config/site";
import { listerFormations } from "@/services/contenus";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Formations Photoshop et création graphique à Cotonou",
  description:
    "Photoshop débutant et avancé, créativité appliquée. Sessions animées à Cotonou par IGRID.",
  alternates: { canonical: "/formations" },
  openGraph: {
    url: "/formations",
    title: "Formations Photoshop et création graphique — IGRID, Cotonou",
  },
};

export default async function PageFormations() {
  const formations = await listerFormations();

  return (
    <>
      <FilDAriane etapes={[{ nom: "Formations", chemin: "/formations" }]} />
      <DonneesFormations
        formations={formations.map((formation) => ({
          titre: formation.titre,
          resume: formation.resume,
          prix: formation.prix,
          dureeHeures: formation.duree_heures,
        }))}
      />

      <EnTetePage
        etiquette="Formations"
        titre="Apprenez à produire vos visuels vous-même."
        chapo={`Sessions animées à ${site.ville} par les graphistes qui produisent au quotidien pour nos clients. Places limitées à chaque session.`}
      />

      <section className="cadre grid gap-12 pb-24 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <ListeFormations formations={formations} />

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
