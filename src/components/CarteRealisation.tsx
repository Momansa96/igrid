import Image from "next/image";
import Link from "next/link";
import { couvertureDe, libellesCategorie, type Realisation } from "@/types/contenus";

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
  return (
    <Link
      href={`/realisations/${realisation.slug}`}
      className="group block break-inside-avoid"
    >
      <div className="relative overflow-hidden rounded-lg bg-papier-creux">
        <Image
          src={couvertureDe(realisation)}
          alt={realisation.titre}
          width={1200}
          height={1200}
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
 */
export function GrilleRealisations({
  realisations,
  className = "",
}: {
  realisations: Realisation[];
  className?: string;
}) {
  return (
    <div className={`columns-1 gap-6 sm:columns-2 lg:columns-3 ${className}`}>
      {realisations.map((realisation, index) => (
        <div key={realisation.id} className="mb-6">
          <CarteRealisation realisation={realisation} priorite={index < 3} />
        </div>
      ))}
    </div>
  );
}
