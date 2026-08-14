import type { Metadata } from "next";
import Link from "next/link";
import { EnTetePage } from "@/components/EnTetePage";
import { GrilleRealisations } from "@/components/CarteRealisation";
import { listerRealisations } from "@/services/contenus";
import { libellesCategorie, type CategorieRealisation } from "@/types/contenus";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Réalisations — portfolio d'une agence de Cotonou",
  description:
    "Affichage, identité, packaging, supports imprimés et interfaces conçus par IGRID à Cotonou.",
  // Canonique fixe, y compris sur `?categorie=` : les sept filtres montrent des
  // sous-ensembles du même portfolio. Les laisser se canoniser eux-mêmes ferait
  // concourir huit pages quasi identiques, dont sept diluent la première.
  alternates: { canonical: "/realisations" },
  openGraph: {
    url: "/realisations",
    title: "Réalisations — IGRID, Cotonou",
  },
};

const categories = Object.keys(libellesCategorie) as CategorieRealisation[];

export default async function PageRealisations(props: PageProps<"/realisations">) {
  const { categorie } = await props.searchParams;
  // searchParams peut rendre un tableau si le paramètre est répété dans l'URL.
  const valeur = Array.isArray(categorie) ? categorie[0] : categorie;
  const filtre = categories.includes(valeur as CategorieRealisation)
    ? (valeur as CategorieRealisation)
    : undefined;

  const realisations = await listerRealisations({ categorie: filtre });

  return (
    <>
      <EnTetePage
        etiquette="Réalisations"
        titre="La preuve avant l'argument."
        chapo="Chaque pièce a été produite pour un client réel, avec ses contraintes de budget, de délai et d'impression."
      >
        <nav aria-label="Filtrer par type">
          <ul className="flex flex-wrap gap-2">
            <li>
              <Lien actif={!filtre} href="/realisations">
                Tout
              </Lien>
            </li>
            {categories.map((cle) => (
              <li key={cle}>
                <Lien actif={filtre === cle} href={`/realisations?categorie=${cle}`}>
                  {libellesCategorie[cle]}
                </Lien>
              </li>
            ))}
          </ul>
        </nav>
      </EnTetePage>

      {/* Seule grille du site qui ouvre sa page : ailleurs elle vient après une
          couverture ou en bas d'une fiche, hors de l'écran initial, et rien n'y
          mérite d'être préchargé. */}
      <section className="cadre pb-24">
        {realisations.length > 0 ? (
          <GrilleRealisations realisations={realisations} premiereVisible />
        ) : (
          <p className="max-w-lg text-encre-douce">
            Aucune réalisation publiée dans cette catégorie pour le moment.
          </p>
        )}
      </section>
    </>
  );
}

function Lien({
  href,
  actif,
  children,
}: {
  href: string;
  actif: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={actif ? "page" : undefined}
      // `scroll={false}` : changer de filtre ne doit pas renvoyer en haut de page,
      // sinon on perd de vue la grille qu'on vient de filtrer.
      scroll={false}
      className={`inline-block rounded-full border px-4 py-2 text-sm transition-colors ${
        actif
          ? "border-encre bg-encre text-papier"
          : "border-trait hover:border-encre hover:bg-papier-creux"
      }`}
    >
      {children}
    </Link>
  );
}
