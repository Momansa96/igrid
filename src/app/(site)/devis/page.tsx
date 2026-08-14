import type { Metadata } from "next";
import { estCleBesoin, type CleBesoin } from "@/config/besoins";
import { lienWhatsApp, site } from "@/config/site";
import { Configurateur } from "@/components/devis/Configurateur";

export const metadata: Metadata = {
  title: "Demander un devis",
  description:
    "Quatre questions pour situer votre besoin et sa fourchette de prix, avant même le premier échange.",
  // Canonique nue : `?besoin=` et `?prestation=` ne font que préremplir le
  // formulaire. Ce sont des états de saisie, pas des pages distinctes.
  alternates: { canonical: "/devis" },
  openGraph: { url: "/devis", title: "Demander un devis — IGRID, Cotonou" },
};

function premier(valeur: string | string[] | undefined): string | null {
  if (Array.isArray(valeur)) return valeur[0] ?? null;
  return valeur ?? null;
}

export default async function PageDevis(props: PageProps<"/devis">) {
  const parametres = await props.searchParams;

  const besoinBrut = premier(parametres.besoin);
  const besoinInitial: CleBesoin | null =
    besoinBrut && estCleBesoin(besoinBrut) ? besoinBrut : null;

  return (
    <div className="cadre grid gap-16 pt-12 pb-24 lg:grid-cols-[1.5fr_1fr] lg:gap-24 lg:pt-20">
      <div>
        <p className="etiquette text-encre-tenue">Demande de devis</p>
        <h1 className="mt-6 max-w-2xl text-titre font-semibold text-balance">
          Quatre questions, et vous savez où vous en êtes.
        </h1>
        <p className="mt-5 max-w-xl text-encre-douce">
          Pas de formulaire de brief à rallonge. Juste ce qu&apos;il nous faut pour
          arriver préparés au premier échange.
        </p>

        <div className="mt-14">
          <Configurateur
            besoinInitial={besoinInitial}
            prestationInitiale={premier(parametres.prestation)}
          />
        </div>
      </div>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-xl border border-trait p-6">
          <p className="etiquette text-encre-tenue">Vous préférez parler</p>
          <p className="mt-4 text-sous-titre">{site.telephone}</p>
          <a
            href={lienWhatsApp("Bonjour IGRID, j'aimerais discuter d'un projet.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block text-sm underline underline-offset-4 hover:text-encre-douce"
          >
            Ouvrir WhatsApp
          </a>
          <p className="mt-6 border-t border-trait pt-6 text-sm text-encre-douce">
            {site.adresse}
          </p>
        </div>
      </aside>
    </div>
  );
}
