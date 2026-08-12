import type { Metadata } from "next";
import { DemandeReinitialisation } from "@/components/admin/DemandeReinitialisation";
import { FormulaireConnexion } from "@/components/admin/FormulaireConnexion";
import { MarqueIgrid } from "@/components/ui/Logo";
import { destinationSure } from "@/utils/admin-navigation";

export const metadata: Metadata = { title: "Connexion" };

/**
 * Hors du groupe `(tableau)` : sa mise en page vérifie la session, et l'y placer
 * ferait garder la porte par la porte elle-même.
 */
export default async function PageConnexion(props: PageProps<"/admin/connexion">) {
  const { suite } = await props.searchParams;
  const destination = destinationSure(typeof suite === "string" ? suite : null);

  return (
    <main className="flex flex-1 items-center justify-center px-5 py-20">
      <div className="w-full max-w-sm">
        <MarqueIgrid />
        <h1 className="mt-8 text-sous-titre font-semibold tracking-[-0.02em]">
          Tableau de bord
        </h1>
        <p className="mt-2 mb-8 text-sm text-encre-douce">
          Réservé à l&apos;équipe IGRID.
        </p>

        <FormulaireConnexion suite={destination} />
        <DemandeReinitialisation />
      </div>
    </main>
  );
}
