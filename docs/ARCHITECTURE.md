# Architecture

Ce document explique **pourquoi** le projet est construit ainsi. Ce que fait le code se
lit dans le code ; ce qui suit est ce qui ne s'y lit pas, et qu'on redécouvre autrement
en cassant quelque chose.

---

## 1. Le site est organisé par besoin client, pas par catalogue interne

Sept portes d'entrée, définies en **code** dans `src/config/besoins.ts` et non en base,
parce qu'elles déterminent des URL : une clé qui changerait casserait des liens
partagés.

| Clé | Intitulé |
|---|---|
| `identite` | Je lance une marque |
| `visibilite-rue` | Je dois être vu dans la rue |
| `reseaux-sociaux` | Mes réseaux sociaux sont vides |
| `produit-emballage` | J'ai un produit à habiller |
| `application` | J'ai besoin d'une application ou d'un site |
| `support-imprime` | J'ai un document à imprimer |
| `monter-en-competence` | Je veux apprendre à le faire moi-même |

Le parcours est : **besoin → prestations rattachées, avec leur fourchette de prix →
réalisations comparables → devis.**

Prestations, réalisations *et* formations portent chacune une colonne `besoins`. Les
formations l'ont acquise par la migration `0002`, et ce n'était pas cosmétique : sans
elle, `/besoins/monter-en-competence` annonçait qu'aucune prestation ne répondait à ce
besoin alors que trois formations existaient pour lui. La septième porte d'entrée du
site était un cul-de-sac.

La correspondance vit en base et non en dur dans la page, pour qu'une formation puisse
un jour relever aussi d'un autre besoin.

---

## 2. Un seul chemin de lecture

`src/services/contenus.ts` lit **toujours** Supabase. Il n'existe aucun repli sur un
catalogue local.

Un tel repli a existé, et il a été retiré. La raison de son retrait est le scénario
qu'il rendait possible : une variable d'environnement oubliée sur un déploiement, et le
site sert un catalogue figé en ayant l'air parfaitement normal. Personne ne s'en aperçoit
— surtout pas IGRID, qui continue de publier depuis son tableau de bord et voit ses
modifications disparaître sans message d'erreur.

Sans configuration, `clientPublic()` lève. **Échouer bruyamment vaut mieux que servir un
mensonge en silence.**

### Les tris se terminent tous par `cree_le`, et ce n'est pas un ornement

`ordre` vaut zéro par défaut et rien n'oblige à le renseigner : six témoignages saisis
d'affilée portent donc tous la même valeur. Sur des ex æquo, Postgres ne promet aucun
ordre — il peut différer d'une requête à l'autre.

Une page qui n'affiche qu'une partie de la liste montrait alors des entrées différentes
à chaque revalidation, sans qu'aucun contenu ait changé. Le cas s'est produit dès la
première saisie réelle.

### Les échecs de lecture laissent une trace greppable

`[igrid.lecture.echec]` est un motif de journal stable, sur lequel une alerte peut
s'accrocher. Sans lui, une panne Supabase se traduirait par des pages vides silencieuses
— le pire des cas, puisque le site paraît en ligne et ne vend rien.

---

## 3. Modèle de données

Fichiers : `supabase/migrations/`, à exécuter **dans l'ordre**. Le miroir TypeScript est
`src/types/contenus.ts`, et toute modification du schéma s'y répercute **dans le même
commit** : un type qui ment est pire qu'une absence de type, parce qu'il fait taire le
compilateur exactement là où on aurait eu besoin de lui.

| Table | À savoir |
|---|---|
| `administrateurs` | Table d'autorisation. Aucun identifiant en dur : ajouter un second administrateur ne demande pas de migration. |
| `prestations` | Bornes de prix **nullables**. `null` signifie « sur devis » et s'affiche comme tel. Jamais de prix inventé. |
| `realisations` | `visuels text[]`, au moins un par contrainte. La couverture est **dérivée** du premier visuel si elle n'est pas renseignée, pas dupliquée. |
| `formations` | Porte un `besoins` comme les deux précédentes, depuis la migration `0002`. |
| `temoignages` | |
| `demandes` | Réponses du configurateur en `jsonb` : les questions évolueront plus vite que le schéma. |

