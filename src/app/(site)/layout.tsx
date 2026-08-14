import { DonneesOrganisation } from "@/components/DonneesStructurees";
import { Entete } from "@/components/Entete";
import { PiedDePage } from "@/components/PiedDePage";

/**
 * Coquille du site vitrine. Le dashboard vit sous /admin et n'hérite volontairement
 * ni de l'en-tête ni du pied de page : ce sont deux produits distincts.
 */
export default function LayoutSite({ children }: LayoutProps<"/">) {
  return (
    <>
      {/* Posée ici et non dans le layout racine : /admin ne doit rien déclarer aux
          moteurs, il leur est interdit. */}
      <DonneesOrganisation />
      <Entete />
      <main className="flex-1">{children}</main>
      <PiedDePage />
    </>
  );
}
