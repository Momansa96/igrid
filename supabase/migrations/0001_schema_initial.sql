-- Schéma initial du site IGRID.
--
-- Principe : le public ne lit que ce qui est publié, et n'écrit que des demandes de
-- devis. Toute autre écriture passe par un compte administrateur listé dans
-- « administrateurs ». On ne code aucun identifiant en dur : ajouter un second
-- administrateur un jour ne devra pas demander de migration.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Autorisation
-- ---------------------------------------------------------------------------

create table administrateurs (
  utilisateur_id uuid primary key references auth.users (id) on delete cascade,
  cree_le        timestamptz not null default now()
);

-- « stable » et non « volatile » : sans ça, la fonction serait réévaluée pour
-- chaque ligne examinée par une policy, ce qui écroule les listes du dashboard.
create function est_administrateur() returns boolean
  language sql stable security definer set search_path = public, auth as $$
  select exists (
    select 1 from administrateurs where utilisateur_id = auth.uid()
  );
$$;

-- ---------------------------------------------------------------------------
-- Contenus
-- ---------------------------------------------------------------------------

-- Les clés de besoin sont validées par contrainte plutôt que par table de
-- référence : elles vivent dans src/config/besoins.ts parce qu'elles définissent
-- les URL du site. Une clé inconnue doit être rejetée à l'écriture, pas découverte
-- à l'affichage sous forme de page vide.
create domain cle_besoin as text check (
  value in (
    'identite', 'visibilite-rue', 'reseaux-sociaux', 'produit-emballage',
    'application', 'support-imprime', 'monter-en-competence'
  )
);

create table prestations (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  titre         text not null,
  resume        text not null,
  description   text,
  besoins       cle_besoin[] not null default '{}',
  -- Prix en FCFA, entiers. Les deux bornes peuvent être égales (tarif fixe) ; si
  -- prix_min est nul, l'interface affiche « sur devis » au lieu d'inventer un zéro.
  prix_min      integer check (prix_min is null or prix_min >= 0),
  prix_max      integer check (prix_max is null or prix_max >= 0),
  unite_prix    text,
  image_url     text,
  ordre         integer not null default 0,
  publie        boolean not null default true,
  cree_le       timestamptz not null default now(),
  modifie_le    timestamptz not null default now(),
  constraint prestations_bornes_prix check (prix_max is null or prix_min is null or prix_max >= prix_min)
);

create table realisations (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  titre       text not null,
  client      text,
  secteur     text,
  annee       integer check (annee is null or annee between 2000 and 2100),
  categorie   text not null check (categorie in ('affichage', 'ui', 'logiciel', 'mobile', 'print', 'logo', 'video')),
  besoins     cle_besoin[] not null default '{}',
  resume      text,
  -- Contexte volontairement facultatif : le rendre obligatoire garantirait qu'aucune
  -- réalisation ne soit jamais publiée.
  contexte    text,
  -- Une réalisation peut n'avoir qu'un visuel comme en avoir douze. La couverture
  -- est dérivée du premier élément si elle n'est pas renseignée.
  visuels     text[] not null default '{}',
  couverture  text,
  ordre       integer not null default 0,
  publie      boolean not null default true,
  cree_le     timestamptz not null default now(),
  modifie_le  timestamptz not null default now(),
  constraint realisations_au_moins_un_visuel check (cardinality(visuels) > 0)
);

create table formations (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  titre         text not null,
  niveau        text not null check (niveau in ('debutant', 'avance', 'expert')),
  duree_heures  integer check (duree_heures is null or duree_heures > 0),
  duree_libelle text,
  prix          integer check (prix is null or prix >= 0),
  resume        text not null,
  programme     text,
  prerequis     text,
  ordre         integer not null default 0,
  publie        boolean not null default true,
  cree_le       timestamptz not null default now(),
  modifie_le    timestamptz not null default now()
);

create table articles (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique,
  titre             text not null,
  chapo             text,
  contenu           text not null,
  couverture        text,
  date_publication  date not null default current_date,
  publie            boolean not null default false,
  cree_le           timestamptz not null default now(),
  modifie_le        timestamptz not null default now()
);

