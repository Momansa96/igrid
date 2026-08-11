-- Retire les articles du modèle.
--
-- Décision de périmètre, pas de dette : entretenir une rubrique rédactionnelle
-- suppose un éditeur de texte riche dans le tableau de bord, donc un CMS maison.
-- C'est le poste qui aurait coûté le plus cher à écrire et le plus cher à
-- maintenir, pour la partie du site qu'IGRID aurait alimentée le moins.
--
-- Le document de plan rangeait déjà les articles rédactionnels dans « dehors,
-- assumé » (§7) tout en les listant « à faire » dans son journal : cette migration
-- tranche la contradiction du côté du périmètre annoncé.
--
-- La table est vide — aucun article n'y a jamais été écrit, les deux du site
-- WordPress étant noyés dans le spam injecté et non repris. Rien n'est donc perdu.
-- Le « cascade » emporte avec la table son index, son déclencheur d'horodatage et
-- ses deux policies ; les nommer un par un ici les laisserait diverger du jour où
-- 0001 changerait.

drop table if exists articles cascade;