**La table `articles` a existé puis a été retirée** par la migration `0003`. Elle
apparaît donc dans `0001` : c'est normal, ne pas la recréer. Une rubrique rédactionnelle
suppose un éditeur de texte riche dans le tableau de bord, donc un CMS maison — le poste
le plus cher à écrire *et* à maintenir, pour la partie du site qui aurait été la moins
alimentée.

### Deux garde-fous posés en base

- Le domaine `cle_besoin` **rejette une clé inconnue à l'écriture**. Une clé fausse doit
  échouer au moment de la saisie, pas se découvrir plus tard sous forme de page vide.
- La contrainte `demandes_un_moyen_de_reponse` rejette une demande qui n'a ni téléphone
  ni email. Une demande qu'on ne peut pas rappeler n'est pas une demande.

### Index

Un index GIN sur chaque colonne `besoins` : le filtrage par besoin est le geste central
du site, servi par les appels `contains()` de `contenus.ts`. Un index partiel sur
`publie` accompagne chaque table de contenu.

---

## 4. Sécurité au niveau ligne

**Elle est active sur les sept tables**, et c'est elle qui protège les données — pas le
code. `contenus.ts` ne répète volontairement pas le filtre `publie` : le dupliquer
donnerait l'illusion que c'est le code qui protège, et laisserait croire qu'on peut le
retirer sans conséquence.

Treize policies, réparties ainsi :

- **Tables de contenu** (`prestations`, `realisations`, `formations`, `temoignages`) —
  deux policies chacune, engendrées par une boucle dans `0001` : lecture publique de ce
  qui est `publie` *ou* de tout pour un administrateur, écriture réservée à
  l'administrateur. Un contenu dépublié disparaît donc du site **et reste visible dans
  le tableau de bord**.
- **`demandes`** — trois policies, et c'est le point le plus sensible du schéma :
  l'insertion est ouverte à tout visiteur (il le faut, le formulaire est public), mais
  **la lecture est réservée à l'administrateur**. Sans cette asymétrie, le carnet de
  prospects d'IGRID serait lisible par n'importe qui via l'API.
- **`storage.objects`** — deux policies : lecture publique du bucket `visuels`, écriture
  réservée à l'administrateur.
- **`administrateurs`** — RLS active, **aucune policy**. Personne ne lit ni n'écrit cette
  table par l'API ; elle ne se modifie qu'en SQL. C'est délibéré.

La fonction `est_administrateur()` porte cette logique et doit rester exposée en RPC :
le tableau de bord l'appelle pour décider ce qu'il affiche.

---

## 5. Le tableau de bord est piloté par schéma

Quatre types de contenu, quatre CRUD complets — écrits une seule fois.

Une définition déclarative par type dans `src/config/schemas-admin.ts`, dont découlent
les écrans de liste, les formulaires, la conversion vers la base et l'envoi de visuels.
**Ajouter un cinquième type coûte une dizaine de lignes.**

### Ce qui empêche cette approche d'être un piège

Une liste blanche de champs recopiés à la main passe toujours le premier test et perd
silencieusement tout champ ajouté ensuite. Trois contrôles l'évitent, **tous à la
compilation** :

1. le schéma doit couvrir **toutes** les clés du type, moins `id` ;
2. le `switch` qui traduit un champ vers la base se termine sur une affectation à
   `never` ;
3. celui qui le traduit vers l'écran aussi.

Ajouter une colonne sans l'ajouter au schéma ne compile pas. C'est le seul mécanisme qui
tienne dans la durée.

Le même piège avait déjà coûté quelque chose ailleurs : le générateur de seed énumérait
ses colonnes à la main et a perdu `image_url` sur les prestations et `couverture` sur les
réalisations. Il déduit désormais ses colonnes de l'union des clés de **toutes** les
lignes — pas de la première, une clé absente d'un seul enregistrement suffirait sinon à
faire disparaître la colonne pour tous les autres.

### La session administrateur

`src/proxy.ts` garde les routes `/admin`, renouvelle le jeton et mémorise la cible
demandée. **Sans lui, un jeton expiré n'est jamais renouvelé** et l'administrateur se
retrouve déconnecté au bout d'une heure.

Il rejette aussi les redirections ouvertes : `https://ailleurs`, `//ailleurs`,
`/\ailleurs` et tout chemin hors `/admin` retombent sur l'accueil du tableau de bord.

