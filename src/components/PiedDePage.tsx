import Link from "next/link";
import { besoins } from "@/config/besoins";
import { site, lienWhatsApp } from "@/config/site";
import { Logo } from "@/components/ui/Logo";

const secondaires = [
  { href: "/realisations", intitule: "Réalisations" },
  { href: "/prestations", intitule: "Prestations" },
  { href: "/formations", intitule: "Formations" },
  { href: "/articles", intitule: "Articles" },
  { href: "/devis", intitule: "Demander un devis" },
] as const;

export function PiedDePage() {
  return (
    <footer className="mt-32 border-t border-trait bg-papier-creux">
      <div className="cadre grid gap-12 py-16 md:grid-cols-[1.2fr_1fr_1fr] md:py-20">
        <div>
          <Logo className="h-9 w-9" />
          <p className="mt-6 max-w-xs text-sous-titre text-encre">
            Nous fabriquons ce qui rend une marque reconnaissable dans la rue, en
            rayon et sur un écran.
          </p>
          <address className="mt-8 space-y-1 text-sm not-italic text-encre-douce">
            <p>{site.adresse}</p>
            <p>
              <a href={`tel:${site.telephone.replace(/\s/g, "")}`} className="hover:text-encre">
                {site.telephone}
              </a>
            </p>
          </address>
          <div className="mt-6 flex gap-4 text-sm">
            <a
              href={lienWhatsApp("Bonjour IGRID, je vous écris depuis votre site.")}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-encre-douce"
            >
              WhatsApp
            </a>
            <a
              href={site.reseaux.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-encre-douce"
            >
              Instagram
            </a>
            <a
              href={site.reseaux.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-encre-douce"
            >
              Facebook
            </a>
          </div>
        </div>

        <nav aria-label="Vos besoins">
          <p className="etiquette text-encre-tenue">Vos besoins</p>
          <ul className="mt-5 space-y-2.5 text-sm text-encre-douce">
            {besoins.map((besoin) => (
              <li key={besoin.cle}>
                <Link href={`/besoins/${besoin.cle}`} className="hover:text-encre">
                  {besoin.intitule}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Le site">
          <p className="etiquette text-encre-tenue">Le site</p>
          <ul className="mt-5 space-y-2.5 text-sm text-encre-douce">
            {secondaires.map((lien) => (
              <li key={lien.href}>
                <Link href={lien.href} className="hover:text-encre">
                  {lien.intitule}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="cadre flex flex-col gap-2 border-t border-trait py-6 text-encre-tenue sm:flex-row sm:items-center sm:justify-between">
        <p className="etiquette">
          © {new Date().getFullYear()} {site.nom} — {site.ville}
        </p>
        <p className="etiquette">{site.baseline}</p>
      </div>
    </footer>
  );
}
