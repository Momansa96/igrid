import Link from "next/link";
import type { Prestation } from "@/types/contenus";
import { formaterFourchette } from "@/utils/prix";

/**
 * Carte de prestation avec sa fourchette de prix.
 *
 * Le prix est affiché dès la liste, et non réservé à la fiche : c'est le seul
 * moyen qu'un visiteur se situe avant de demander un devis. Quand IGRID ne publie
 * pas de tarif, on écrit « Sur devis » — jamais un montant approché.
 */
export function CartePrestation({ prestation }: { prestation: Prestation }) {
  return (
    <Link
      href={`/prestations/${prestation.slug}`}
      className="group flex flex-col justify-between rounded-xl border border-trait bg-papier p-6 transition-colors hover:border-trait-appuye hover:bg-papier-creux"
    >
      <div>
        <h3 className="text-sous-titre font-medium">{prestation.titre}</h3>
        <p className="mt-3 text-sm text-encre-douce">{prestation.resume}</p>
      </div>

      <div className="mt-8 flex items-baseline justify-between gap-4 border-t border-trait pt-4">
        <span className="font-medium">
          {formaterFourchette(prestation.prix_min, prestation.prix_max, prestation.unite_prix)}
        </span>
        <span
          aria-hidden
          className="text-encre-tenue transition-transform duration-300 ease-scene group-hover:translate-x-1 group-hover:text-encre"
        >
          →
        </span>
      </div>
    </Link>
  );
}
