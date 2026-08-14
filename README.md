# Site IGRID

Site vitrine et back-office d'**IGRID**, agence de publicité et de création visuelle
à Cotonou.

Deux applications dans un seul dépôt, servies par le même déploiement :

- le **site public**, qui présente les réalisations, les prestations chiffrées et les
  formations, et recueille les demandes de devis ;
- le **tableau de bord** (`/admin`), depuis lequel IGRID publie et modifie tout ce que
  le site affiche, sans intervention d'un développeur.

Le site n'a pas de contenu écrit en dur : **tout vient de la base**. C'est le point à
garder en tête avant de modifier quoi que ce soit.

---

## Pile technique

| Sujet | Choix |
|---|---|
| Cadre | Next.js 16 (App Router, Turbopack), React 19 |
| Styles | Tailwind CSS 4 |
| Données, authentification, stockage | Supabase (Postgres, Auth, Storage) |
| Hébergement | Vercel |
| Gestionnaire de paquets | pnpm |

**Node 22 ou plus récent** est nécessaire : les scripts d'outillage s'appuient sur le
retrait de types natif de Node (`--experimental-strip-types`) et ne tournent pas sur
une version antérieure.

---

## Démarrage

```bash
pnpm install
cp .env.local.example .env.local   # puis renseigner les valeurs
pnpm dev
```

Le site répond alors sur <http://localhost:3000>.

**Sans base configurée, rien ne démarre**, et c'est délibéré : il n'existe aucun mode
dégradé qui servirait un catalogue figé. Une variable oubliée doit se voir tout de
suite, pas se découvrir des semaines plus tard sur un site qui paraît normal mais
n'affiche plus ce qu'IGRID publie.

Pour créer une base de zéro, suivre [`docs/INSTALLATION.md`](docs/INSTALLATION.md) —
la procédure a été rejouée intégralement et les pièges rencontrés y sont consignés.

---

## Variables d'environnement

Le gabarit versionné est [`.env.local.example`](.env.local.example).

| Variable | Rôle |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Adresse du projet Supabase. **Obligatoire.** |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé publique du projet. **Obligatoire.** |
| `NEXT_PUBLIC_SITE_URL` | Adresse publique du site, sans barre finale. Sert de base aux URL canoniques, au plan du site et aux vignettes de partage. |
| `NEXT_PUBLIC_SITE_INDEXABLE` | `true` autorise les moteurs de recherche. Toute autre valeur, ou son absence, sert le site en `noindex` et interdit tout dans `robots.txt`. Voir [`docs/REFERENCEMENT.md`](docs/REFERENCEMENT.md). |

Les deux clés `NEXT_PUBLIC_` **sont publiques** : elles partent dans le navigateur,
c'est prévu. Ce qui protège les données, c'est la sécurité au niveau ligne définie dans
les migrations, pas la discrétion de ces clés.

La clé `service_role` et la chaîne de connexion Postgres, elles, **ne se mettent nulle
part dans ce dépôt** : elles contournent toutes les policies.

---

## Scripts

| Commande | Effet |
|---|---|
| `pnpm dev` | Serveur de développement |
| `pnpm build` | Compilation de production |
| `pnpm start` | Sert la compilation de production |
| `pnpm lint` | ESLint |
| `pnpm seed:sql` | Régénère `supabase/seeds/0001_catalogue_initial.sql` depuis `src/data/catalogue-initial.ts` |
| `pnpm icones` | Régénère les icônes de l'application depuis le logo |
| `pnpm dimensions` | Relève les dimensions réelles des visuels de `public/visuels/` |

`pnpm build` interroge la base : les fiches de prestation et de réalisation sont
pré-rendues à la compilation. Un `.env.local` renseigné est donc nécessaire pour
compiler, pas seulement pour développer.

---

## Organisation

```
src/
  app/(site)/      pages publiques
  app/admin/       tableau de bord
  components/      composants partagés ; ui/ pour les primitives
  config/          besoins, schémas du back-office, identité du site
  data/            catalogue initial, source du seed SQL
  services/        lectures Supabase et clients serveur/navigateur
  types/           miroir TypeScript des migrations
  utils/           prix, visuels, état de formulaire
supabase/
  migrations/      schéma, à exécuter dans l'ordre
  seeds/           catalogue de départ — fichier engendré, ne pas éditer
scripts/           outillage local
docs/              documentation du projet
```

---

## Documentation

| Document | Contenu |
|---|---|
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Modèle de données, sécurité au niveau ligne, back-office piloté par schéma, et les décisions qui se paient si on les défait |
| [`docs/INSTALLATION.md`](docs/INSTALLATION.md) | Créer un projet Supabase de zéro, procédure éprouvée avec ses pièges |
| [`docs/REFERENCEMENT.md`](docs/REFERENCEMENT.md) | Plan du site, URL canoniques, données structurées, et l'interrupteur d'indexation |
| [`docs/MISE_EN_LIGNE.md`](docs/MISE_EN_LIGNE.md) | Déploiement Vercel et bascule d'un nom de domaine sans couper la messagerie |

---

## Conventions

- **Identifiants de code en anglais, tout le reste en français** : commentaires,
  commits, documentation.
- Les commentaires expliquent **pourquoi**, jamais quoi. Un commentaire faux est pire
  que pas de commentaire : quand un comportement change, le commentaire change dans le
  même commit.
- **Pas d'émoji** dans le code ni dans les interfaces, et **pas de dégradé linéaire** :
  la coquille est volontairement monochrome, parce que chaque réalisation affichée
  porte déjà la couleur d'un client.