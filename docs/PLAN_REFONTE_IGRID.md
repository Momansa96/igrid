# Plan de refonte IGRID — maquette de prospection

Document de travail établi le **samedi 8 août 2026**. Objectif : une maquette
démontrable pour le **dimanche 9 août 2026**, en vue d'une prise de contact avec le
dirigeant d'IGRID.

Ce document est la référence du projet. Il se met à jour au fil des décisions ; il
n'est pas un compte rendu de conversation.

---

## 1. Objectif

IGRID est une agence de publicité et de création visuelle installée à Cotonou
(Lot 117, Ste Rita, 01 BP 1446). Elle produit de l'identité de marque, de
l'affichage, du packaging, des supports imprimés et des interfaces.

Il ne s'agit pas de refaire le site existant, mais de livrer **deux fonctions** :

1. Une **vitrine** qui démontre le savoir-faire par les réalisations.
2. Un **outil de conversion** : le visiteur identifie son besoin, découvre la
   prestation correspondante, voit des réalisations comparables, puis prend contact.

Le site reste volontairement simple. Ce n'est pas une plateforme, et le tableau de
bord n'est pas un CRM.

**Objectif commercial de Mohamed** : décrocher ce client. Le montant importe moins
que la référence, mais la démonstration est offerte, pas le déploiement — sans
quoi tout ce qui suivra se négociera à partir de zéro.

---

## 2. Constat sur l'existant

Relevé le 2026-08-08 sur `igrid.media` et sur la page Facebook `fb.com/igridcom`.

### 2.1 Le site est compromis

L'API REST WordPress est publique et expose :

- **des articles de spam injectés** — casinos en ligne (Vulkan Vegas, Codere,
  1xbet, Mostbet), contrefaçons de sneakers, VPN — en polonais, espagnol, russe,
  azéri et japonais. Le plus récent date d'**avril 2026** : l'injection est toujours
  active. Le « plus de 100 » écrit ici le 2026-08-08 était un plancher, pas un
  décompte : **recompté le 2026-08-14, le site expose 2 225 articles dont 9 sont
  d'IGRID** — voir §14.2 ;
- une **page au slug pornographique** publiée sous le domaine (id 2506) ;
- des **images de spam** dans la médiathèque (rhinoplastie, bougies d'allumage,
  panneaux de sol), datées de mai à octobre 2023.

Le texte en russe visible sur la page « Offres » n'est donc pas une panne de PHP :
c'est du contenu injecté.

**Conséquences** — risque de pénalité de référencement, risque de réputation pour
une agence qui vend l'image, et probablement une perte de trafic déjà installée.

**Règle de conduite** : constat depuis une API publique, signalement au dirigeant,
**aucune intervention** sur leur infrastructure. Pas de tentative de connexion, pas
de nettoyage, pas d'exploration au-delà de ce qui est publiquement lisible.

### 2.2 Le site est figé, l'agence ne l'est pas

Pied de page « Copyright Igrid 2018 ». Menu : Offres, Réalisations (Affichages,
UI/UX, Logiciels, Mobiles, Prints), Deluxe, Ressources, Articles. Thème WordPress
maison `igrid1`.

Or la page Facebook (3 500 abonnés, 100 % de recommandations sur 6 avis) montre une
agence active en 2026 : publication du 7 juillet 2026 présentant un **« Pack
Visibilité+ »** productisé (flyers animés en vidéo, production assistée par IA), un
**guide de la créativité** offert en aimant à prospects, un catalogue de travaux
récents pour All Nine / C+N.

**Rien de tout cela n'existe sur le site.** C'est l'argument central : ils ont trois
ans d'avance sur leur propre vitrine.

### 2.3 Les tarifs sont publics

Relevés sur la page Offres — c'est un atout rare, qui permet de construire un
configurateur de devis chiffré plutôt qu'un formulaire de contact.

| Prestation | Tarif |
|---|---|
| Abonnement mensuel illimité | 150 000 F / mois |
| Lot d'affiches web (5 à 20) | 40 000 – 120 000 F |
| Roll-up / enseigne | 20 000 F |
| Design d'étiquette | 5 000 F |
| Magazine Deluxe | 9 000 F |
| Formation Photoshop débutant — 20 h | 70 000 F |
| Formation Photoshop avancé — 20 h | 70 000 F |
| Créativité avancée — 2 mois | 100 000 F |

**L'abonnement mensuel est le seul produit récurrent du catalogue, et il est
enterré dans une liste de prix.** Il passe en haut de la page d'accueil.

---

## 3. Direction artistique

Référence retenue : `orizon-studio.vercel.app` — coquille claire, minimale,
éditoriale, où l'image porte tout.

**Décision de couleur : coquille strictement monochrome.** Blanc chaud
(`#faf9f7`), encre (`#0e0e0d`), échelle de gris. Aucun accent coloré hors états
interactifs.

*Justification à donner au client :* leur logo est monochrome, et chaque
réalisation porte la couleur d'un client — le or de All Nine, le rouge de Ruby
Store, le vert d'OrdiaK. Une interface qui apporterait sa propre couleur entrerait
en concurrence avec chaque visuel affiché. Si IGRID impose plus tard une couleur de
marque, elle se pose sur le seul jeton `--color-accent`.

Typographie : **Instrument Sans** pour tout le texte, **JetBrains Mono** réservé
aux étiquettes (catégorie, année, numérotation). Le crénage négatif croît avec la
taille des titres.

Contraintes reprises des conventions Sprintalys : **pas d'émoji**, **pas de dégradé
linéaire**, jamais de recoloration d'un bouton Apple ou Google.

---

## 4. Architecture de l'information

Le site est organisé par **besoin client**, pas par catalogue interne. Sept portes
d'entrée, définies en code (`src/config/besoins.ts`) parce qu'elles déterminent les
URL :

| Clé | Intitulé | Recouvre |
|---|---|---|
| `identite` | Je lance une marque | Logo, charte, papeterie |
| `visibilite-rue` | Je dois être vu dans la rue | Enseigne, roll-up, bâche, véhicule |
| `reseaux-sociaux` | Mes réseaux sociaux sont vides | Flyer animé, visuels mensuels |
| `produit-emballage` | J'ai un produit à habiller | Étiquette, packaging, sticker |
| `application` | J'ai besoin d'une application ou d'un site | UI/UX, mobile, logiciel |
| `support-imprime` | J'ai un document à imprimer | Flyer, magazine, catalogue |
| `monter-en-competence` | Je veux apprendre à le faire moi-même | Formations |

Parcours : **besoin → prestations rattachées (avec fourchette de prix) →
réalisations comparables → devis**.

Arborescence : `/`, `/besoins/[cle]`, `/prestations`, `/prestations/[slug]`,
`/realisations`, `/realisations/[slug]`, `/formations`, `/devis`, `/admin/*`.

---

## 5. Choix techniques

| Sujet | Décision | Raison |
|---|---|---|
| Cadre | Next.js 16 (App Router, Turbopack), React 19, Tailwind 4 | Statique côté public : aucune surface d'attaque comparable à WordPress |
| Données | Supabase (Postgres + Auth + Storage), palier gratuit | Base, authentification et stockage de visuels en un seul service |
| Hébergement | Vercel, lien privé non indexé | Déploiement immédiat, réseau de diffusion proche du Bénin |
| Sécurité | Sécurité au niveau ligne sur toutes les tables | Lecture publique du publié seulement ; dépôt de devis public mais **jamais relisible** par l'API, sinon le carnet de prospects fuiterait |
| Coût d'exploitation | 0 F sur les paliers gratuits | Critère de conception, pas conséquence |

