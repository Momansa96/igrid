/**
 * Marque IGRID : cercle, disque haut, hampe descendante.
 *
 * Redessiné d'après la photo de profil Facebook, qui est la seule source en
 * définition correcte disponible aujourd'hui. À REMPLACER par le vectoriel
 * d'origine dès qu'IGRID le fournit — les proportions sont approchées à l'œil, et
 * un logo approché est un logo faux.
 */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
      stroke="currentColor"
      strokeWidth={2.4}
    >
      <circle cx="24" cy="24" r="22" />
      <circle cx="24" cy="18.5" r="6.5" />
      <path d="M24 25v21" strokeLinecap="round" />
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
