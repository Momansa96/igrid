# Note à la direction d'IGRID

**Ce fichier est la note remise au dirigeant.** Il n'en existe pas d'autre version : ce
qui doit changer change ici. Deux copies tenues à la main divergent toujours, et c'est
celle qu'on ne relit pas qui part chez le client.

Établie le **2026-08-14**. Tout ce qu'elle avance vient du plan de refonte
(`PLAN_REFONTE_IGRID.md`, §2, §9, §14) et a été relevé en lecture seule sur des données
publiquement accessibles.

---

## Ce qui a guidé la rédaction

Quatre contraintes, reprises du §11 du plan, et qui expliquent des choix qui pourraient
sinon sembler timides :

- **Ne jamais dire « c'est moche ».** Le dirigeant est graphiste, et son agence vend
  l'image. Le site est jugé sur ce qu'il vend, jamais sur le goût.
- **Ouvrir par l'histoire**, pas par l'incident. Il avait proposé un poste à Mohamed ;
  le rappeler dit en une phrase : je vous respecte, j'avais une raison de décliner,
  j'ai progressé.
- **Le spam est un incident, pas une faute.** La formulation retenue est « votre site a
  été pris, et il travaille pour quelqu'un d'autre » — jamais « votre site est mal
  entretenu ».
- **Ne rien promettre qui ne soit vérifié.** Pas de délai d'indexation enjolivé, pas
  d'« inviolable », et la sanction Google présentée comme un risque à vérifier
  ensemble, puisque seule leur Search Console peut le dire.

Aucun titre d'article de spam n'est reproduit : les catégories suffisent à établir le
fait, les citer relèverait de l'étalage.

---

## Objet

Deux choses : ce qui a été trouvé sur `igrid.media`, et ce qui a été construit pour le
remplacer. La première est un incident dont Mohamed n'est pas responsable ; la seconde
un travail déjà fait, montré avant toute discussion de prix.

## Pourquoi cette note

Le dirigeant avait proposé à Mohamed de rejoindre l'agence pendant sa formation.
Refus, parce que le poste était exclusivement WordPress. La conversation a repris au
salon de l'emploi, avec la promesse de participer à la refonte du site. Cette note
tient la promesse — et signale au passage ce qui a été découvert en préparant le
travail.

## Le signalement

Relevé le 2026-08-14 sur l'API REST publique de leur WordPress, lisible par quiconque
sans mot de passe.

| Chiffre | Ce qu'il compte |
|---|---|
| **2 225** | articles publiés sous leur domaine |
| **9** | écrits par IGRID, en février et mars 2018 |
| **6 ans** | d'injection continue, depuis janvier 2020 |
| **avril 2026** | date du dernier article injecté |

Les 2 216 autres sont des pages de casino, de paris sportifs, de contrefaçon de
chaussures et de contenu pour adultes, en turc, russe, polonais et anglais. Une page au
nom explicitement pornographique est publiée sous le domaine. Le texte en russe visible
sur leur page « Offres » n'est pas un défaut d'affichage : c'est du contenu injecté.

### Trois comptes, dont le leur

| Compte | Articles | Période | Nature |
|---|---|---|---|
| `aniketos` | 240 | fév. 2018 → oct. 2023 | **les 9 légitimes**, puis 231 de spam |
| `smith` | 1 968 | janv. 2020 → sept. 2023 | spam intégral |
| `wpadmin` | 17 | juin 2024 → avr. 2026 | la vague récente, toujours active |

**231 articles de spam ont été publiés sous le compte d'origine du site** : ce n'est pas
seulement un intrus ajouté à côté, leurs propres identifiants ont servi.

La chronologie est le point le plus lourd : `smith` s'arrête le 30 septembre 2023,
`aniketos` le 1er octobre, `wpadmin` reprend en juin 2024. Trois canaux qui se succèdent
sans se chevaucher — **à chaque accès fermé, un autre est réapparu.** Le site a déjà été
nettoyé en surface ; l'accès n'a jamais été refermé.

### Ce qui n'a pas été fait, et pourquoi

Aucune tentative de connexion, aucune correction, aucune intervention. Uniquement des
lectures de pages que leur serveur remet à tout visiteur.

