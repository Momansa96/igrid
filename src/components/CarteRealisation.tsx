import Image from "next/image";
import Link from "next/link";
import { couvertureDe, libellesCategorie, type Realisation } from "@/types/contenus";
import { dimensionsDe } from "@/utils/visuels";

/**
 * Tuile de réalisation.
 *
 * Le format de l'image n'est pas imposé : IGRID produit du carré (post), du portrait
 * (affiche, roll-up) et du paysage (interface). Forcer un ratio unique recadrerait
 * la moitié de leurs travaux — inacceptable pour un site qui vend leur cadrage.
 * On fige donc la largeur de colonne et on laisse la hauteur suivre l'image.
 */
export function CarteRealisation({
  realisation,
  priorite = false,
}: {
  realisation: Realisation;
  /** Vrai pour les tuiles visibles sans défilement, afin de ne pas retarder le LCP. */
  priorite?: boolean;
}) {
  const couverture = couvertureDe(realisation);
  // Dimensions réelles et non 1200 × 1200 : c'est ce couple qui fixe la place réservée
  // avant le chargement. Un carré annoncé pour une image en paysage faisait sauter la
  // tuile à l'affichage, et décalait tout ce qui la suivait dans sa colonne.
  const { largeur, hauteur } = dimensionsDe(couverture);

  return (
    <Link
      href={`/realisations/${realisation.slug}`}
      className="group block break-inside-avoid"
    >
      <div className="relative overflow-hidden rounded-lg bg-papier-creux">
        <Image
          src={couverture}
          alt={realisation.titre}
          width={largeur}
          height={hauteur}
          quality={90}
          priority={priorite}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="h-auto w-full transition-transform duration-700 ease-scene group-hover:scale-[1.03]"
        />
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-4">
        <div>
          <h3 className="font-medium tracking-[-0.02em]">{realisation.titre}</h3>
          {realisation.client && (
            <p className="mt-0.5 text-sm text-encre-douce">{realisation.client}</p>
          )}
        </div>
        <p className="etiquette shrink-0 text-encre-tenue">
          {libellesCategorie[realisation.categorie]}
          {realisation.annee ? ` · ${realisation.annee}` : ""}
        </p>
      </div>
    </Link>
  );
}

/**
 * Grille en colonnes de type maçonnerie. `columns` plutôt que `grid` : c'est la
 * seule mise en page CSS qui accepte des hauteurs libres sans laisser de trous, et
 * elle ne demande aucun JavaScript.
 *
 * Conséquence assumée : le multi-colonnes remplit la colonne 1 de haut en bas avant
 * d'entamer la 2. Sur trois colonnes, la première LIGNE visible n'est donc pas
 * 1-2-3 mais le premier élément de chaque colonne, et le découpage dépend des
 * hauteurs d'images, que le navigateur équilibre lui-même. L'ordre défini dans
 * l'admin se lit en colonnes, pas en lignes. Y remédier demanderait soit de figer un
 * ratio — ce que la tuile refuse plus haut, et pour une bonne raison —, soit de
 * répartir les colonnes en JavaScript, soit de dupliquer le balisage par point de
 * rupture. Aucun ne vaut son prix ici, mais le savoir évite de croire l'ordre trahi
 * par accident.
 */
export function GrilleRealisations({
  realisations,
  className = "",
  premiereVisible = false,
}: {
  realisations: Realisation[];
  className?: string;
  /**
   * Vrai quand la grille ouvre la page, donc que sa première tuile est dans l'écran
   * initial. Le préchargement se limite à celle-là : c'est la seule dont la position
   * soit connue d'avance — en haut de la colonne 1. Les têtes des colonnes 2 et 3
   * dépendent de l'équilibrage du navigateur, et les préchargeaient auparavant à
   * l'aveugle par `index < 3`, ce qui poussait en priorité une tuile souvent située
   * sous la ligne de flottaison pendant qu'une tuile réellement visible attendait.
   */
  premiereVisible?: boolean;
}) {
  return (
    <div className={`columns-1 gap-6 sm:columns-2 lg:columns-3 ${className}`}>
      {realisations.map((realisation, index) => (
        <div key={realisation.id} className="mb-6">
          <CarteRealisation
            realisation={realisation}
            priorite={premiereVisible && index === 0}
          />
        </div>
      ))}
    </div>
  );
}
