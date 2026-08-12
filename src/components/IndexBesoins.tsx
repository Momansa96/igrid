"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { besoins } from "@/config/besoins";

/**
 * Les sept portes d'entrée, en index d'agence : la liste à gauche, le travail
 * correspondant à droite au survol.
 *
 * La liste reste une liste. En faire une grille de sept vignettes aurait posé une
 * seconde galerie juste au-dessus de celle des réalisations — le visiteur cesse
 * alors de distinguer « choisissez ce qui vous manque » de « regardez ce qu'on
 * fait », et cette section perd sa fonction, qui est de naviguer.
 *
 * Le panneau n'existe qu'au-delà de `lg` ET sur un appareil capable de survol :
 * ce qui se joue au survol ne doit rien coûter à un téléphone, et le public est
 * majoritairement sur mobile en données payantes. Le montage est conditionné en
 * JavaScript plutôt que masqué en CSS parce qu'un `display: none` ne garantit pas
 * l'absence de téléchargement des images de façon identique partout : ici, le
 * balisage rendu au serveur ne contient aucune de ces sept images, et sur mobile
 * il n'en contiendra jamais.
 */
export function IndexBesoins() {
  const [survole, setSurvole] = useState<number | null>(null);
  const [avecPanneau, setAvecPanneau] = useState(false);

  useEffect(() => {
    const requete = window.matchMedia("(min-width: 64rem) and (hover: hover)");
    const appliquer = () => setAvecPanneau(requete.matches);
    appliquer();
    requete.addEventListener("change", appliquer);
    return () => requete.removeEventListener("change", appliquer);
  }, []);

  const actif = survole ?? 0;

  return (
    <div className="mt-14 grid gap-14 lg:grid-cols-[1fr_22rem] lg:gap-16">
      <ul className="border-t border-trait-appuye" onMouseLeave={() => setSurvole(null)}>
        {besoins.map((besoin, index) => {
          // Éteindre les autres lignes quand une est survolée : c'est ce qui fait
          // lire l'ensemble comme un index et non comme un menu. Sans survol,
          // `survole` vaut null et toutes les lignes sont à leur valeur normale —
          // au doigt, rien ne s'éteint jamais.
          const eteinte = survole !== null && survole !== index;

          return (
            <li key={besoin.cle}>
              <Link
                href={`/besoins/${besoin.cle}`}
                onMouseEnter={() => setSurvole(index)}
                onFocus={() => setSurvole(index)}
                onBlur={() => setSurvole(null)}
                className={`group flex items-baseline gap-5 border-b border-trait-appuye py-6 transition-opacity duration-300 ease-scene md:gap-10 md:py-8 ${
                  eteinte ? "opacity-45" : "opacity-100"
                }`}
              >
                <span className="etiquette shrink-0 text-encre-tenue transition-colors duration-300 group-hover:text-encre">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="flex-1 transition-transform duration-500 ease-scene group-hover:translate-x-2">
                  <span className="block text-sous-titre font-medium">{besoin.intitule}</span>
                  <span className="mt-1.5 block text-sm text-encre-douce">
                    {besoin.exemples.join(" · ")}
                  </span>
                </span>
                <span
                  aria-hidden
                  className="shrink-0 text-encre-tenue transition-transform duration-300 ease-scene group-hover:translate-x-1 group-hover:text-encre"
                >
                  →
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Décoratif : chaque visuel ne fait qu'illustrer le lien voisin, dont le
          texte dit déjà tout. Annoncé, il ferait entendre deux fois la même chose
          à qui navigue au lecteur d'écran — d'où aria-hidden et l'alternative vide. */}
      {/* Deux niveaux, et non un seul : `sticky` ne parcourt que la hauteur de sa
          cellule. Posé sur la cellule elle-même, il n'aurait aucune course — la
          cellule fait exactement la taille de son contenu. C'est la cellule qui
          s'étire sur la hauteur de la liste, et le panneau qui glisse dedans. */}
      {avecPanneau && (
        <div aria-hidden>
          <div className="sticky top-28">
            <div className="relative aspect-square overflow-hidden rounded-xl bg-papier">
              {besoins.map((besoin, index) => (
                <Image
                  key={besoin.cle}
                  src={besoin.illustration}
                  alt=""
                  fill
                  quality={85}
                  sizes="22rem"
                  className={`object-cover transition-opacity duration-500 ease-scene ${
                    index === actif ? "opacity-100" : "opacity-0"
                  }`}
                />
              ))}
            </div>
            {/* La précision du besoin n'était affichée nulle part sur l'accueil,
                alors qu'elle existe depuis toujours dans la configuration. Elle
                donne au panneau autre chose qu'une image à regarder. */}
            <p className="mt-5 text-sm text-encre-douce">{besoins[actif].precision}</p>
          </div>
        </div>
      )}
    </div>
  );
}
