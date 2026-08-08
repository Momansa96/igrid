import { Entete } from "@/components/Entete";
import { PiedDePage } from "@/components/PiedDePage";
import { modeDemonstrationLocale } from "@/services/contenus";

/**
 * Coquille du site vitrine. Le dashboard vit sous /admin et n'hérite volontairement
 * ni de l'en-tête ni du pied de page : ce sont deux produits distincts.
 */
export default function LayoutSite({ children }: LayoutProps<"/">) {
  return (
    <>
      {/* Bandeau visible, et non un simple message de console : sans lui, on
          finirait par montrer au client un catalogue figé en croyant démontrer un
          site qui se met à jour depuis son tableau de bord. */}
      {modeDemonstrationLocale && (
        <p className="bg-encre px-4 py-2 text-center text-papier">
          <span className="etiquette">
            Données locales de démonstration — Supabase non configuré
          </span>
        </p>
      )}
      <Entete />
      <main className="flex-1">{children}</main>
      <PiedDePage />
    </>
  );
}