**Réponse à l'objection WordPress**, qui reviendra : le dirigeant avait cherché un
profil WordPress à l'époque, et leur site actuel en est. L'argument n'est pas
technique mais opérationnel — le tableau de bord livré couvre 100 % de ce qu'ils
manipulent au quotidien, le code leur appartient, et la compromission en cours
démontre le coût réel du maintien d'un WordPress non maintenu.

### 5.1 Un seul chemin de lecture — le repli local a été retiré

**Retiré le 2026-08-14.** Le site a longtemps su tourner sans Supabase : variables
d'environnement absentes et hors production, les lectures venaient de
`src/data/demonstration.ts`, et un bandeau noir l'annonçait en haut de chaque page.
Ce repli avait sa raison — travailler l'interface avant que la base existe — et une
garde, le bandeau, pour ne jamais confondre un catalogue figé avec un site qui se met
à jour.

La base est en ligne, éprouvée, et alimentée depuis le tableau de bord : le repli n'a
plus de raison d'être, et ce qui subsiste d'un chemin de lecture qu'on n'emprunte plus
finit par servir en silence. **Il n'existe donc plus qu'un chemin : Supabase.** Sans
configuration, `clientPublic()` lève, en développement comme en production. Un
déploiement mal réglé échoue bruyamment plutôt que de servir un catalogue que personne
ne peut plus modifier — c'est le genre de panne qui passe inaperçue des semaines.

**Conséquence assumée** : `pnpm build` et `pnpm dev` exigent désormais un `.env.local`
renseigné. C'est le prix d'un site dont l'état affiché est toujours l'état réel.

Le fichier de données survit sous le nom de `src/data/catalogue-initial.ts`, et ne sert
plus qu'à engendrer le seed d'une base neuve (§6.1).

---

## 6. Modèle de données

Fichiers : `supabase/migrations/0001_schema_initial.sql`, puis
`0002_besoins_formations.sql`.

- `administrateurs` — table d'autorisation. Aucun identifiant en dur : ajouter un
  second administrateur ne demandera pas de migration.
- `prestations` — bornes de prix nullables ; `null` signifie « sur devis » et
  s'affiche comme tel. Jamais de prix inventé.
- `realisations` — `visuels text[]` : une réalisation peut n'avoir qu'un visuel
  comme en avoir douze. Contrainte : au moins un. La couverture est **dérivée** du
  premier visuel si elle n'est pas renseignée, pas dupliquée.
- `formations` — porte un `besoins` comme les deux tables précédentes (migration
  `0002`). Sans lui, `/besoins/monter-en-competence` annonçait qu'aucune prestation
  n'était rattachée à ce besoin alors que trois formations existaient pour lui : la
  septième porte d'entrée du site était un cul-de-sac. La correspondance vit en base
  et non en dur dans la page, pour qu'une formation puisse un jour relever aussi
  d'un autre besoin.
- `temoignages`. La table `articles` a existé puis été retirée par la migration
  `0003` — voir §7.
- `demandes` — réponses du configurateur en `jsonb` : les questions évolueront plus
  vite que le schéma.
- Le domaine `cle_besoin` rejette une clé inconnue **à l'écriture**. Une clé fausse
  doit échouer au moment de la saisie, pas se découvrir sous forme de page vide.
- Index GIN sur `besoins` : le filtrage par besoin est le geste central du site.

### 6.1 Une seule source pour le catalogue initial

Le catalogue de départ doit exister sous deux formes : en TypeScript pour que le
compilateur refuse un champ oublié, en SQL pour peupler Supabase. Deux copies tenues à
la main divergent toujours, et c'est celle qu'on ne teste pas qui part en production.

La source est donc **`src/data/catalogue-initial.ts`**, et le SQL en est dérivé :

```
pnpm seed:sql   →   supabase/seeds/0001_catalogue_initial.sql
```

**Ce fichier ne fait plus foi une fois le seed passé** : le contenu qui compte est
celui de la base, qu'IGRID modifie depuis son tableau de bord. Le seed efface les
trois tables avant de réinsérer — à ne rejouer que sur une base neuve.

Le fichier SQL porte un en-tête « FICHIER GÉNÉRÉ » et ne doit jamais être édité à
la main. Le script s'appuie sur le retrait de types natif de Node : y ajouter un
import de valeur dans `catalogue-initial.ts` le casserait. C'est aussi pourquoi
`tsconfig.json` active `allowImportingTsExtensions` — l'import y porte son extension
`.ts` par nécessité, et sans cette option `next build` échoue en `TS5097`.

### 6.2 Installation de la base — procédure éprouvée

Rejouée intégralement le 2026-08-09 sur le projet `eu-west-1`. À suivre telle quelle
pour reconstruire un environnement.

1. Créer le projet Supabase. **Connect > Session pooler, port 5432** : la connexion
   directe n'écoute qu'en IPv6 et échoue sur la plupart des accès résidentiels.
2. Exécuter `0001_schema_initial.sql`, puis `0002_besoins_formations.sql`.
   L'éditeur SQL enveloppe le script dans une transaction : si le bloc stockage de
   la fin échoue — `42501: must be owner of table objects` selon l'âge du projet —
   **tout le schéma est annulé** et on croit à tort la migration cassée. Le cas
   échéant, créer le bucket `visuels` en public depuis Storage et y poser les deux
   policies à la main.
3. `pnpm seed:sql`, puis exécuter `supabase/seeds/0001_catalogue_initial.sql`.
   Ne rien téléverser dans le bucket : les visuels du catalogue initial sont des
   chemins relatifs servis depuis `public/`.
