import "server-only";

import { clientAvecSession } from "@/services/supabase/serveur";
import { schemas, type Schema } from "@/config/schemas-admin";
import type { DemandeEnregistree } from "@/types/contenus";

/**
 * Accès au tableau de bord.
 *
 * Tout passe par `clientAvecSession()` : c'est la session de l'administrateur qui
 * ouvre l'accès aux brouillons et aux demandes, via `est_administrateur()` côté
 * policies. Le site vitrine, lui, lit sans session — un brouillon en cours
 * d'écriture ne doit jamais apparaître sur les pages publiques.
 */

export type EtatSession = {
  /** Faux quand les variables d'environnement Supabase manquent. */
  configure: boolean;
  email: string | null;
  estAdministrateur: boolean;
};

const supabaseConfigure = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

function signaler(operation: string, message: string): void {
  // Même motif greppable que les lectures publiques : une alerte peut s'y accrocher.
  console.error(`[igrid.admin.echec] ${operation} — ${message}`);
}

/**
 * Qui est connecté, et a-t-il le droit d'écrire.
 *
 * Deux questions distinctes, et les confondre est la faute classique : un compte
 * Supabase valide mais absent de la table `administrateurs` passe l'authentification
 * et se voit refuser chaque écriture par les policies. Sans cette distinction,
 * l'écran afficherait des formulaires qui échouent tous sans dire pourquoi.
 *
 * `getUser()` et non `getSession()` : le second se contente de lire un cookie, que
 * le navigateur peut écrire.
 */
export async function etatSession(): Promise<EtatSession> {
  if (!supabaseConfigure) {
    return { configure: false, email: null, estAdministrateur: false };
  }

  const supabase = await clientAvecSession();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { configure: true, email: null, estAdministrateur: false };

  // `administrateurs` n'a aucune policy — elle est donc illisible depuis l'API, ce
  // qui est voulu. On interroge la fonction `security definer` qui sert déjà aux
  // policies, plutôt que d'ouvrir la table en lecture.
  const { data, error } = await supabase.rpc("est_administrateur");

  if (error) {
    signaler("est_administrateur", error.message);
    return { configure: true, email: user.email ?? null, estAdministrateur: false };
  }

  return {
    configure: true,
    email: user.email ?? null,
    estAdministrateur: data === true,
  };
}

// --- Lectures ---------------------------------------------------------------

export type Ligne = Record<string, unknown> & { id: string };

export async function listerPourAdmin(schema: Schema): Promise<Ligne[]> {
  const supabase = await clientAvecSession();
  const { data, error } = await supabase
    .from(schema.table)
    .select("*")
    .order(schema.tri.colonne, { ascending: schema.tri.ascendant });

  if (error) {
    signaler(`liste(${schema.cle})`, error.message);
    return [];
  }
  return (data ?? []) as Ligne[];
}

export async function ligneParId(schema: Schema, id: string): Promise<Ligne | null> {
  const supabase = await clientAvecSession();
  const { data, error } = await supabase
    .from(schema.table)
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    signaler(`ligne(${schema.cle}/${id})`, error.message);
    return null;
  }
  return (data as Ligne | null) ?? null;
}

/**
 * `null` signifie « comptage indisponible », et jamais « zéro ».
 *
 * La distinction n'est pas cosmétique. Un comptage interrompu — rechargement à chaud,
 * requête annulée par une navigation, coupure réseau — rendait auparavant 0, que
 * l'écran affichait tel quel. IGRID aurait lu « aucune réalisation » sur un catalogue
 * qui en contient dix-sept, et aurait pu en ressaisir. Un chiffre faux est pire qu'un
 * chiffre absent : il ne se remet pas en question.
 */
/** Écart entre deux entrées : laisse la place d'en glisser une sans tout renuméroter. */
const PAS_ORDRE = 5;

/**
 * Valeur d'ordre à proposer pour une nouvelle entrée, de façon qu'elle s'affiche
 * **en premier**.
 *
 * Une seule intention, deux calculs, parce que les tables ne se trient pas dans le
 * même sens : les réalisations descendent — la tête est le plus grand ordre — tandis
 * que prestations, formations et témoignages montent — la tête est le plus petit. On
 * lit donc l'entrée actuellement en tête, puis on la dépasse du bon côté.
 *
 * Un ordre négatif est parfaitement valide : la colonne est un `integer` sans
 * contrainte de signe. Sur une table qui monte, les ajouts successifs descendent donc
 * sous zéro, et c'est voulu — l'alternative serait de renuméroter toute la table à
 * chaque ajout.
 *
 * Sans ce calcul, une entrée créée reprenait le défaut de la colonne, zéro, et se
 * retrouvait sous les dix-sept réalisations du seed qui vont de 65 à 200 : invisible
 * sur l'accueil, dernière de l'index. Le texte d'aide disait bien dans quel sens
 * l'ordre se lit, mais rien n'indiquait la plage en usage — et elle n'est pas
 * devinable depuis le formulaire.
 */
