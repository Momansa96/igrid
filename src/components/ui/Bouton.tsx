import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Ton = "plein" | "contour" | "nu" | "plein-clair" | "contour-clair";

/**
 * Les trois premiers tons supposent un fond papier. Les deux suivants sont leurs
 * équivalents sur fond sombre — couverture, bloc abonnement.
 *
 * Ils existent en tant que tons plutôt que comme classes ajoutées au cas par cas :
 * poser `bg-papier` par-dessus le `bg-transparent` d'un ton clair ne fonctionne pas
 * de façon fiable, Tailwind départageant deux utilitaires de même nature par leur
 * ordre dans la feuille générée et non par leur ordre dans l'attribut. Le bouton
 * pouvait donc rester transparent, et disparaître sur fond sombre.
 */
const tons: Record<Ton, string> = {
  plein:
    "bg-encre text-papier hover:bg-encre-douce border border-encre hover:border-encre-douce",
  contour:
    "bg-transparent text-encre border border-trait-appuye hover:border-encre hover:bg-papier-creux",
  nu: "bg-transparent text-encre border border-transparent hover:bg-papier-creux",
  "plein-clair":
    "bg-papier text-encre hover:bg-papier/85 border border-papier hover:border-papier/85",
  "contour-clair":
    "bg-transparent text-papier border border-papier/45 hover:border-papier hover:bg-papier/10",
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-40";

/** Version lien : navigation interne. */
export function BoutonLien({
  ton = "plein",
  className = "",
  children,
  ...reste
}: ComponentProps<typeof Link> & { ton?: Ton; children: ReactNode }) {
  return (
    <Link className={`${base} ${tons[ton]} ${className}`} {...reste}>
      {children}
    </Link>
  );
}

/** Version bouton : action réelle (envoi de formulaire, étape suivante). */
export function Bouton({
  ton = "plein",
  className = "",
  children,
  ...reste
}: ComponentProps<"button"> & { ton?: Ton; children: ReactNode }) {
  return (
    <button className={`${base} ${tons[ton]} ${className}`} {...reste}>
      {children}
    </button>
  );
}

/**
 * Lien sortant vers WhatsApp. Toujours en `rel="noopener"` : ces liens s'ouvrent
 * dans un nouvel onglet et sans lui la page cible garde une référence sur la nôtre.
 */
export function BoutonExterne({
  ton = "contour",
  className = "",
  children,
  ...reste
}: ComponentProps<"a"> & { ton?: Ton; children: ReactNode }) {
  return (
    <a
      target="_blank"
      rel="noopener noreferrer"
      className={`${base} ${tons[ton]} ${className}`}
      {...reste}
    >
      {children}
    </a>
  );
}
