/**
 * Marque IGRID : cercle extérieur, cercle intérieur haut, hampe descendante.
 *
 * Les proportions ne sont plus estimées à l'œil : elles sont MESURÉES sur
 * public/visuels/logo.jpg, seuillé puis parcouru ligne à ligne. La marque n'étant
 * faite que de cercles et d'une barre, sa géométrie est entièrement déterminée par
 * ces relevés — une reconstruction mesurée vaut donc le vectoriel d'origine, ce
 * qu'un redessin approximatif ne permettait pas.
 *
 * Relevés sur l'image de 1378 px, ramenés au cadre de 48 (facteur 48/688) :
 *   cercle extérieur  rayon axial 327 px   → 22,81
 *   cercle intérieur  rayon axial 131,5 px →  9,17, centre 45 px plus haut → cy 20,86
 *   trait des cercles 34 px                →  2,37
 *   hampe             29 px                →  2,02
 *
 * La hampe est volontairement PLUS FINE que les cercles : 29 px contre 34, mesuré
 * constant sur cinq hauteurs. Les uniformiser épaissirait la marque et changerait
 * son équilibre.
 *
 * La marque touche exactement les bords du cadre : c'est sa proportion réelle, pas
 * un oubli de marge. Ne pas réduire le rayon pour « faire de la place ».
 */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className} stroke="currentColor">
      <circle cx="24" cy="24" r="22.81" strokeWidth={2.37} />
      <circle cx="24" cy="20.86" r="9.17" strokeWidth={2.37} />
      {/* Du centre du trait du cercle intérieur à celui du cercle extérieur : les
          deux traits recouvrent les extrémités, d'où des bouts droits et non ronds. */}
      <path d="M24 30.03V46.82" strokeWidth={2.02} />
    </svg>
  );
}

export function MarqueIgrid({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Logo className="h-6 w-6" />
      <span className="text-lg font-semibold tracking-[-0.03em]">IGRID</span>
    </span>
  );
}
