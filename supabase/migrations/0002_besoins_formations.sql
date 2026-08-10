-- Rattache les formations aux besoins, comme les prestations et les réalisations.
--
-- Sans cette colonne, /besoins/monter-en-competence — « Je veux apprendre à le faire
-- moi-même », l'une des sept portes d'entrée du site — annonçait qu'aucune prestation
-- n'était rattachée à ce besoin, alors que trois formations existent exactement pour
-- ce visiteur. Elles n'étaient atteignables que par le menu.
--
-- La correspondance vit en base plutôt qu'en dur dans la page : une formation
-- Illustrator devra un jour apparaître aussi sous « identite », et un cas particulier
-- écrit sur la clé serait alors à défaire.

alter table formations add column besoins cle_besoin[] not null default '{}';

-- Les formations écrites avant cette migration ont un tableau vide et
-- n'apparaîtraient donc sur aucune page de besoin — une colonne ajoutée est vide sur
-- l'existant. Elles relèvent toutes de « monter-en-competence » par définition. Le
-- seed le repose ensuite explicitement, mais une formation créée depuis le tableau de
-- bord n'aurait aucun autre filet.
update formations
   set besoins = '{monter-en-competence}'::cle_besoin[]
 where cardinality(besoins) = 0;

-- Même raison que sur prestations et realisations : le filtrage par besoin est le
-- geste central du site, et sans index GIN chaque page de besoin balaie la table.
create index formations_besoins_idx on formations using gin (besoins);
