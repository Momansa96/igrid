# Référencement naturel

Tout est en place. **Une seule variable décide si les moteurs de recherche y ont accès.**

---

## 1. L'interrupteur

`NEXT_PUBLIC_SITE_INDEXABLE` est lu au **même endroit** par trois fichiers :

- `src/app/layout.tsx` — la balise `robots` de chaque page ;
- `src/app/robots.ts` — le fichier `robots.txt` ;
- `src/app/sitemap.ts` — indirectement, via l'adresse du site.

Les laisser diverger produirait le pire des cas : une page qui s'annonce indexable dans
son en-tête et interdite dans le fichier, ou l'inverse. Un moteur choisit alors le plus
restrictif, et l'on cherche pendant des semaines pourquoi le site n'apparaît pas.

| État | `robots.txt` | Balise de la page |
|---|---|---|
| Absent, ou toute valeur autre que `true` | `Disallow: /` | `noindex, nofollow` |
| `true` | `Allow: /`, `Disallow: /admin`, ligne `Sitemap:` | `index, follow` |

**La valeur par défaut est « non indexable ».** Un site mis en ligne avant que son
contenu soit validé ne doit pas se faire indexer par accident : ce qui entre dans l'index
met des semaines à en sortir.

`/admin` reste interdit dans les deux cas. Il ne répond qu'une page de connexion, donc
rien de sensible ne fuiterait, mais un tableau de bord listé dans les résultats de
recherche invite à s'y essayer.

> La variable est lue **à la compilation**. La changer impose un redéploiement, pas
> seulement un redémarrage.

---

## 2. `NEXT_PUBLIC_SITE_URL` n'est pas un confort

Sans base absolue, les URL Open Graph restent relatives — et **un lien partagé sur
WhatsApp sort sans vignette ni titre**. Au Bénin, WhatsApp est le canal de contact réel :
ce n'est pas un détail cosmétique, c'est la moitié de la valeur d'un partage.

`src/config/site.ts` porte une adresse de repli en dur pour qu'un environnement oublié
dégrade la vignette au lieu de casser la compilation. **Ce repli n'est pas une
configuration** : la variable doit être posée sur le déploiement.

---

## 3. Ce qui est en place

### Plan du site — `src/app/sitemap.ts`

Construit **depuis la base**, pas depuis une liste écrite à la main. Une réalisation
publiée depuis le tableau de bord y entre sans qu'on touche au code ; une liste recopiée
aurait figé le plan au jour de sa rédaction, et personne ne s'en serait aperçu.

Composition : 5 pages fixes, 7 pages de besoin, une par prestation, une par réalisation.
Les contenus non publiés n'y figurent pas — la sécurité au niveau ligne les écarte déjà
des lectures.

Les formations n'ont pas d'URL propre : elles vivent toutes sur `/formations`. Les
ajouter par fragment ne produirait que des doublons de cette page.

### URL canoniques

Toutes les pages publiques en portent une.

Deux cas méritent leur explication, parce qu'ils ont l'air d'oublis :

- **`/realisations?categorie=…`** pointe sur `/realisations` nu. Les sept filtres montrent
  des sous-ensembles du même portfolio ; les laisser se canoniser eux-mêmes ferait
  concourir huit pages quasi identiques, dont sept diluent la première.
- **`/devis?besoin=…`** pointe sur `/devis` nu. Ces paramètres ne font que préremplir le
  formulaire : ce sont des états de saisie, pas des pages.

### Données structurées — `src/components/DonneesStructurees.tsx`

Ce que le HTML dit à l'œil, ceci le dit aux moteurs. C'est la différence entre un
résultat enrichi — nom, adresse, téléphone — et une ligne bleue anonyme, et c'est ce qui
manque le plus à une agence locale.

| Type | Où |
|---|---|
| `ProfessionalService` | Coquille du site public, avec adresse, téléphone et réseaux |
| `BreadcrumbList` | Pages profondes |
| `Service` | Chaque fiche de prestation, avec sa fourchette en XOF |
| `CreativeWork` | Chaque fiche de réalisation |
| `Course` | Page formations |

**Deux règles à ne pas défaire :**

- **Une prestation « sur devis » sort sans `offers`**, plutôt qu'avec un prix nul qui
  annoncerait la gratuité dans les résultats de recherche.
- **Aucun `aggregateRating` sur l'organisation.** Une note qu'un site s'attribue à
  lui-même est ignorée par Google au mieux, pénalisée au pire.

Plus généralement : rien n'y est affirmé qui ne soit visible sur la page. Google traite
comme trompeuse une donnée structurée qui décrit autre chose que le contenu rendu, et la
sanction porte sur tout le domaine, pas sur la page fautive.

### Ancrage local

Les titres nomment la ville. Les requêtes qui amènent un client à une agence sont
locales : « enseigne Cotonou », pas « enseigne ».

---

## 4. La vitesse est aussi un critère de classement

`generateStaticParams` est posé sur `/prestations/[slug]` et `/realisations/[slug]`. Ces
deux routes étaient dynamiques : chaque première visite d'une fiche attendait un
aller-retour vers la base.

La compilation est passée de **17 à 53 pages pré-rendues**, et l'effet est mesuré sur le
déploiement :

| Page | Avant | Après |
|---|---|---|
| `/prestations/abonnement-mensuel` | 0,86 – 1,40 s, toujours `MISS` | **0,23 – 0,26 s**, `HIT` |
| `/` | 0,42 s à chaud | **0,28 s**, `HIT` |

Les fiches ne traversent plus l'Atlantique pour interroger la base : elles sortent du
cache de diffusion.

**Levier restant, non appliqué** : `"regions": ["dub1"]` dans un `vercel.json`, pour
rapprocher les fonctions serveur de la base. Il n'a plus d'urgence depuis le pré-rendu.

---

## 5. À faire le jour de l'ouverture

1. Poser `NEXT_PUBLIC_SITE_URL` sur le déploiement, puis `NEXT_PUBLIC_SITE_INDEXABLE=true`,
   et **redéployer**.
2. Vérifier sur le site en ligne — pas en local — que `/robots.txt` autorise, que la
   balise `robots` dit `index, follow`, et que `/sitemap.xml` répond.
3. Déclarer le site dans **Google Search Console**, soumettre `/sitemap.xml`, et lire le
   rapport d'**actions manuelles**.

Si le domaine a hébergé du contenu injecté par le passé, voir
[`MISE_EN_LIGNE.md`](MISE_EN_LIGNE.md) : les anciennes URL demandent un traitement
particulier, et le nettoyage de l'index se compte en semaines à plusieurs mois.