Deux clients Supabase côté serveur, et la distinction compte : les pages publiques ne
portent **jamais** la session de l'administrateur. Sinon les brouillons qu'il est en train
d'écrire apparaîtraient sur le site pour lui seul — et il croirait avoir publié.

---

## 6. Rendu et fraîcheur

Les pages publiques portent `revalidate = 60`. Le contenu change quand IGRID publie, pas
à chaque visite : une minute de fraîcheur évite d'interroger Supabase à chaque chargement
tout en donnant l'impression d'une publication immédiate.

Les actions du tableau de bord appellent `revalidatePath("/", "layout")`. Sans cet appel,
IGRID publierait et ne verrait rien changer pendant une minute — ce qui se lit comme une
panne.

Les fiches de prestation et de réalisation sont **pré-rendues à la compilation**
(`generateStaticParams`). Un contenu publié après coup reste servi à la demande puis mis
en cache. Voir [`REFERENCEMENT.md`](REFERENCEMENT.md) pour ce que cela change en latence.

---

## 7. Le catalogue initial n'est pas le contenu du site

`src/data/catalogue-initial.ts` ne sert **plus** le site. Il existe pour deux raisons :
engendrer le seed SQL d'une base neuve, et garder consignée la provenance de chaque
donnée.

```
pnpm seed:sql   →   supabase/seeds/0001_catalogue_initial.sql
```

Le fichier SQL porte un en-tête « FICHIER GÉNÉRÉ » et **ne doit jamais être édité à la
main**. Le script s'appuie sur le retrait de types natif de Node : ajouter un import de
valeur dans `catalogue-initial.ts` le casserait. C'est aussi pourquoi `tsconfig.json`
active `allowImportingTsExtensions` — sans cette option, `next build` échoue en `TS5097`.

**Une fois le seed passé, ce fichier ne fait plus foi.** Le contenu qui compte est celui
de la base, qu'IGRID modifie depuis son tableau de bord. Le seed efface les trois tables
avant de réinsérer : à ne rejouer que sur une base neuve.

---

## 8. Direction artistique, et pourquoi elle est monochrome

Blanc chaud (`#faf9f7`), encre (`#0e0e0d`), échelle de gris. Aucun accent coloré hors
états interactifs.

Ce n'est pas une économie de moyens. Le logo d'IGRID est monochrome, et **chaque
réalisation affichée porte la couleur d'un client** — le or de All Nine, le rouge de Ruby
Store, le vert d'OrdiaK. Une interface qui apporterait sa propre couleur entrerait en
concurrence avec chaque visuel de la page.

Si IGRID impose plus tard une couleur de marque, elle se pose sur le seul jeton
`--color-accent`.

Typographie : **Instrument Sans** pour tout le texte, **JetBrains Mono** réservé aux
étiquettes — catégorie, année, numérotation. Le crénage négatif croît avec la taille des
titres.

Les étiquettes utilisent le jeton `#706c65` et non un gris plus clair : à 11 px, le ton
précédent tombait à 3,39:1 sur le fond papier, sous le seuil AA de 4,5 exigé pour cette
taille. Ne pas l'éclaircir « pour la finesse » — 48 usages en dépendent.

---

## 9. Ce qui reste ouvert

Consigné pour ne pas être redécouvert :

- **L'ordre de lecture de la grille de réalisations.** Le multi-colonnes remplit la
  colonne 1 avant la 2 : la première ligne visible n'est pas 1-2-3. Y remédier imposerait
  de figer un ratio d'image — ce qu'un portfolio refuse —, du JavaScript, ou un balisage
  dupliqué par point de rupture. Arbitrage consigné dans `CarteRealisation.tsx`.
- **Une demande de devis ne prévient personne.** Elle attend dans le tableau de bord.
  Le canal reste à choisir avec IGRID : au Bénin, une notification WhatsApp serait lue,
  un courriel probablement pas.
- **Rien ne limite les envois** sur le formulaire public. La policy autorise l'insertion
  à tout visiteur, ce qui est nécessaire, mais rien n'empêche d'en poster mille. À
  reprendre le jour où le site recevra du spam.
- **La composition des deux zones tarifaires** de l'accueil : l'abonnement et les packs
  se suivent sans que rien n'exprime leur relation. C'est une décision de contenu, à
  prendre avec IGRID.