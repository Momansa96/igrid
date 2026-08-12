import Link from "next/link";
import { redirect } from "next/navigation";
import { seDeconnecter } from "@/app/admin/actions";
import { schemas } from "@/config/schemas-admin";
import { etatSession } from "@/services/admin";
import { MarqueIgrid } from "@/components/ui/Logo";
import { CHEMIN_CONNEXION } from "@/utils/admin-navigation";

/**
 * Coquille du tableau de bord.
 *
 * Le groupe `(tableau)` existe pour que cette vérification ne s'applique **pas** à
 * la page de connexion, qui vit à côté. Sans lui, la porte se garderait elle-même et
 * personne ne pourrait entrer.
 *
 * Le contrôle est refait ici alors que le proxy garde déjà /admin : le proxy sait
 * qu'une session existe, il ne sait pas si le compte est administrateur. La
 * distinction n'est pas théorique — un compte Supabase valide mais absent de la
 * table `administrateurs` verrait sinon des écrans complets dont chaque bouton
 * échouerait.
 */
export default async function LayoutTableauDeBord({ children }: LayoutProps<"/admin">) {
  const etat = await etatSession();

  if (!etat.configure) {
    return (
      <Message titre="Supabase n'est pas configuré">
        Ce déploiement n&apos;a ni <code>NEXT_PUBLIC_SUPABASE_URL</code> ni{" "}
        <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>. Le site vitrine tourne alors sur
        son jeu de démonstration local, mais le tableau de bord n&apos;a aucune base à
        laquelle écrire.
      </Message>
    );
  }

  // Le proxy a normalement déjà redirigé ; ce filet couvre le cas où la session
  // expire entre son passage et le rendu.
  if (!etat.email) redirect(CHEMIN_CONNEXION);

  if (!etat.estAdministrateur) {
    return (
      <Message titre="Compte sans droit d'écriture">
        <p>
          Vous êtes connecté en tant que <strong>{etat.email}</strong>, mais ce compte
          n&apos;est pas inscrit dans la table des administrateurs. Toutes les
          écritures seraient refusées par la base.
        </p>
        <p className="mt-4">
          Pour l&apos;autoriser, ajouter son identifiant dans{" "}
          <code>administrateurs</code> depuis la console Supabase.
        </p>
        <form action={seDeconnecter} className="mt-8">
          <button type="submit" className="text-sm underline underline-offset-4">
            Se déconnecter
          </button>
        </form>
      </Message>
    );
  }

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-trait bg-papier-creux">
        <div className="cadre flex h-16 items-center justify-between gap-6">
          <div className="flex items-center gap-8">
            <Link href="/admin" aria-label="Tableau de bord IGRID">
              <MarqueIgrid />
            </Link>
            <nav className="hidden items-center gap-1 md:flex">
              <Onglet href="/admin">Vue d&apos;ensemble</Onglet>
              {schemas.map((schema) => (
                <Onglet key={schema.cle} href={`/admin/${schema.cle}`}>
                  {schema.libelle}
                </Onglet>
              ))}
              <Onglet href="/admin/demandes">Demandes</Onglet>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="hidden text-sm text-encre-douce transition-colors hover:text-encre sm:block"
            >
              Voir le site
            </Link>
            <form action={seDeconnecter}>
              <button
                type="submit"
                className="text-sm text-encre-douce transition-colors hover:text-encre"
              >
                Déconnexion
              </button>
            </form>
          </div>
        </div>

        {/* La navigation passe sous l'en-tête en petite largeur plutôt que de
            disparaître derrière un menu : le tableau de bord n'a que six entrées. */}
        <nav className="cadre flex flex-wrap gap-1 pb-3 md:hidden">
          <Onglet href="/admin">Vue d&apos;ensemble</Onglet>
          {schemas.map((schema) => (
            <Onglet key={schema.cle} href={`/admin/${schema.cle}`}>
              {schema.libelle}
            </Onglet>
          ))}
          <Onglet href="/admin/demandes">Demandes</Onglet>
        </nav>
      </header>

      <main className="cadre flex-1 py-10">{children}</main>
    </div>
  );
}

function Onglet({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-full px-3 py-1.5 text-sm font-medium transition-colors hover:bg-papier"
    >
      {children}
    </Link>
  );
}

function Message({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <main className="cadre flex flex-1 items-center py-24">
      <div className="max-w-xl">
        <p className="etiquette text-encre-tenue">Tableau de bord</p>
        <h1 className="mt-5 text-titre font-semibold text-balance">{titre}</h1>
        <div className="mt-6 text-encre-douce">{children}</div>
      </div>
    </main>
  );
}
