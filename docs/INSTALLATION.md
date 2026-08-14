# Installation d'un projet Supabase de zéro

Procédure **rejouée intégralement** et vérifiée en base réelle. Les pièges rencontrés
sont consignés à l'étape où ils se produisent : ce sont eux qui coûtent une demi-journée
quand on les découvre seul.

À suivre telle quelle pour reconstruire un environnement, en développement comme en
production.

---

## 1. Créer le projet Supabase

Choisir la région la plus proche des visiteurs. Le projet de référence a été créé en
`eu-west-1`.

**Pour se connecter en `psql` : Connect > Session pooler, port 5432.** La connexion
directe n'écoute qu'en IPv6 et échoue sur la plupart des accès résidentiels. Ce n'est pas
une panne du projet, c'est le mode de connexion qui est le mauvais.

---

## 2. Exécuter les migrations, dans l'ordre

```
supabase/migrations/0001_schema_initial.sql
supabase/migrations/0002_besoins_formations.sql
supabase/migrations/0003_retirer_articles.sql
```

> **Piège.** L'éditeur SQL de Supabase enveloppe chaque script dans une transaction. Si
> le bloc de fin de `0001`, celui qui pose les policies sur le stockage, échoue en
> `42501: must be owner of table objects` — ce qui dépend de l'âge du projet —, **tout le
> schéma est annulé** et on croit à tort la migration cassée.
>
> Le cas échéant : créer le bucket `visuels` en public depuis Storage, puis y poser à la
> main les deux policies de fin de `0001` (lecture publique du bucket, écriture réservée
> à `est_administrateur()`).

`0003` supprime la table `articles`, créée par `0001`. C'est voulu : la rubrique
rédactionnelle a été retirée du périmètre. Ne pas recréer la table.

### Vérifier que le schéma est réellement en place

Un schéma à moitié appliqué se comporte normalement jusqu'au jour où il ne le fait plus.
Après exécution, contrôler :

- **6 tables** — `administrateurs`, `prestations`, `realisations`, `formations`,
  `temoignages`, `demandes` ;
- **RLS active sur toutes** ;
- **13 policies** — 8 sur les tables de contenu, 3 sur `demandes`, 2 sur
  `storage.objects` ;
- **3 index GIN** sur les colonnes `besoins` ;
- le bucket **`visuels`** existe et est public.

---

## 3. Peupler le catalogue de départ

```bash
pnpm seed:sql
```

puis exécuter `supabase/seeds/0001_catalogue_initial.sql`.

**Ne rien téléverser dans le bucket à cette étape** : les visuels du catalogue initial
sont des chemins relatifs servis depuis `public/`. Le bucket ne sert qu'aux visuels
envoyés plus tard depuis le tableau de bord.

> Le seed commence par vider `prestations`, `realisations` et `formations`. **À n'exécuter
> que sur une base neuve** : sur une base en service, il effacerait ce qu'IGRID a publié.

---

## 4. Créer le compte administrateur

1. **Authentication > Users > Add user**, avec **Auto Confirm User coché**.
2. Puis, en SQL :

```sql
insert into administrateurs (utilisateur_id) values ('<uuid-du-compte>');
```

> **Sans cette seconde ligne, `est_administrateur()` rend `false`, y compris pour le
> compte qui vient d'être créé.** Le tableau de bord affiche alors l'écran « compte sans
> droit d'écriture », et l'on croit à une erreur d'authentification alors que
> l'authentification a parfaitement fonctionné.

Ajouter un second administrateur ne demande qu'une ligne de plus dans cette table :
aucune migration, aucun identifiant en dur dans le code.

---

## 5. Renseigner l'environnement

Copier `.env.local.example` en `.env.local` et remplir les valeurs — voir le tableau du
[README](../README.md#variables-denvironnement).

**Redémarrer `pnpm dev` après coup.** `next.config.ts` calcule au démarrage l'hôte
autorisé pour les images distantes, à partir de `NEXT_PUBLIC_SUPABASE_URL` ; un
rechargement à chaud ne suffit pas, et les images resteraient cassées sans message
explicite.

---

## Les secrets, et leurs trois traitements distincts

| Secret | Traitement |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Publics.** Ils partent dans le navigateur, c'est prévu. Ce sont les policies qui protègent les données, pas leur discrétion. |
| Chaîne de connexion `postgres` | Accès complet, **au-dessus** de la sécurité au niveau ligne. Vit dans `.env.local`, jamais dans `.env.local.example` qui est versionné, jamais dans une conversation. |
| Clé `service_role` | **Contourne toutes les policies.** Ne se transmet pas et ne se met nulle part dans ce dépôt. |

**Un secret qui a transité par un canal non sûr est compromis : il se remplace, il ne se
surveille pas.**

---

## Après la mise en service

- **Renseigner la *Site URL* du projet** (Authentication > URL Configuration) et déclarer
  les origines de redirection. Tant qu'elle pointe sur `localhost`, un courriel de
  réinitialisation de mot de passe demandé depuis la production renvoie l'utilisateur sur
  sa propre machine. C'est ce qui a fait échouer la première tentative.
- **Le palier gratuit suspend un projet après 7 jours sans requête.** Un site peu visité
  peut donc se retrouver hors service précisément le jour où quelqu'un s'y intéresse. À
  surveiller, ou à faire disparaître en passant sur un palier payant.