create table temoignages (
  id          uuid primary key default gen_random_uuid(),
  auteur      text not null,
  entreprise  text,
  texte       text not null,
  ordre       integer not null default 0,
  publie      boolean not null default true,
  cree_le     timestamptz not null default now(),
  modifie_le  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Demandes de devis
-- ---------------------------------------------------------------------------

create table demandes (
  id             uuid primary key default gen_random_uuid(),
  besoin         cle_besoin,
  prestation_id  uuid references prestations (id) on delete set null,
  -- Réponses du configurateur, stockées telles quelles : les questions évolueront
  -- plus vite que le schéma, et une colonne par question serait ingérable.
  reponses       jsonb not null default '{}'::jsonb,
  budget_indique text,
  echeance       text,
  nom            text not null,
  organisation   text,
  telephone      text not null,
  email          text,
  message        text,
  -- Trace d'où vient la demande, pour savoir quelle page convertit réellement.
  origine        text,
  traitee        boolean not null default false,
  cree_le        timestamptz not null default now(),
  constraint demandes_un_moyen_de_reponse check (
    length(trim(telephone)) > 0 or (email is not null and length(trim(email)) > 0)
  )
);

-- ---------------------------------------------------------------------------
-- Index
-- ---------------------------------------------------------------------------

-- Les listes publiques filtrent systématiquement sur publie puis trient sur ordre.
create index prestations_publiees_idx  on prestations (publie, ordre);
create index realisations_publiees_idx on realisations (publie, ordre desc, annee desc);
create index formations_publiees_idx   on formations (publie, ordre);
create index articles_publies_idx      on articles (publie, date_publication desc);
create index temoignages_publies_idx   on temoignages (publie, ordre);
create index demandes_a_traiter_idx    on demandes (traitee, cree_le desc);

-- Le filtrage par besoin est le geste central du site : sans index GIN, chaque
-- page de besoin ferait un balayage complet.
create index prestations_besoins_idx  on prestations using gin (besoins);
create index realisations_besoins_idx on realisations using gin (besoins);

-- ---------------------------------------------------------------------------
-- Horodatage de modification
-- ---------------------------------------------------------------------------

create function marquer_modifie() returns trigger
  language plpgsql as $$
begin
  new.modifie_le := now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['prestations', 'realisations', 'formations', 'articles', 'temoignages'] loop
    execute format(
      'create trigger %I_modifie before update on %I for each row execute function marquer_modifie()',
      t, t
    );
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Sécurité au niveau ligne
-- ---------------------------------------------------------------------------

alter table administrateurs enable row level security;
alter table prestations     enable row level security;
alter table realisations    enable row level security;
alter table formations      enable row level security;
alter table articles        enable row level security;
alter table temoignages     enable row level security;
alter table demandes        enable row level security;

-- Personne ne lit ni n'écrit la liste des administrateurs depuis le client ; elle se
-- gère à la console Supabase. Aucune policy = tout est refusé, ce qui est voulu.

do $$
declare t text;
begin
  foreach t in array array['prestations', 'realisations', 'formations', 'articles', 'temoignages'] loop
    -- Lecture publique restreinte au publié : un brouillon ne doit pas fuiter par
    -- l'API REST même si aucune page du site ne l'affiche.
    execute format(
      'create policy %I_lecture_publique on %I for select using (publie or est_administrateur())',
      t, t
    );
    execute format(
      'create policy %I_ecriture_admin on %I for all using (est_administrateur()) with check (est_administrateur())',
      t, t
    );
  end loop;
end;
$$;

-- Un visiteur dépose une demande et ne peut plus jamais la relire : sans cette
-- asymétrie, l'API exposerait le carnet d'adresses des prospects d'IGRID.
create policy demandes_depot_public on demandes
  for insert to anon, authenticated with check (true);

create policy demandes_lecture_admin on demandes
  for select using (est_administrateur());

create policy demandes_maj_admin on demandes
  for update using (est_administrateur()) with check (est_administrateur());

-- ---------------------------------------------------------------------------
-- Stockage des visuels
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('visuels', 'visuels', true)
on conflict (id) do nothing;

create policy visuels_lecture_publique on storage.objects
  for select using (bucket_id = 'visuels');

create policy visuels_ecriture_admin on storage.objects
  for all using (bucket_id = 'visuels' and est_administrateur())
  with check (bucket_id = 'visuels' and est_administrateur());
