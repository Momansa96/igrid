"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { besoins } from "@/config/besoins";
import { BoutonLien } from "@/components/ui/Bouton";
import { MarqueIgrid } from "@/components/ui/Logo";

const liens = [
  { href: "/realisations", intitule: "Réalisations" },
  { href: "/formations", intitule: "Formations" },
] as const;

export function Entete() {
  const chemin = usePathname();
  const [defile, setDefile] = useState(false);
  const [panneauBesoins, setPanneauBesoins] = useState(false);
  const [menuMobile, setMenuMobile] = useState(false);
  /** Chemin pour lequel les panneaux ci-dessus ont été ouverts. Voir plus bas. */
  const [cheminAffiche, setCheminAffiche] = useState(chemin);

  // L'en-tête prend un fond, un flou et une bordure dès qu'on quitte le haut de la
  // page : c'est ce qui le détache du contenu qui défile dessous.
  //
  // Il ne se superpose à RIEN. Un commentaire affirmait ici qu'il était « posé en
  // transparence sur le hero » et qu'il reprenait un fond pour que ses liens restent
  // lisibles sur les visuels clairs — c'était faux depuis toujours : il est `sticky`
  // et rendu avant `<main>`, donc il occupe sa place dans le flux et la couverture
  // commence en dessous. En haut de page, sa transparence ne laisse voir que le fond
  // papier du site. Ne pas rétablir cette explication : elle décrivait une mise en
  // page qui n'a jamais existé, et faisait croire à une contrainte de contraste
  // inexistante.
  useEffect(() => {
    const surDefilement = () => setDefile(window.scrollY > 24);
    surDefilement();
    window.addEventListener("scroll", surDefilement, { passive: true });
    return () => window.removeEventListener("scroll", surDefilement);
  }, []);

  // Referme les panneaux quand on change de page, sinon le menu mobile reste ouvert
  // par-dessus la page d'arrivée après un clic.
  //
  // Ajustement pendant le rendu plutôt qu'un effet : un effet ne s'exécute qu'APRÈS
  // la peinture, si bien que la page d'arrivée s'affichait une image durant sous le
  // menu encore ouvert, avant de le voir disparaître. React reconnaît ce motif — un
  // `setState` pendant le rendu du même composant relance le rendu immédiatement,
  // sans rien peindre entre les deux.
  if (chemin !== cheminAffiche) {
    setCheminAffiche(chemin);
    setMenuMobile(false);
    setPanneauBesoins(false);
  }

  useEffect(() => {
    document.body.style.overflow = menuMobile ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuMobile]);

  return (
    <header
      // Le menu mobile ouvert exige un fond OPAQUE et surtout SANS backdrop-filter :
      // un backdrop-filter non nul fait de l'en-tête le bloc conteneur de ses
      // descendants « fixed ». Le panneau ci-dessous, en top-20 bottom-0, se cale
      // alors sur les 80 px de l'en-tête au lieu de la fenêtre — hauteur calculée
      // zéro, menu vide à l'écran alors que ses liens sont bien dans le DOM.
      // Ne pas refusionner ces deux branches : le flou n'a rien à flouter derrière
      // un menu plein écran, et le rétablir remet la panne.
      className={`sticky top-0 z-50 transition-colors duration-300 ${
        menuMobile
          ? "bg-papier"
          : defile || panneauBesoins
            ? "bg-papier/95 backdrop-blur-md"
            : "bg-transparent"
      }`}
      onMouseLeave={() => setPanneauBesoins(false)}
    >
      <div
        className={`cadre flex h-20 items-center justify-between border-b transition-colors duration-300 ${
          defile || panneauBesoins ? "border-trait" : "border-transparent"
        }`}
      >
        <Link href="/" aria-label="IGRID, accueil">
          <MarqueIgrid />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <button
            type="button"
            aria-expanded={panneauBesoins}
            onClick={() => setPanneauBesoins((ouvert) => !ouvert)}
            onMouseEnter={() => setPanneauBesoins(true)}
            className="rounded-full px-4 py-2 text-sm font-medium transition-colors hover:bg-papier-creux"
          >
            Vos besoins
          </button>

          {liens.map((lien) => (
            <Link
              key={lien.href}
              href={lien.href}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors hover:bg-papier-creux ${
                chemin.startsWith(lien.href) ? "text-encre" : "text-encre-douce"
              }`}
            >
              {lien.intitule}
            </Link>
          ))}

          <BoutonLien href="/devis" className="ml-3 px-5 py-2.5">
            Demander un devis
          </BoutonLien>
        </nav>

        <button
          type="button"
          aria-expanded={menuMobile}
          aria-label={menuMobile ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => setMenuMobile((ouvert) => !ouvert)}
          className="flex h-10 w-10 items-center justify-center md:hidden"
        >
          <span className="relative block h-3 w-6">
            <span
              className={`absolute left-0 block h-px w-6 bg-encre transition-transform duration-300 ${
                menuMobile ? "top-1.5 rotate-45" : "top-0"
              }`}
            />
            <span
              className={`absolute left-0 block h-px w-6 bg-encre transition-transform duration-300 ${
                menuMobile ? "top-1.5 -rotate-45" : "top-3"
              }`}
            />
          </span>
        </button>
      </div>

      {panneauBesoins && (
        <div className="hidden border-b border-trait bg-papier md:block">
          <div className="cadre grid grid-cols-2 gap-x-10 gap-y-1 py-8 lg:grid-cols-3">
            <p className="etiquette col-span-full mb-3 text-encre-tenue">
              Par où commencer
            </p>
            {besoins.map((besoin, index) => (
              <Link
                key={besoin.cle}
                href={`/besoins/${besoin.cle}`}
                className="group flex gap-4 rounded-lg px-3 py-3 transition-colors hover:bg-papier-creux"
              >
                <span className="etiquette pt-1.5 text-encre-tenue">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>
                  <span className="block font-medium">{besoin.intitule}</span>
                  <span className="mt-0.5 block text-sm text-encre-douce">
                    {besoin.precision}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {menuMobile && (
        <div className="fixed inset-x-0 top-20 bottom-0 overflow-y-auto bg-papier md:hidden">
          <div className="cadre flex flex-col gap-8 py-8">
            <div>
              <p className="etiquette mb-4 text-encre-tenue">Par où commencer</p>
              <ul className="flex flex-col">
                {besoins.map((besoin) => (
                  <li key={besoin.cle} className="border-b border-trait">
                    <Link
                      href={`/besoins/${besoin.cle}`}
                      className="block py-4 text-lg tracking-[-0.02em]"
                    >
                      {besoin.intitule}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <ul className="flex flex-col">
              {liens.map((lien) => (
                <li key={lien.href} className="border-b border-trait">
                  <Link href={lien.href} className="block py-4 text-lg tracking-[-0.02em]">
                    {lien.intitule}
                  </Link>
                </li>
              ))}
            </ul>

            <BoutonLien href="/devis" className="w-full">
              Demander un devis
            </BoutonLien>
          </div>
        </div>
      )}
    </header>
  );
}
