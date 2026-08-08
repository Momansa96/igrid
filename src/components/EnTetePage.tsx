import type { ReactNode } from "react";

/**
 * Bandeau d'ouverture commun aux pages intérieures. Sans lui, chaque page
 * réinventerait ses marges hautes et le site perdrait son rythme vertical.
 */
export function EnTetePage({
  etiquette,
  titre,
  chapo,
  children,
}: {
  etiquette: string;
  titre: string;
  chapo?: string;
  /** Actions ou filtres posés sous le chapô. */
  children?: ReactNode;
}) {
  return (
    <header className="cadre pt-12 pb-14 lg:pt-20 lg:pb-20">
      <p className="etiquette text-encre-tenue">{etiquette}</p>
      <h1 className="mt-6 max-w-4xl text-titre font-semibold text-balance">{titre}</h1>
      {chapo && <p className="mt-5 max-w-2xl text-sous-titre text-encre-douce">{chapo}</p>}
      {children && <div className="mt-10">{children}</div>}
    </header>
  );
}
