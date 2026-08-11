import { BoutonExterne } from "@/components/ui/Bouton";
import { lienWhatsApp } from "@/config/site";
import { libellesNiveau, type Formation } from "@/types/contenus";
import { formaterFcfa } from "@/utils/prix";

/**
 * Ligne de formation, partagée par /formations et les pages de besoin.
 *
 * Le prix et le bouton d'inscription restent solidaires du titre : une formation
 * présentée sans moyen de s'y inscrire renvoie le visiteur au formulaire de devis,
 * alors qu'IGRID prend ces inscriptions par WhatsApp.
 */
export function CarteFormation({
  formation,
  /**
   * Le niveau de titre dépend du contexte : sur /formations la liste suit
   * directement le h1, sur une page de besoin elle est sous un h2 de section.
   * Le figer produirait un saut de niveau d'un côté ou de l'autre.
   */
  niveauTitre: Titre = "h2",
}: {
  formation: Formation;
  niveauTitre?: "h2" | "h3";
}) {
  return (
    <li className="flex flex-wrap items-start justify-between gap-6 border-b border-trait py-8">
      <div className="max-w-md">
        <p className="etiquette text-encre-tenue">
          {libellesNiveau[formation.niveau]}
          {formation.duree_libelle ? ` · ${formation.duree_libelle}` : ""}
        </p>
        <Titre className="mt-3 text-sous-titre font-medium">{formation.titre}</Titre>
        <p className="mt-2 text-sm text-encre-douce">{formation.resume}</p>
        {/* Le programme distingue un cursus d'un module : il n'était affiché nulle
            part, si bien que la formation longue se lisait comme une session de
            vingt heures. C'est sa présence, et non une catégorie en base, qui
            décide du traitement — renseigner un programme suffit à promouvoir une
            formation. */}
        {formation.programme && (
          <p className="mt-4 text-sm text-encre-douce">{formation.programme}</p>
        )}
        {formation.prerequis && (
          <p className="mt-3 text-sm text-encre-tenue">Prérequis : {formation.prerequis}</p>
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
  );
}

export function ListeFormations({
  formations,
  niveauTitre,
  className = "",
}: {
  formations: Formation[];
  niveauTitre?: "h2" | "h3";
  className?: string;
}) {
  return (
    <ul className={`border-t border-trait ${className}`}>
      {formations.map((formation) => (
        <CarteFormation
          key={formation.id}
          formation={formation}
          niveauTitre={niveauTitre}
        />
      ))}
    </ul>
  );
}