export async function prochainOrdre(schema: Schema): Promise<number> {
  const supabase = await clientAvecSession();
  const { data, error } = await supabase
    .from(schema.table)
    .select(schema.tri.colonne)
    // Même sens que l'affichage : la première ligne rendue est celle qu'il faut
    // dépasser. Inverser ce booléen renverrait la queue de liste et enverrait chaque
    // nouveauté se cacher tout en bas — exactement le défaut qu'on corrige ici.
    .order(schema.tri.colonne, { ascending: schema.tri.ascendant })
    .limit(1)
    .maybeSingle();

  if (error) {
    signaler(`prochain-ordre(${schema.cle})`, error.message);
    return 0;
  }

  const enTete = (data as Record<string, unknown> | null)?.[schema.tri.colonne];
  if (typeof enTete !== "number") return 0;

  return schema.tri.ascendant ? enTete - PAS_ORDRE : enTete + PAS_ORDRE;
}

export type Compteur = {
  schema: Schema;
  total: number | null;
  brouillons: number | null;
};

/**
 * Compte les lignes de chaque type, et combien ne sont pas publiées.
 *
 * `head: true` ne rapatrie aucune ligne : seul le total voyage. Compter en chargeant
 * les tables coûterait toute la médiathèque à chaque ouverture du tableau de bord.
 */
export async function compterContenus(): Promise<Compteur[]> {
  const supabase = await clientAvecSession();

  return Promise.all(
    schemas.map(async (schema) => {
      const [total, brouillons] = await Promise.all([
        supabase.from(schema.table).select("*", { count: "exact", head: true }),
        supabase
          .from(schema.table)
          .select("*", { count: "exact", head: true })
          .eq("publie", false),
      ]);

      // Les deux erreurs sont signalées : n'en journaliser qu'une laissait l'autre
      // panne invisible. Le message peut être vide quand la requête a été annulée
      // plutôt que refusée — d'où le repli, sans quoi la ligne de journal ne dit rien.
      if (total.error) {
        signaler(`compte(${schema.cle})`, total.error.message || "requête interrompue");
      }
      if (brouillons.error) {
        signaler(
          `compte-brouillons(${schema.cle})`,
          brouillons.error.message || "requête interrompue",
        );
      }

      return {
        schema,
        total: total.error ? null : (total.count ?? 0),
        brouillons: brouillons.error ? null : (brouillons.count ?? 0),
      };
    }),
  );
}

export async function listerDemandes(): Promise<DemandeEnregistree[]> {
  const supabase = await clientAvecSession();
  const { data, error } = await supabase
    .from("demandes")
    .select("*")
    .order("cree_le", { ascending: false });

  if (error) {
    signaler("demandes", error.message);
    return [];
  }
  return (data ?? []) as DemandeEnregistree[];
}

// --- Traduction des refus de Postgres ---------------------------------------

type ErreurPostgres = { code?: string; message: string; details?: string | null };

/**
 * Traduit un refus de la base en phrase que l'administrateur peut agir.
 *
 * Les contraintes du schéma sont nommées ; on s'appuie sur ces noms plutôt que sur
 * le texte de l'erreur, qui change avec la version de Postgres. Ce qui n'est pas
 * reconnu est rendu tel quel plutôt que remplacé par un « une erreur est survenue » :
 * un message brut est désagréable, un message effacé est ingérable.
 */
export function traduireErreur(erreur: ErreurPostgres, schema?: Schema): string {
  const contrainte = `${erreur.message} ${erreur.details ?? ""}`;
  const nomme = (motif: string) => contrainte.includes(motif);

  if (erreur.code === "23505" || nomme("_slug_key")) {
    return "Cette adresse est déjà utilisée par un autre contenu. Choisissez-en une autre.";
  }
  if (nomme("au_moins_un_visuel")) {
    return "Une réalisation doit porter au moins un visuel.";
  }
  if (nomme("bornes_prix")) {
    return "Le prix maximum doit être supérieur ou égal au prix minimum.";
  }
  if (nomme("cle_besoin")) {
    return "Un besoin sélectionné n'existe pas. Rechargez la page et réessayez.";
  }
  if (erreur.code === "23502") {
    return "Un champ obligatoire est resté vide.";
  }
  if (erreur.code === "23514") {
    return "Une valeur sort des bornes autorisées par la base.";
  }
  // 42501 : la policy a refusé l'écriture. C'est le cas d'un compte authentifié mais
  // absent de `administrateurs` — il faut le dire, sinon l'écran paraît cassé.
  if (erreur.code === "42501") {
    return "Votre compte n'a pas le droit d'écrire. Il doit être inscrit dans la table des administrateurs.";
  }

  const quoi = schema ? ` sur ${schema.libelleSingulier}` : "";
  return `La base a refusé l'écriture${quoi} : ${erreur.message}`;
}