Conséquence assumée et dite dans la note : **le vecteur initial reste inconnu.** Les
trois causes habituelles — extension vulnérable, mot de passe faible ou réutilisé,
attaque automatisée sur un canal de publication resté ouvert (vérifié actif chez eux) —
ne se départagent qu'avec trois éléments de leur côté : date de création des comptes
`smith` et `wpadmin`, journaux d'accès de l'hébergeur, dates de modification des
fichiers.

## Ce que ça leur coûte

- **La réputation** — une agence de création visuelle qui héberge du casino sous son
  domaine.
- **Le référencement** — risque de sanction, à confirmer dans leur Search Console.
  Présenté comme un risque, jamais comme un fait établi.
- **Les ventes** — l'abonnement à 150 000 F, seul produit récurrent du catalogue, est
  enterré dans une liste de prix ; le Pack Visibilité+ de juillet n'existe pas sur le
  site ; le pied de page affiche encore « Copyright 2018 ».

Leur page Facebook montre une agence qui travaille en 2026, leur site une agence arrêtée
en 2018.

## Ce qui existe déjà

En ligne, privé et non indexé : <https://igrid-phi.vercel.app>

17 réalisations tirées de leurs propres visuels Facebook, 13 prestations chiffrées,
5 formations dont deux absentes de leur site actuel, 7 entrées par besoin client.

Deux points mis en avant plus que les autres, parce que ce sont eux qui décident :

- **un tableau de bord qu'ils tiennent seuls** — un site qu'on ne peut pas mettre à jour
  redevient celui de 2018 ;
- **un demandeur de devis en quatre questions**, qui exploite le fait rare que leurs
  tarifs soient publics.

**0 F par mois** de fonctionnement, et le code leur appartient : aucun abonnement de
maintenance, aucune dépendance à Mohamed.

## La bascule proposée

Recommandation : **garder `igrid.media`**. Leur messagerie professionnelle y est
attachée, c'est leur marque depuis 2018, et un domaine neuf laisserait l'ancien en ligne
sous leur nom avec ses 2 216 pages toujours visibles.

1. Sauvegarde complète de l'existant, faite par eux ou en leur présence.
2. Changement de tous les mots de passe — hébergeur, site, **messagerie**, hébergée au
   même endroit donc concernée.
3. Bascule du domaine : deux lignes changent, **et uniquement celles qui désignent le
   site**. Celles qui font fonctionner leurs e-mails ne sont pas touchées — présenté
   dans la note comme la précaution la plus importante de l'opération, parce qu'elle
   l'est.
4. Ouverture aux moteurs de recherche, jamais activée jusque-là.
5. Redirection des anciennes adresses, signalement des pages injectées à Google.

Délais annoncés sans être enjolivés : bascule en une journée, propagation 24 à 48 h,
nettoyage de l'index **en semaines à plusieurs mois**.

## Ce qui n'est pas promis

- Aucun site n'est inviolable. Ce qui change est précis : plus d'extensions ni de
  programme exécuté à chaque visite, donc plus rien de ce qui a été exploité chez eux.
- Ce qui change le plus est la visibilité : l'injection a tenu six ans parce que
  personne ne regardait.
- La notification d'une demande de devis reste à faire, et son canal — WhatsApp plutôt
  qu'e-mail — est une décision qui leur revient.
- Les textes décrivant leurs réalisations sont à relire par eux : ce sont leurs projets
  et leurs clients.

## La demande

Trois choses, dans l'ordre : ouvrir le lien sur leur téléphone avant l'entretien ;
regarder le rapport d'actions manuelles de leur Search Console, que personne d'autre ne
peut ouvrir ; dire s'ils veulent aller plus loin. La maquette reste offerte — c'était le
seul moyen honnête de montrer plutôt que de raconter.

---

## À faire avant l'envoi

- [ ] **Ajouter les coordonnées de Mohamed** au bas de la note : la signature ne porte
      aujourd'hui que le nom et la ville. Un numéro WhatsApp y a sa place, c'est le
      canal de réponse réel.
- [ ] Vérifier que le lien de démonstration répond, et que le projet Supabase n'a pas
      été suspendu — le palier gratuit suspend après 7 jours sans requête (§12 du plan).
