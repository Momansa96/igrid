import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Ton = "plein" | "contour" | "nu";

const tons: Record<Ton, string> = {
  plein:
    "bg-encre text-papier hover:bg-encre-douce border border-encre hover:border-encre-douce",
  contour:
    "bg-transparent text-encre border border-trait-appuye hover:border-encre hover:bg-papier-creux",
  nu: "bg-transparent text-encre border border-transparent hover:bg-papier-creux",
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
