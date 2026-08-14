# Mise en ligne et bascule du nom de domaine

Deux sujets : déployer, puis faire pointer `igrid.media` sur le nouveau site sans rien
casser au passage.

La seconde partie est celle qui demande de l'attention. **La messagerie professionnelle
d'IGRID est attachée au même nom de domaine que le site** : une bascule DNS menée sans
précaution coupe les e-mails, et une messagerie coupée se remarque en une heure — le
site, non.

---

## 1. Déploiement

Le projet est prévu pour Vercel, sans configuration particulière : `pnpm build` suffit,
et la détection automatique du cadre fait le reste.

**Variables à poser sur le déploiement** (voir le
[README](../README.md#variables-denvironnement)) :

| Variable | Valeur |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | adresse du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | clé publique du projet |
| `NEXT_PUBLIC_SITE_URL` | adresse publique définitive, sans barre finale |
| `NEXT_PUBLIC_SITE_INDEXABLE` | `true` seulement quand le contenu est validé |

`pnpm build` **interroge la base** pour pré-rendre les fiches : sans les deux variables
Supabase, la compilation échoue. C'est délibéré — voir
[`ARCHITECTURE.md`](ARCHITECTURE.md#2-un-seul-chemin-de-lecture).

Les variables `NEXT_PUBLIC_` sont lues **à la compilation**. En changer une impose un
redéploiement, pas un simple redémarrage.

---

## 2. Ce que porte `igrid.media` aujourd'hui

Relevé en DNS public le 2026-08-14. À revérifier avant toute intervention : ces valeurs
auront peut-être changé.

| Enregistrement | Valeur | Ce qu'il fait |
|---|---|---|
| `NS` | `ns1` / `ns2.dns-parking.com` | zone DNS gérée chez Hostinger |
| `A` (apex et `www`) | `191.96.63.186` | hébergement mutualisé |
| `MX` | `mx1` / `mx2.hostinger.com` | **la messagerie** |
| `TXT` | SPF incluant `spf.mx.hostinger.com`, `spf.flockmail.com`, `relay.mailchannels.net` | expéditeurs autorisés |

---

## 3. La bascule, dans l'ordre

Aucune étape ne se saute.

### 1. Sauvegarder l'existant

Fichiers et base de l'ancien site WordPress. Ne rien supprimer tant que le nouveau site
n'a pas tourné plusieurs semaines.

### 2. Renouveler les accès

L'ancien site a hébergé du contenu injecté par un tiers pendant plusieurs années, publié
en partie **sous le compte d'origine du site**. Tout identifiant ayant servi sur ce
serveur doit être considéré comme connu : hébergeur, site, et **messagerie, hébergée au
même endroit**.

Si d'autres sites vivent sous le même compte d'hébergement, les vérifier également — la
contamination croisée est la norme en mutualisé.

### 3. Abaisser le TTL

Passer les enregistrements `A` du domaine à **300 secondes**, quelques heures avant la
bascule. C'est ce qui rend un retour en arrière immédiat, au lieu de subir une
propagation de 24 heures sur une erreur.

### 4. Changer deux lignes, et deux seulement

Déclarer `igrid.media` et `www.igrid.media` dans le projet Vercel, puis, **en gardant les
serveurs de noms chez l'hébergeur actuel** :

- l'enregistrement `A` de l'apex vers l'adresse fournie par Vercel ;
- le `CNAME` de `www` vers `cname.vercel-dns.com`.

> **Ne toucher ni aux `MX` ni aux `TXT`.**
>
> Déplacer les serveurs de noms vers Vercel ou Cloudflare obligerait à recréer la zone
> entière à la main. C'est exactement le scénario où un `MX` est oublié — et où la
> messagerie d'IGRID tombe. Le gain ne vaut pas ce risque.

### 5. Ouvrir aux moteurs de recherche

`NEXT_PUBLIC_SITE_INDEXABLE=true`, puis redéployer. Voir
[`REFERENCEMENT.md`](REFERENCEMENT.md).

### 6. Traiter les anciennes URL

Deux traitements distincts, et les confondre coûte cher :

- **`301`** vers l'équivalent, pour les URL légitimes de l'ancien site — Offres,
  Réalisations et leurs rubriques. C'est ce qui reporte l'autorité accumulée.
- **`410 Gone`** pour les URL de contenu injecté. C'est le code qui fait sortir une page
  de l'index le plus vite ; un `404` laisse Google réessayer pendant des mois.

### 7. Search Console

Valider la propriété du domaine, soumettre `/sitemap.xml`, demander le retrait en masse
des anciennes URL, et **lire le rapport d'actions manuelles** — c'est le seul endroit qui
dira si le domaine a été sanctionné.

### 8. Résilier l'ancien hébergement

Seulement après avoir confirmé que la messagerie fonctionne toujours, et seulement si
elle n'en dépend pas.

---

## 4. Délais réalistes

| Étape | Durée |
|---|---|
| Bascule technique | une journée |
| Propagation DNS | 24 à 48 heures |
| Nettoyage de l'index par Google | **semaines à plusieurs mois** |

Le dernier délai ne se raccourcit pas. Le `410` et le retrait en masse l'accélèrent ; ils
ne le suppriment pas.

---

## 5. Vérifier après la bascule

Sur le domaine définitif, pas en local :

```bash
curl -s https://igrid.media/robots.txt
curl -s https://igrid.media/sitemap.xml | grep -c "<loc>"
curl -s https://igrid.media/ | grep -oE '<meta name="robots"[^>]*>'
curl -s -o /dev/null -w "%{http_code}\n" https://igrid.media/besoins/inexistant   # doit rendre 404
```

Et surtout : **envoyer et recevoir un e-mail sur une adresse du domaine.** C'est le seul
contrôle qui compte vraiment le jour de la bascule.