4. Authentication > Users > Add user, **Auto Confirm User coché**, puis
   `insert into administrateurs (utilisateur_id) values ('<uuid>');`. Sans cette
   ligne, `est_administrateur()` rend `false` y compris pour son auteur. Cet
   `insert` **échoue depuis l'éditeur SQL de la console** — `administrateurs` n'a
   aucune policy, c'est voulu : il se fait en `psql`, procédure détaillée en
   [`INSTALLATION.md`](INSTALLATION.md#4-créer-le-compte-administrateur).
5. Renseigner `.env.local` — voir `.env.local.example`, qui liste aussi
   `NEXT_PUBLIC_SITE_URL` et `NEXT_PUBLIC_SITE_INDEXABLE` (§9.1). Sans les deux
   variables Supabase, `pnpm dev` comme `pnpm build` échouent d'emblée : depuis le
   retrait du repli local (§5.1), il n'y a plus de mode dégradé. Redémarrer `pnpm dev`
   après coup — `next.config.ts` calcule l'hôte des images au démarrage, un
   rechargement à chaud ne suffit pas.

Trois secrets, trois traitements distincts :

- les deux clés `NEXT_PUBLIC_` sont **publiques** — elles partent dans le navigateur,
  c'est prévu, et ce sont les policies qui protègent les données, pas leur discrétion ;
- la chaîne de connexion `postgres` ouvre un accès complet, au-dessus de la sécurité
  au niveau ligne. Elle vit dans `.env.local`, jamais dans `.env.local.example` qui
  est versionné, jamais dans une conversation ;
- la clé `service_role` contourne toutes les policies. Elle ne se transmet pas et ne
  se met nulle part.

Un secret qui a transité par un canal non sûr se remplace ; il ne se surveille pas.

---

## 7. Périmètre de la maquette

### Dedans

- Page d'accueil : ouverture, les sept besoins, réalisations, mise en avant de
  l'abonnement, formations, appel final.
- Parcours `/besoins/[cle]` → prestations chiffrées → réalisations comparables.
- Index et fiche réalisation, galerie multi-visuels.
- Page formations.
- Configurateur de devis en 4 étapes, avec estimation de fourchette, écriture réelle
  en base et sortie WhatsApp pré-remplie.
- Tableau de bord : connexion administrateur unique, gestion des quatre types de
  contenu, envoi de visuels.

### Dehors, assumé

Articles rédactionnels, rubrique Deluxe, ressources téléchargeables, multilingue,
compte visiteur, paiement en ligne. Décrits dans la proposition écrite, pas codés.

Les **articles ont été retirés du modèle** le 2026-08-11 (migration `0003`) : le
document se contredisait en les rangeant ici tout en les listant « à faire » dans
son journal. Une rubrique rédactionnelle suppose un éditeur de texte riche dans le
tableau de bord, donc un CMS maison — le poste le plus cher à écrire *et* à
maintenir, pour la partie du site qu'IGRID aurait alimentée le moins.

### Le tableau de bord, et son coût

Mohamed a demandé un tableau de bord **complet** (réalisations, prestations,
formations, témoignages) plutôt qu'un seul écran. Conséquence assumée : quatre CRUD
écrits quatre fois consommeraient le week-end entier.

**Parade retenue** : un back-office **piloté par schéma**. Une définition
déclarative par type de contenu ; les écrans de liste, de formulaire et d'envoi de
visuels sont engendrés à partir d'elle. Ajouter un cinquième type coûte alors une
dizaine de lignes. C'est aussi ce qui impressionne en démonstration.

---

## 8. Les visuels — le vrai chemin critique

La médiathèque WordPress ne contient que **22 images légitimes**, datées de 2018 à
2022. Toutes les images de 2023 proviennent du spam et ont été écartées.

Les 22 ont été inspectées une par une. Archive complète conservée dans
`~/WebstormProjects/igrid-refonte-assets/source-igrid/`.

**12 retenues**, correspondant à 8 réalisations avec de vrais clients nommés :

| Réalisation | Client | Année | Catégorie |
|---|---|---|---|
| Kakémonos de campagne | Quoiacheter? | 2022 | Affichage |
| Flyers Mois du consommons local | Quoiacheter? | 2022 | Print |
| Identité complète | Ruby Store | 2021 | Logo |
| Identité et papeterie | OrdiaK Pro | 2022 | Logo |
| Étiquettes produits | Negocium Center | 2022 | Print |
| Flyer New Year's Brunch | Harold Photographie | 2022 | Print |
| Six identités, six secteurs | — | 2021 | Logo |
| Interfaces Abuka et Stock Manager | Enova Technologies | 2018 | Logiciel |

**10 écartées**, et pourquoi :

- `agla.jpg`, `agla2.jpg` — émojis et papillons, daté, dessert l'agence.
- `facebook_community-management.jpg` — grands smileys : illustration de rubrique,
  pas une réalisation.
- `cover.jpg` — pochette d'album **« Booba / Veratis »**. Travail d'exercice
  employant le nom d'un artiste réel : n'a rien à faire dans un portfolio
  commercial et exposerait IGRID.
- `afi.jpg`, `afi2.jpg`, `afix1.jpg`, `afi-px1.jpg` — écrans d'un jeu mobile de
  2018, boutons bombés. Seul `afi.jpg` (le logotype) est conservé, en visuel
  secondaire de la planche d'identités.
- `app_promo_design.jpg`, `apps_promo_community_management.jpg`,
  `pack_design_application_design.jpg` — interfaces de 2016-2017, dépassées.

**Ce qui manquait, et qui décidait de la qualité de la démonstration** — leur travail
récent n'existait que sur Facebook et Instagram. C'était le seul poste qu'un outil ne
pouvait pas traiter.

**Levé le 2026-08-10** (`780b17f`). `public/visuels/` porte aujourd'hui **70 fichiers**,
et le catalogue passe de 8 à **17 réalisations** : ASIC-GROUP, All Nine Plus et ses
deux enseignes, Coiffure Express, Akpe Optik, Johora Pastries, Matanti, Sunshine,
Xpress Delivery, Offre 10 Go, en plus des 8 tirées de la médiathèque WordPress. Le
plafond de qualité de la démonstration n'est donc plus fixé par les images.

**Aucun témoignage n'est inséré.** La page Facebook annonce 6 avis à 100 %, mais
leur texte n'est pas accessible. Fabriquer une citation attribuée à une entreprise
réelle serait un faux, qui s'effondrerait à la première vérification du dirigeant.
La section disparaît d'elle-même tant que la table est vide ; elle se remplira avec
les avis réels.

---

## 9. Référencement naturel

C'est l'argument central de la proposition, et il est resté longtemps à zéro : jusqu'au
**2026-08-14**, le site ne portait ni plan, ni URL canonique, ni donnée structurée, ni
même de base absolue pour ses vignettes de partage. Écrit le jour même.

### 9.1 L'indexation tient à un seul interrupteur

`NEXT_PUBLIC_SITE_INDEXABLE`, lu au même endroit par `layout.tsx`, `robots.ts` et
`sitemap.ts` — les laisser diverger produirait le pire des cas, une page qui s'annonce
indexable dans son en-tête et interdite dans le fichier.

**Faux par défaut**, et ce n'est pas de la prudence de façade : la maquette emploie la
marque et les visuels d'IGRID. Vérifié en compilant dans les deux positions :

| | Absent / `false` | `true` |
|---|---|---|
| `robots.txt` | `Disallow: /` | `Allow: /`, `Disallow: /admin`, ligne `Sitemap:` |
| Balise de l'accueil | `noindex, nofollow` | `index, follow` |

`NEXT_PUBLIC_SITE_URL` porte l'adresse publique. Sans elle, les URL Open Graph
restent relatives et **un lien partagé sur WhatsApp sort sans vignette ni titre** —
au Bénin, c'est le canal de contact réel, pas un détail cosmétique.

### 9.2 Ce qui a été posé

- **Plan du site** engendré depuis la base, pas depuis une liste écrite à la main :
  42 URL au dernier contrôle — 5 pages fixes, 7 besoins, 13 prestations,
  17 réalisations. Une réalisation publiée par IGRID y entre sans qu'on touche au code.
- **URL canoniques** sur toutes les pages publiques. Les facettes `?categorie=` de
  `/realisations` et les préremplissages `?besoin=` de `/devis` pointent sur leur page
  nue : ce sont des états d'affichage, pas des pages à faire concourir entre elles.
- **Données structurées** (`src/components/DonneesStructurees.tsx`) —
  `ProfessionalService` pour l'agence, avec adresse, téléphone et réseaux ;
  `BreadcrumbList` sur les pages profondes ; `Service` avec fourchette de prix en XOF
  sur chaque prestation ; `CreativeWork` sur chaque réalisation ; `Course` sur les
  formations. C'est ce qui sépare un résultat enrichi d'une ligne bleue anonyme.
- **Aucun prix inventé** : une prestation « sur devis » sort sans `offers` plutôt
  qu'avec un prix nul, qui annoncerait la gratuité dans les résultats. Et pas
  d'`aggregateRating` sur l'organisation — une note qu'un site s'attribue à lui-même
  est ignorée par Google au mieux, pénalisée au pire.
- **Ancrage local** dans les titres : les requêtes qui amènent un client à une agence
  sont locales — « enseigne Cotonou », pas « enseigne ».
- **Vignette de partage** déclarée une fois pour le site, et remplacée par la
  couverture sur chaque fiche de réalisation.

### 9.3 La vitesse, qui est aussi un critère de classement

`generateStaticParams` posé sur `/prestations/[slug]` et `/realisations/[slug]` — les
deux routes laissées dynamiques depuis le début. La compilation est passée de **17 à
53 pages pré-rendues** : la base sort du chemin de la requête sur les trente fiches du
catalogue, là où on mesurait jusqu'à 1,40 s avec des fonctions à Washington et une base
à Dublin.

**Reste non appliqué** : `"regions": ["dub1"]` dans un `vercel.json`. Et les mesures de
latence du §13 datent d'avant le versement des 70 visuels — elles ne disent plus rien
du poids réel des pages.

---

## 10. Ce qui dépend de Mohamed

Personne d'autre ne peut les traiter. Le site vitrine n'est plus bloqué : il tourne, en
ligne, sur la base réelle. Ce qui suit reste nécessaire pour aller plus loin.

1. ~~**Enregistrer une vingtaine de visuels récents** depuis la page Facebook.~~
   **Fait le 2026-08-10** — 70 visuels, 17 réalisations, voir §8. C'était le poste le
   plus déterminant ; il est derrière nous.
2. ~~**Créer le projet Supabase.**~~ **Fait le 2026-08-09** — projet `eu-west-1`,
   schéma, seed et compte administrateur en place, procédure consignée en §6.2.
   Reste à **réinitialiser le mot de passe de la base** : celui d'origine a transité
   par une conversation, il est compromis.
3. **Relever les 6 avis Facebook** (texte, auteur, entreprise). Tant qu'ils
   manquent, la section témoignages reste absente — voir §8.
4. **Vérifier l'orthographe exacte de la marque** — IGRID ou Ygrid — avant
   d'imprimer ou d'envoyer quoi que ce soit.
5. ~~**Récupérer le logo vectoriel.**~~ **Résolu le 2026-08-10.**
   `src/components/ui/Logo.tsx` n'est plus redessiné à l'œil : ses proportions sont
   mesurées sur `public/visuels/logo.jpg`, seuillé et parcouru ligne à ligne. La
   marque n'étant faite que de deux cercles et d'une barre, sa géométrie est
   entièrement déterminée par ces relevés. Contrôle : aire du tracé reconstruit à
   **0,02 %** de l'originale, et **99,5 %** des pixels d'origine à moins d'un pixel
   de la reconstruction. Le vectoriel d'IGRID reste bienvenu, il n'est plus
   nécessaire.

---

## 11. Prise de contact

**Position de départ** : ce n'est pas du démarchage à froid. Le dirigeant avait
sollicité Mohamed pendant sa formation pour un poste, décliné parce que le travail
était exclusivement WordPress.

**Ordre à respecter :**

1. **Ouvrir par l'histoire.** « Vous m'aviez proposé de vous rejoindre pendant ma
   formation, j'avais décliné parce que je voulais aller vers autre chose que
   WordPress. Voilà ce que je sais faire aujourd'hui, et je l'ai appliqué à votre
   site. » Cela dit en une phrase : je vous respecte, j'avais une raison, j'ai
   progressé.
2. **Signaler la compromission.** Ce n'est pas une critique, c'est un incident. Une
   agence qui vend l'image héberge du casino et du contenu pornographique sous son
   domaine depuis trois ans. Impossible à ignorer, et le lui apprendre place Mohamed
   du bon côté.
3. **Montrer, ne pas présenter.** Le lien, sur son téléphone, avec ses propres
   visuels dedans.
4. **Nommer le manque à gagner.** « Votre abonnement mensuel à 150 000 F est le seul
   produit récurrent de votre catalogue, et votre site ne le vend pas. Votre Pack
   Visibilité+ de juillet n'y existe pas. »

**Précautions.** Le lien de démonstration reste **privé et non indexé** tant
qu'aucun accord n'est donné : la maquette emploie leurs visuels et leur marque.
`robots: { index: false }` est posé dans `src/app/layout.tsx` — ne pas le retirer
par distraction. Ne jamais montrer une capture de leurs pages de spam sans
expliquer d'abord ce que c'est.

---

## 12. Risques

| Risque | Parade |
|---|---|
| Ego d'une agence jugée sur son propre terrain | Ne jamais dire « c'est moche ». Dire « ça ne vend pas votre travail ». Coquille neutre, jugée sur la structure et la vitesse, pas sur le goût. |
| Le web ne leur rapporte rien et ils s'en fichent | Relier le site à de l'argent : abonnement récurrent, formations remplies sans commercial, crédibilité pour viser plus gros. |
| Retour de l'objection WordPress | Tableau de bord couvrant tout leur quotidien ; code livré ; démonstration du coût d'un WordPress non maintenu. |
| ~~Visuels récents indisponibles à temps~~ | **Écarté le 2026-08-10** — 70 visuels récupérés, 17 réalisations. Le plafond de qualité n'est plus fixé par les images. |
| Maquette indexée sous leur nom avant accord | `noindex` **vérifié sur le site en ligne**, et depuis le 2026-08-14 tenu par un interrupteur unique éteint par défaut (§9.1) — `robots.txt` et balise ne peuvent plus diverger. Lien non communiqué publiquement. |
| Projet Supabase suspendu au moment de la présentation | Le palier gratuit suspend un projet après **7 jours sans requête**. Un site qui dort deux semaines casse précisément quand le dirigeant clique. Une visite hebdomadaire suffit. **Horloge active** : dernière activité constatée en base le 2026-08-09. |
| Échéance dépassée | La maquette était visée pour le **dimanche 9 août 2026**. Le site est en ligne depuis le 10 et le catalogue est complet, mais la prise de contact du §11 n'est pas consignée comme faite. Plus l'écart grandit, plus le risque de suspension ci-dessus se réalise avant la présentation. |

---

## 13. Journal d'avancement

Mis à jour le 2026-08-14, après le retrait du repli local et la pose du référencement.

Trois états, et la distinction est volontaire : *écrit* veut dire que le code
existe, *vérifié* veut dire qu'il a tourné et qu'on a regardé le résultat.

| Étape | État |
|---|---|
| Reconnaissance du site et de la page Facebook | Vérifié |
| Tri des 22 visuels de la médiathèque WordPress | Vérifié — 12 retenus, 10 écartés |
| Récupération des visuels récents sur Facebook | **Vérifié** — 70 fichiers, 17 réalisations |
| Squelette Next.js 16 / React 19 / Tailwind 4 | Vérifié |
| Système de design monochrome, en-tête, pied de page | Vérifié |
| Page d'accueil | **Refondue les 11 et 12 août** — rendu déployé observé jusqu'à `d22f26f`, correctifs postérieurs non observés |
| Parcours `/besoins/[cle]` → prestation → réalisations | Vérifié |
| Index et fiche réalisation, filtrage par catégorie | Vérifié |
| Page formations | Vérifié |
| Configurateur de devis, 4 étapes | **Vérifié le 2026-08-13** — demande déposée depuis l'écran et relue dans le tableau de bord |
| Catalogue initial + génération du seed SQL | Vérifié — 17 réalisations, 13 prestations, 5 formations |
| Schéma Supabase et sécurité au niveau ligne | Vérifié en base réelle |
| Formations rattachées aux besoins | Vérifié — migration `0002` |
| `pnpm build` | **Vérifié le 2026-08-14 — 53 pages pré-rendues** (17 auparavant) |
| Menu mobile | **Corrigé et constaté sur téléphone le 2026-08-14** |
| Articles | Retirés du périmètre — migration `0003` |
| Contraste des étiquettes | **Corrigé et mesuré** — rendu non observé |
| Tableau de bord piloté par schéma | **Livré et complet** — création, envoi de visuel, modification et suppression toutes constatées en production |
| Réinitialisation du mot de passe | Écrit — **cycle du courriel jamais parcouru** |
| Déploiement Vercel | En ligne — <https://igrid-phi.vercel.app> |
| Repli sur un catalogue local | **Retiré le 2026-08-14** — un seul chemin de lecture (§5.1) |
| Référencement naturel | **Écrit et vérifié en local le 2026-08-14** (§9) — **jamais observé sur le déploiement** |

### Ce qui a été réellement contrôlé

Appel HTTP sur chaque route depuis `localhost:3000`, alors servi par le repli local
depuis retiré :

- `200` sur `/`, les **sept** pages `/besoins/*`, `/prestations`,
  `/prestations/abonnement-mensuel`, `/realisations`, `/realisations?categorie=logo`,
  `/realisations/ordiak-pro-identite`, `/formations`, `/devis`, `/devis?besoin=identite` ;
- `404` sur `/besoins/inexistant`, comme voulu ;
- contenu présent dans le HTML servi : Quoiacheter?, Ruby Store, OrdiaK, Negocium,
  l'abonnement, les formations Photoshop, les six visuels passés par l'optimiseur
  d'images ;
- montants rendus au format `150 000 F`, espace fine insécable comprise.

L'affirmation « `tsc --noEmit` sans erreur sur l'ensemble » qui figurait ici était
**fausse** : le typage échouait en `TS5097` sur `scripts/generer-seed.ts`, et Vercel
aurait refusé le déploiement au premier essai. Corrigé dans `tsconfig.json`.

### Contrôlé sur la base réelle — 2026-08-09

Sur le projet Supabase, en `psql`, écritures de test en transaction annulée :

- schéma complet — 7 tables, RLS active sur les 7, 13 policies, 2 index GIN,
  5 triggers, bucket `visuels` public avec ses 2 policies ;
- lectures en rôle `anon` : mêmes comptes qu'en `postgres`, donc rien n'est masqué
  par erreur ;
- une prestation passée à `publie = false` disparaît pour le public et **reste
  visible pour l'administrateur** ;
- dépôt d'une demande en `anon` : accepté ; relecture de `demandes` en `anon`
  **comme** en compte connecté absent de `administrateurs` : 0 ligne. Le carnet de
  prospects est étanche dans les deux cas ;
- la contrainte `demandes_un_moyen_de_reponse` rejette une demande sans téléphone
  ni email ;
- 7 pages en `200` avec le contenu issu de la base, bandeau de démonstration absent,
  aucun `[igrid.lecture.echec]` dans le journal ;
- `pnpm build` complet.

### Contrôlé en production — 2026-08-10

Sur <https://igrid-phi.vercel.app> :

- 9 routes en `200`, `/besoins/inexistant` en `404` ;
- `noindex, nofollow` servi sur la racine comme sur une page profonde — la démo ne
  peut pas être indexée sous le nom du client ;
- contenu issu de la base, aucun bandeau de démonstration ;
- migration `0002` en ligne : les 3 formations remontent bien sur
  `/besoins/monter-en-competence` ;
- `_next/image` sert du JPEG optimisé.

Mesures, trois fois par route : `/realisations` 0,93 – 1,06 s et
`/prestations/abonnement-mensuel` 0,86 – 1,40 s, toujours en `MISS` ; la page
d'accueil à 0,42 s une fois chaude. En-tête `x-vercel-id: cpt1::iad1` — les
fonctions tournent à Washington alors que la base est en Irlande. Deux leviers non
appliqués, volontairement remis à après la prospection : `"regions": ["dub1"]` dans
un `vercel.json`, et un `generateStaticParams` sur `/prestations/[slug]` et
`/realisations/[slug]`, qui sortirait la base du chemin de la requête.

**Toujours pas appliqués au 2026-08-12**, et vérifiés comme tels : pas de
`vercel.json` dans le dépôt, et `generateStaticParams` n'existe que sur
`/besoins/[cle]` — le build marque bien `/prestations/[slug]` et
`/realisations/[slug]` en dynamique. Ces mesures datent par ailleurs d'avant le
versement des 70 visuels : elles ne disent plus rien du poids réel des pages.

### Le contenu, du 10 au 12 août 2026

Le site est passé d'une maquette à un catalogue. Vingt-huit commits, dont l'essentiel
ne touche pas au code mais à ce que le site raconte :

- **17 réalisations** au lieu de 8, tirées des visuels Facebook (§8) ;
- **13 prestations**, les packs d'IGRID rejoignant les tarifs relevés sur l'ancien
  site : Écho 1, Écho 2, On l'allume, Pro, Calendriers et goodies, Visibilité+ ;
- **5 formations**, dont le cursus long Gradient et le cours du soir certifié, qui
  n'existaient nulle part sur l'ancien site ;
- **un mur de clients** — 4 institutions nommées séparément des 45 entreprises, parce
  que le titre de la section les oppose et qu'une section doit prouver ce qu'elle
  annonce ;
- l'accueil réécrit : couverture pleine largeur, école nommée dans la phrase qui dit
  ce qu'est IGRID, prix des packs annoncés avant `/prestations`.

Le seed SQL a été régénéré le même jour que `demonstration.ts` — les deux ne
divergent pas, et le contenu ci-dessus est bien celui servi en production.

### Revue de l'accueil rendu — 2026-08-12

Revue de l'accueil déployé, menée sur capture pleine page desktop puis vérifiée dans
le code. Sept points relevés, quatre corrigés (`511bcec`) :

- **les étiquettes étaient sous le seuil AA.** `#8c877e` à 11 px donnait 3,39:1 sur
  papier et 3,11:1 sur papier-creux, là où le texte de cette taille en exige 4,5.
  48 usages : tous les sur-titres de section, les sigles, les catégories et années
  des réalisations. Corrigé au jeton — `#706c65`, soit 4,96:1 et 4,55:1 ;
- **l'appel final était à l'échelle du titre de couverture**, donnant deux points
  culminants à la page. Ramené à `text-titre`, comme tous les autres h2 ;
- **sa respiration décrochait** aussi de celle des autres sections ;
- **la grille de réalisations préchargeait des tuiles hors écran** sur ses cinq
  points d'appel, dont quatre la placent loin sous la ligne de flottaison. Le
  préchargement devient une décision de l'appelant.

Trois hypothèses de cette revue ont été **démenties par le code** et sont consignées
pour qu'on ne les reprenne pas : le système de boutons existe bien
(`ui/Bouton.tsx`), le voile du héro à 65 % avait été mesuré et non choisi à l'œil, et
le pavé de noms clients est conforme en contraste — son défaut est de densité.

Restent ouverts, connus et non traités :

- **l'ordre de lecture de la grille.** Le multi-colonnes remplit la colonne 1 avant la
  2 : la première ligne visible n'est pas 1-2-3. Y remédier imposerait de figer un
  ratio d'image — ce que le portfolio refuse —, du JavaScript, ou un balisage dupliqué
  par point de rupture. Arbitrage consigné dans `CarteRealisation.tsx` ;
- **un commentaire faux dans `Entete.tsx`**, qui décrit un en-tête posé en
  transparence sur le héro alors qu'il est `sticky` dans le flux et ne s'y superpose
  jamais ;
- **le décalage de mise en page des tuiles non carrées** : `width`/`height` figés à
  1200 × 1200 avec `h-auto`, donc un carré réservé puis remplacé au chargement ;
- **une erreur ESLint préexistante**, `Entete.tsx:33`, `react-hooks/set-state-in-effect` ;
- **la composition des deux zones tarifaires.** L'abonnement et les packs se suivent
  sans que rien n'exprime leur relation : le visiteur ne sait pas si l'abonnement est
  un quatrième pack. C'est une décision de contenu, à prendre avec IGRID.

### Défauts corrigés depuis

- **Les liens « Articles » répondaient `404`**, dans le menu *et* dans le pied de
  page, en production comme en local. Un prospect qui cliquait depuis la navigation
  principale tombait sur une page d'erreur. Retirés avec le reste des articles.
- **La contradiction de ce document sur les articles** — rangés « dehors, assumé »
  en §7 mais listés « à faire » dans ce journal — est tranchée du côté du périmètre
  annoncé.

### Le tableau de bord — livré et éprouvé le 2026-08-12

Back-office piloté par schéma, conforme à la parade annoncée en §7 : une définition
déclarative par type de contenu dans `src/config/schemas-admin.ts`, dont découlent les
listes, les formulaires, la conversion vers la base et l'envoi de visuels.

Ce qui empêche cette approche d'être le piège de la liste blanche — un champ ajouté en
base que le formulaire ignorerait en silence — tient en trois contrôles, tous à la
compilation : le schéma doit couvrir **toutes** les clés du type moins `id`, et les
deux `switch` qui traduisent un champ, vers la base puis vers l'écran, se terminent sur
une affectation à `never`.

`src/proxy.ts` a été écrit au passage. Le fichier était **annoncé par un commentaire de
`services/supabase/serveur.ts` sans exister** : sans lui, un jeton expiré n'était jamais
renouvelé et l'administrateur se serait retrouvé déconnecté au bout d'une heure.

**Vérifié en le faisant tourner**, sur la base réelle :

- connexion complète ; l'écran « compte sans droit d'écriture » a joué son rôle au
  premier essai, le compte n'étant pas encore inscrit dans `administrateurs` ;
- `est_administrateur()` exposée en RPC et rendant `true` — le risque de `grant`
  manquant, envisagé, ne s'est pas matérialisé ;
- vue d'ensemble, liste et fiche rendues, sans une erreur au journal ;
- **une écriture réelle** : dépublication puis republication d'une réalisation,
  `modifie_le` passé à 16:15:48 UTC et compte public descendu à 16 puis remonté à 17 ;
- garde du proxy sur les cinq routes, mémorisation de la cible, et rejet des
  redirections ouvertes — `https://ailleurs`, `//ailleurs`, `/\ailleurs` et un chemin
  hors `/admin` retombent tous sur l'accueil du tableau de bord.

**Un défaut trouvé en relisant le journal, et corrigé** : les compteurs de la vue
d'ensemble rendaient `0` quand le comptage échouait. Un comptage interrompu affichait
donc « 0 » sur un catalogue de dix-sept réalisations, ce qui invitait à le ressaisir.
Ils rendent désormais `null`, affiché « — ».

**Ce qui reste à régler hors du dépôt** : la *Site URL* du projet Supabase pointe sur
`localhost`, et les origines de redirection ne sont pas déclarées. En l'état, un
courriel de récupération demandé depuis la production enverra IGRID sur sa propre
machine — c'est ce qui a fait échouer la première tentative.

### La conversion, éprouvée de bout en bout — 2026-08-13

Une demande a été déposée depuis l'écran `/devis`, puis relue dans `/admin/demandes`.
Le trajet complet a donc tourné : configurateur, action serveur, insertion en rôle
`anon` sous la policy de dépôt, accusé de réception conditionnant l'écran de succès,
et relecture par le seul compte qui en a le droit.

C'était la dernière ligne inscrite ici depuis le 10 août, et la plus lourde : le site
peut vendre.

**Le devenir d'une demande n'est volontairement pas traité** — arbitrage de Mohamed,
consigné le 2026-08-14 : le périmètre s'arrête au produit minimum viable, où le trajet
« un visiteur dépose, IGRID relit » suffit à prouver que le site vend. Deux suites
connues, à ouvrir avec IGRID et non à décider pour eux :

- **personne n'est prévenu.** La demande attend dans le tableau de bord qu'on aille la
  regarder. Ni courriel, ni notification — une demande déposée un vendredi soir peut
  dormir tout le week-end. Le canal à retenir se discute : au Bénin, une notification
  WhatsApp serait lue, un courriel probablement pas ;
- **rien ne limite les envois.** La policy autorise l'insertion à tout visiteur, ce qui
  est nécessaire, mais rien n'empêche d'en poster mille. Sans conséquence tant que
  l'adresse n'est pas publique ; à reprendre le jour où IGRID recevra du spam.

### Le repli retiré et le référencement posé — 2026-08-14

Deux chantiers menés le même jour, avant la présentation à IGRID.

**Le repli local a disparu** (§5.1). `modeDemonstrationLocale` et les huit branches qui
en dépendaient sont sorties de `services/contenus.ts`, le bandeau noir de
`(site)/layout.tsx` avec elles ; `src/data/demonstration.ts` est devenu
`catalogue-initial.ts` et `0001_donnees_demonstration.sql` est devenu
`0001_catalogue_initial.sql`. **Le seed régénéré est identique ligne pour ligne hors
en-tête** — 13 prestations, 17 réalisations, 5 formations : le renommage n'a rien perdu.
`id` a quitté le type source, où il n'était qu'un identifiant inventé jamais lu.

**Le référencement a été écrit de zéro** (§9) : plan du site, `robots.txt`, canoniques,
vignettes de partage, cinq familles de données structurées, ancrage local des titres, et
`generateStaticParams` sur les deux routes restées dynamiques.

**Ce qui a été réellement contrôlé**, sur `pnpm build` puis `pnpm start` en local :

- `pnpm lint` et `tsc --noEmit` sans erreur ; **53 pages pré-rendues** contre 17 ;
- `/sitemap.xml` : **42 URL**, soit exactement 5 + 7 + 13 + 17. Aucune sous `/admin` ;
- l'interrupteur d'indexation compilé **dans ses deux positions**, et les deux sorties
  relevées — voir le tableau du §9.1. C'est le seul contrôle qui comptait : une balise
  et un `robots.txt` qui divergent sont pires que pas de référencement du tout ;
- JSON-LD relu à la sortie sur trois pages — `ProfessionalService` avec adresse et
  téléphone, `BreadcrumbList` à trois niveaux, `Service` à 150 000 XOF sur l'abonnement,
  `Course` sur les formations, `CreativeWork` sur une réalisation ;
- `og:image` absolue sur l'accueil, remplacée par la couverture sur une fiche.

### Ce qui n'a toujours jamais tourné

- **Le référencement sur le déploiement.** Tout ce qui précède a été vérifié en local,
  sur une compilation de production, mais rien n'a encore été observé sur
  `igrid-phi.vercel.app`. Il faudra y relever `/sitemap.xml`, `/robots.txt` et une
  canonique après la prochaine mise en ligne — et poser `NEXT_PUBLIC_SITE_URL` sur
  Vercel, faute de quoi les URL absolues porteront l'adresse de repli écrite en dur.
- **Le cycle du courriel de réinitialisation**, qui dépend du réglage d'URL ci-dessus.
- **La branche croissante du calcul d'ordre proposé.** Le cas décroissant a été observé
  — 205 sur une nouvelle réalisation. La valeur négative attendue pour une prestation,
  une formation ou un témoignage n'a jamais été vue à l'écran.
- **Les correctifs de contraste et d'échelle du 2026-08-12**, à l'œil. L'alignement des
  témoignages, lui, a bien été confirmé sur le rendu, et le déploiement Vercel est
  vérifié — `/admin` répond en production et les témoignages y sont en ligne. Mais le
  passage de l'appel final à `text-titre` touche à la composition et n'a jamais été
  regardé par quelqu'un.

### Levé par Mohamed — 2026-08-14

Trois lignes sortent de la liste ci-dessus, non parce qu'un essai les a couvertes, mais
parce que Mohamed les a constatées lui-même. Consigné comme tel : l'observation vaut,
sa trace n'existe que dans cette ligne.

- **La modification et la suppression depuis le tableau de bord fonctionnent en
  production.** La création et l'envoi de visuel l'étaient déjà depuis le 2026-08-12.
  Les quatre opérations du back-office sont donc éprouvées.
- **Le rendu mobile convient.** Un défaut y avait été trouvé et corrigé — le panneau du
  menu, en `fixed`, était contenu par l'en-tête à cause de son `backdrop-filter`, ce qui
  lui donnait une hauteur calculée nulle : le menu s'ouvrait vide alors que ses liens
  étaient dans le DOM. Le correctif tient sur un vrai téléphone.
- **Le devenir des demandes de devis n'est pas un manque mais un choix de périmètre**,
  voir plus haut.

### Mis en ligne et contrôlé en production — 2026-08-14

Branche `feat/referencement-naturel-et-retrait-du-repli-local` mergée dans `main`, sur
accord explicite de Mohamed, et poussée : `origin/main` en `56554cc`. Relevé sur
<https://igrid-phi.vercel.app> après déploiement :

- `/robots.txt` sert `Disallow: /` — l'interrupteur est bien éteint en production ;
- `/sitemap.xml` : **42 URL**, l'accueil en tête ;
- accueil en `noindex, nofollow`, canonique absolue, `og:image` absolue ;
- **le bandeau de démonstration a disparu du HTML servi** — cherché, zéro occurrence ;
- données structurées servies sur une fiche de prestation, titre ancré localement :
  « Abonnement mensuel illimité à Cotonou — IGRID ».

**Latence, trois mesures par page, à comparer au 2026-08-10 :**

| Page | 2026-08-10 | 2026-08-14 |
|---|---|---|
| `/prestations/abonnement-mensuel` | 0,86 – 1,40 s, toujours `MISS` | **0,23 – 0,26 s**, `HIT` |
| `/realisations/[slug]` | dynamique, non mesurée | **0,25 – 0,77 s**, `HIT` |
| `/` | 0,42 s à chaud | **0,28 s**, `HIT` |

C'est l'effet du `generateStaticParams` : les fiches ne traversent plus l'Atlantique
pour interroger Dublin, elles sortent du cache de diffusion. Le levier `vercel.json`
avec `"regions": ["dub1"]` n'a donc plus d'urgence.

---

## 14. Si IGRID accepte — la marche à suivre

Écrit le 2026-08-14 pour la présentation du jour. Rien de ceci ne s'exécute sans
mandat écrit d'IGRID : leur domaine, leur hébergement, leur messagerie.

### 14.1 Ce que porte `igrid.media` aujourd'hui

Relevé en DNS public le 2026-08-14, sans aucune connexion à leur infrastructure :

| Enregistrement | Valeur | Ce que ça implique |
|---|---|---|
| `NS` | `ns1` / `ns2.dns-parking.com` | Zone DNS gérée chez Hostinger |
| `A` (apex et `www`) | `191.96.63.186` | Hébergement mutualisé Hostinger |
| `MX` | `mx1` / `mx2.hostinger.com` | **Leur messagerie professionnelle est sur ce domaine** |
| `TXT` | SPF incluant `spf.mx.hostinger.com`, `spf.flockmail.com`, `relay.mailchannels.net` | Trois expéditeurs autorisés, dont un service tiers |

**La ligne `MX` est celle qui décide de tout.** Une migration DNS menée sans elle coupe
la messagerie d'IGRID, et une messagerie coupée se remarque en une heure — pas le site.

### 14.2 Le vrai chiffre : 9 articles d'IGRID sur 2 225

Le constat du 2026-08-08 parlait de « plus de 100 articles de spam ». **Recompté le
2026-08-14 sur l'API REST publique, article par article et par tranche de date, c'est
d'un autre ordre.**

| Période | Cumul exposé | Ce qu'on y trouve |
|---|---|---|
| février – mars 2018 | **9** | Création de logo, Création d'affiche, Design d'étiquette, Roll-up, Abonnement mensuel — **le vrai contenu d'IGRID** |
| jusqu'à fin 2020 | 12 | trois de plus, sans rupture visible |
| jusqu'à fin 2021 | 85 | l'injection a commencé |
| jusqu'à fin 2022 | 1 555 | ~1 470 pages injectées dans la seule année 2022 |
| aujourd'hui | **2 225** | dont ~670 depuis 2023 |

**IGRID a publié 9 articles. Son site en expose 2 225.** Le reste est du casino, du
pari en ligne, de la contrefaçon de sneakers et du contenu pornographique, en turc, en
anglais et en russe.

Deux détails qui achèvent la démonstration :

- l'injection tourne **depuis janvier 2020 au plus tard** — six ans. Les seules dates
  de publication laissaient croire à 2021 ; la ventilation par auteur du §14.3 bis
  remonte à 2020 ;
- les titres récents portent le suffixe **`|igrid`** — la marque du client est collée
  dans les titres du spam. Ce n'est pas un squatteur de passage : c'est une ferme de
  contenu qui exploite délibérément l'autorité de leur domaine, et qui la signe.

Le plus récent est horodaté **2026-04-08** : l'injection est toujours active.

**Comment le dire sans les humilier** : ce n'est pas « votre site est mal fait », c'est
« votre site a été pris, et il travaille pour quelqu'un d'autre depuis cinq ans ». La
nuance décide de la suite de l'entretien.

### 14.3 Garder `igrid.media`, ne pas en acheter un autre

**Recommandation : conserver le domaine.** Trois raisons, dans l'ordre :

1. **La messagerie y est attachée.** Changer de domaine, c'est changer toutes leurs
   adresses professionnelles, sur toutes leurs cartes de visite, factures et devis.
2. **C'est leur marque.** `igrid.media` est ce qu'ils écrivent partout depuis 2018.
3. **Un nouveau domaine ne règle rien** : l'ancien resterait en ligne, sous leur nom,
   avec ses 2 225 pages de casino et de contrefaçon. On se retrouverait avec le pire des
   deux — une marque diluée sur deux adresses, et la pollution toujours indexée.

Le seul cas où en acheter un se discute : si le domaine subit une **action manuelle**
Google, visible dans la Search Console. À vérifier une fois l'accès obtenu, et pas
avant : c'est une donnée qu'ils sont seuls à pouvoir lire.

### 14.4 La bascule, dans l'ordre

Aucune étape ne se saute, et la 1 conditionne toutes les autres.

1. **Mandat écrit** d'IGRID, et sauvegarde complète de l'existant — fichiers
   WordPress et base — faite par eux ou en leur présence. On ne supprime rien tant
   que la nouvelle version n'a pas tourné plusieurs semaines.
2. **Changer les mots de passe** Hostinger, WordPress et messagerie. Le site est
   compromis depuis trois ans : tout identifiant qui y a servi est à considérer comme
   connu de l'attaquant, y compris ceux de la messagerie hébergée au même endroit.
3. **Abaisser le TTL** des enregistrements `A` du domaine à 300 s, quelques heures
   avant la bascule. C'est ce qui rend un retour en arrière rapide au lieu de subir
   une propagation de 24 h.
4. **Déclarer le domaine dans Vercel** (`igrid.media` et `www.igrid.media`), puis, **en
   gardant les serveurs de noms chez Hostinger**, ne modifier que deux lignes : le `A`
   de l'apex vers l'adresse fournie par Vercel, et le `CNAME` de `www` vers
   `cname.vercel-dns.com`. **Ne toucher ni aux `MX` ni aux `TXT`.**
   *Déplacer les serveurs de noms vers Vercel ou Cloudflare obligerait à recréer la
   zone entière à la main — et un `MX` oublié, c'est la messagerie d'IGRID par terre.
   Le gain ne vaut pas ce risque.*
5. **Poser les variables** sur Vercel : `NEXT_PUBLIC_SITE_URL=https://igrid.media` puis
   `NEXT_PUBLIC_SITE_INDEXABLE=true`, et redéployer. C'est le moment, et pas avant, où
   le site devient indexable (§9.1).
6. **Rediriger l'ancien contenu.** Les URL légitimes de l'ancien site — Offres,
   Réalisations, leurs rubriques — partent en `301` vers leur équivalent, pour que le
   peu d'autorité qui a survécu se reporte. Les URL de spam partent en `410 Gone` :
   c'est le code qui fait sortir une page de l'index le plus vite, là où un `404` laisse
   Google réessayer pendant des mois.
7. **Search Console** : valider la propriété, soumettre `/sitemap.xml`, demander le
   retrait en masse des URL de spam, et **lire le rapport d'actions manuelles**. C'est
   le seul endroit où l'on saura si le domaine a été sanctionné.
8. **Ne résilier l'hébergement Hostinger** qu'une fois la messagerie confirmée
   fonctionnelle et le site stable — et seulement si leur messagerie n'en dépend pas.

**Délai à annoncer honnêtement** : la bascule technique tient dans une journée, la
propagation DNS dans les 24 à 48 h. Le nettoyage de l'index, lui, se compte en
**semaines à plusieurs mois**. Promettre mieux serait mentir.

### 14.3 bis Par où c'est entré — ce que les données publiques établissent

Relevé le 2026-08-14 sur l'API REST publique, en lecture seule. Aucune tentative de
connexion, aucun envoi, aucune sonde d'intrusion : uniquement des `GET` sur ce que le
site sert à n'importe quel visiteur.

**Trois comptes publient sur ce site, et les 2 225 articles se répartissent ainsi :**

| Compte | Articles | Période | Nature |
|---|---|---|---|
| `aniketos` (id 1) | 240 | fév. 2018 → oct. 2023 | **9 légitimes** en 2018, puis **231 de spam** |
| `smith` (id 2) | **1 968** | janv. 2020 → sept. 2023 | spam intégral, du Forex russe aux casinos |
| `wpadmin` (id 8) | 17 | juin 2024 → avril 2026 | la vague récente, titres suffixés `\|igrid` |

**Trois constats que ce tableau impose :**

1. **Le compte d'origine d'IGRID a servi à publier 231 articles de spam**, les derniers
   le 2023-10-01 (Vulkan Vegas, Mostbet, en polonais et en russe). Ce n'est donc pas
   seulement un compte pirate ajouté à côté : **leurs propres identifiants ont été
   utilisés.**
2. **L'accès dure depuis janvier 2020 au plus tard** — six ans, pas cinq comme estimé
   plus haut à partir des seules dates de publication.
3. **Trois comptes se succèdent sans se recouvrir** : `smith` s'arrête fin septembre
   2023, `aniketos` le 1er octobre 2023, et `wpadmin` reprend en juin 2024. Cette
   succession dit une chose précise — **à chaque fois qu'un canal a été fermé, un autre
   est apparu.** Le site a été nettoyé en surface, jamais assaini.

**Deux éléments de contexte, également publics :**

- **`xmlrpc.php` répond** (`405 — accepts POST requests only`, donc actif). C'est le
  canal historique de publication automatisée en masse, et celui qui permet d'essayer
  de nombreux mots de passe en une seule requête.
- **L'inscription publique est fermée** (`registration=disabled`). Les comptes `smith`
  et `wpadmin` n'ont donc pas pu être créés par le formulaire d'inscription : ils ont
  été créés **avec des droits d'administrateur déjà en main**, ou par du code.
- Tout le spam atterrit dans la **catégorie 1**, la catégorie par défaut, là où le
  contenu légitime de 2018 est rangé en catégories 3 et 6. Personne ne trie : c'est
  scripté.

**Ce qui reste supposé, et doit être présenté comme tel.** Le vecteur *initial* ne se
déduit pas de l'extérieur. Les trois hypothèses ordinaires sont une extension ou un
thème vulnérable, un mot de passe administrateur faible ou réutilisé, et une attaque en
force via `xmlrpc.php`. Les départager exige trois choses côté serveur, qu'IGRID seule
peut fournir :

- la date d'inscription des comptes 2 et 8 (`wp_users.user_registered`) ;
- les journaux d'accès autour de ces dates ;
- la date de modification des fichiers PHP, qui révèle les portes dérobées déposées.

**Ce que ça change pour la suite.** Supprimer les 2 216 articles ne réparerait rien :
la succession des trois comptes prouve que la suppression a déjà été tentée et que
l'accès est resté. On ne nettoie pas un site dont on ne peut plus établir l'intégrité,
on le reconstruit — ce qui est précisément la proposition.

Et cela durcit l'étape 2 du §14.4 : il ne s'agit pas seulement de changer les mots de
passe, mais de **considérer le serveur entier comme compromis**. Aucun fichier de
l'ancien site ne doit être recopié vers le nouveau, la messagerie hébergée au même
endroit est à traiter comme exposée, et si d'autres sites vivent sous le même compte
Hostinger, ils sont à vérifier aussi.

### 14.5 « Est-ce que ça peut se reproduire ? »

La question sera posée. La réponse honnête est *non par le même chemin*, et surtout
*plus en silence*.

**Ce qui disparaît.** L'injection actuelle exploite ce qu'est un WordPress : du PHP
exécuté à chaque visite, des extensions tierces, un système de fichiers inscriptible et
une base accessible depuis le web. Le nouveau site n'a rien de tout cela — les pages
sont **pré-calculées et servies depuis un cache de diffusion**. Il n'y a pas de code à
exécuter pour un visiteur, donc pas de faille d'extension à exploiter. C'est la même
raison qui explique les 0,25 s du §13 : ce qui rend le site rapide est ce qui le rend
difficile à compromettre.

**Ce qui reste, et qu'il faut nommer.** Trois comptes : GitHub, Vercel, Supabase, plus
le compte administrateur du tableau de bord. Une compromission exigerait de **voler un
identifiant**, pas d'exploiter une extension non mise à jour. Parades : double
authentification sur les trois services, un seul compte administrateur inscrit en base,
et la sécurité au niveau ligne qui limite déjà ce qu'un jeton public peut faire.

**Ce qui change vraiment, c'est la détectabilité.** Le spam actuel a tenu trois ans
parce que personne ne regardait. Ici, le contenu vit dans une base dont IGRID voit tout
le catalogue sur un seul écran, et le site se reconstruit depuis le dépôt Git : une
modification non voulue se voit dans l'historique et s'annule par un redéploiement.
Trois ans d'injection invisible ne sont plus possibles.

**Ce qu'il ne faut pas promettre** : « inviolable ». Aucun système ne l'est. Ce qu'on
peut tenir : plus de surface d'exécution exposée, un inventaire de comptes qui tient sur
trois lignes, et un retour à l'état sain en une commande.
