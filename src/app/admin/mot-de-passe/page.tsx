import type { Metadata } from "next";
import { FormulaireMotDePasse } from "@/components/admin/FormulaireMotDePasse";
import { MarqueIgrid } from "@/components/ui/Logo";

export const metadata: Metadata = { title: "Nouveau mot de passe" };

/**
 * Hors du groupe `(tableau)`, comme la connexion : la coquille du tableau de bord
 * exige d'être administrateur, alors que changer son propre mot de passe ne le
 * demande pas — et le porteur du lien n'a de toute façon pas encore de session au
 * moment où la page s'ouvre.
 */
export default function PageMotDePasse() {
  return (
    <main className="flex flex-1 items-center justify-center px-5 py-20">
      <div className="w-full max-w-sm">
        <MarqueIgrid />
        <h1 className="mt-8 text-sous-titre font-semibold tracking-[-0.02em]">
          Nouveau mot de passe
        </h1>
        <p className="mt-2 mb-8 text-sm text-encre-douce">
          Choisissez le mot de passe du compte administrateur.
        </p>

        <FormulaireMotDePasse />
      </div>
    </main>
  );
}
