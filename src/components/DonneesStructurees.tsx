import { site, urlSite } from "@/config/site";

/**
 * Données structurées schema.org.
 *
 * Ce que le HTML dit à l'œil, ceci le dit aux moteurs : que le site appartient à une
 * agence identifiée, située à Cotonou, joignable à un numéro. C'est ce qui distingue
 * un résultat enrichi — nom, adresse, téléphone, note — d'une ligne bleue anonyme,
 * et c'est ce qui manque le plus cruellement à une agence locale.
 *
 * Rien n'y est affirmé qui ne soit visible sur la page : Google traite comme
 * trompeuse une donnée structurée qui décrit autre chose que le contenu rendu, et
 * la sanction porte sur tout le domaine, pas sur la page fautive.
 */

/** `<` échappé : sans ça, un titre contenant `</script>` refermerait la balise. */
function BaliseJsonLd({ donnees }: { donnees: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(donnees).replaceAll("<", "\\u003c"),
      }}
    />
  );
}

/** Identifiant stable de l'agence, référencé par les autres nœuds. */
export const idOrganisation = `${urlSite}/#organisation`;

/**
 * L'agence elle-même. Posée une seule fois, dans la coquille du site vitrine.
 *
 * `ProfessionalService` plutôt que `Organization` : c'est le type qui porte adresse
 * et téléphone, donc celui qui peut produire une fiche locale. La note Facebook
 * n'y figure pas — un `aggregateRating` que le site affiche lui-même sur sa propre
 * organisation est ignoré par Google au mieux, pénalisé au pire.
 */
export function DonneesOrganisation() {
  return (
    <BaliseJsonLd
      donnees={{
        "@context": "https://schema.org",
        "@type": "ProfessionalService",
        "@id": idOrganisation,
        name: site.nom,
        alternateName: `${site.nom} ${site.baseline}`,
        description: site.metier,
        url: urlSite,
        logo: `${urlSite}/visuels/logo.jpg`,
        image: `${urlSite}/visuels/igrid-banniere-equipe.jpg`,
        telephone: site.telephone,
        address: {
          "@type": "PostalAddress",
          streetAddress: site.adressePostale.rue,
          postOfficeBoxNumber: site.adressePostale.boitePostale,
          addressLocality: site.adressePostale.ville,
          addressCountry: site.adressePostale.pays,
        },
        areaServed: { "@type": "Country", name: "Bénin" },
        sameAs: [site.reseaux.facebook, site.reseaux.instagram],
        // Le devis est la seule action que le site propose vraiment de faire.
        potentialAction: {
          "@type": "Action",
          name: "Demander un devis",
          target: `${urlSite}/devis`,
        },
      }}
    />
  );
}

/**
 * Fil d'Ariane. Sert l'affichage du chemin sous le titre dans les résultats, à la
 * place de l'URL brute — un gain de lisibilité sur les URL à deux niveaux du site.
 *
 * L'accueil est ajouté ici et non par l'appelant : l'oublier une fois casserait le
 * fil sans que rien ne le signale.
 */
export function FilDAriane({
  etapes,
}: {
  etapes: readonly { nom: string; chemin: string }[];
}) {
  const complet = [{ nom: "Accueil", chemin: "/" }, ...etapes];

  return (
    <BaliseJsonLd
      donnees={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: complet.map((etape, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: etape.nom,
          item: `${urlSite}${etape.chemin}`,
        })),
      }}
    />
  );
}

/**
 * Une prestation vendue, avec sa fourchette.
 *
 * Les bornes viennent de la base et rien n'est inventé : une prestation « sur devis »
 * sort sans `offers` plutôt qu'avec un prix nul, qui annoncerait la gratuité dans les
 * résultats de recherche.
 */
export function DonneesPrestation({
  titre,
  resume,
  chemin,
  prixMin,
  prixMax,
}: {
  titre: string;
  resume: string;
  chemin: string;
  prixMin: number | null;
  prixMax: number | null;
}) {
  const offre =
    prixMin === null && prixMax === null
      ? undefined
      : {
          "@type": "AggregateOffer",
          priceCurrency: "XOF",
          lowPrice: prixMin ?? prixMax,
          highPrice: prixMax ?? prixMin,
          availability: "https://schema.org/InStock",
        };

  return (
    <BaliseJsonLd
      donnees={{
        "@context": "https://schema.org",
        "@type": "Service",
        name: titre,
        description: resume,
        url: `${urlSite}${chemin}`,
        serviceType: titre,
        provider: { "@id": idOrganisation },
        areaServed: { "@type": "Country", name: "Bénin" },
        ...(offre ? { offers: offre } : {}),
      }}
    />
  );
}

/**
 * Une réalisation, décrite comme l'œuvre qu'elle est.
 *
 * `creator` pointe sur l'agence : c'est ce qui relie le portfolio à IGRID aux yeux
 * d'un moteur, là où un visiteur le déduit de la mise en page.
 */
export function DonneesRealisation({
  titre,
  resume,
  chemin,
  visuels,
  annee,
  client,
}: {
  titre: string;
  resume: string | null;
  chemin: string;
  visuels: readonly string[];
  annee: number | null;
  client: string | null;
}) {
  return (
    <BaliseJsonLd
      donnees={{
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        name: titre,
        ...(resume ? { description: resume } : {}),
        url: `${urlSite}${chemin}`,
        image: visuels.map((v) => (v.startsWith("http") ? v : `${urlSite}${v}`)),
        creator: { "@id": idOrganisation },
        ...(annee ? { dateCreated: String(annee) } : {}),
        ...(client ? { sourceOrganization: { "@type": "Organization", name: client } } : {}),
      }}
    />
  );
}

/**
 * Le catalogue de formations.
 *
 * `Course` exige un `provider`, et `hasCourseInstance` un mode de dispense : les
 * cours d'IGRID se donnent sur place à Cotonou, ce que `Offline` traduit. Sans lui,
 * Google refuse l'enrichissement sans dire lequel des champs manque.
 */
export function DonneesFormations({
  formations,
}: {
  formations: readonly {
    titre: string;
    resume: string;
    prix: number | null;
    dureeHeures: number | null;
  }[];
}) {
  return (
    <BaliseJsonLd
      donnees={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        itemListElement: formations.map((formation, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Course",
            name: formation.titre,
            description: formation.resume,
            url: `${urlSite}/formations`,
            provider: { "@id": idOrganisation },
            hasCourseInstance: {
              "@type": "CourseInstance",
              courseMode: "Offline",
              location: {
                "@type": "Place",
                name: site.nom,
                address: {
                  "@type": "PostalAddress",
                  addressLocality: site.adressePostale.ville,
                  addressCountry: site.adressePostale.pays,
                },
              },
              ...(formation.dureeHeures
                ? { courseWorkload: `PT${formation.dureeHeures}H` }
                : {}),
            },
            ...(formation.prix === null
              ? {}
              : {
                  offers: {
                    "@type": "Offer",
                    price: formation.prix,
                    priceCurrency: "XOF",
                    category: "Paid",
                    availability: "https://schema.org/InStock",
                  },
                }),
          },
        })),
      }}
    />
  );
}
