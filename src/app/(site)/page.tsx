import Image from "next/image";
import Link from "next/link";
import { cleClient, entreprisesHorsBase, institutions } from "@/config/clients";
import { site } from "@/config/site";
import { BoutonLien } from "@/components/ui/Bouton";
import { CartePrestation } from "@/components/CartePrestation";
import { IndexBesoins } from "@/components/IndexBesoins";
import { GrilleRealisations } from "@/components/CarteRealisation";
import {
  listerClients,
  listerFormations,
  listerPrestations,
  listerRealisations,
  listerTemoignages,
} from "@/services/contenus";
import { libellesNiveau } from "@/types/contenus";
import { formaterFcfa } from "@/utils/prix";

// Le contenu change quand l'administrateur publie, pas à chaque visite. Une minute
// de fraîcheur évite de taper Supabase à chaque chargement tout en donnant à IGRID
// l'impression d'une publication immédiate lors de la démonstration.
export const revalidate = 60;

export default async function Accueil() {
  const [realisations, temoignages, prestations, formations, clientsEnBase] =
    await Promise.all([
      listerRealisations({ limite: 6 }),
      listerTemoignages(),
      listerPrestations(),
      listerFormations(),
      listerClients(),
    ]);

  // Le mur de clients réunit deux sources : ceux dont une réalisation est publiée,
  // et ceux relevés sur le montage de logos d'IGRID. Le rapprochement se fait ici
  // et non à la main dans la configuration — recopier la base, c'est se condamner
  // à nommer deux fois le client dont on publiera un travail demain.
  const dejaNommes = new Set([
    ...clientsEnBase.map(cleClient),
    ...institutions.flatMap((i) => [cleClient(i.nom), ...(i.sigle ? [cleClient(i.sigle)] : [])]),
  ]);
  const entreprises = [
    ...clientsEnBase,
    ...entreprisesHorsBase.filter((nom) => !dejaNommes.has(cleClient(nom))),
  ].sort((a, z) => a.localeCompare(z, "fr"));

  const abonnement = prestations.find((p) => p.slug === "abonnement-mensuel");

  // Sélection par préfixe de slug plutôt que par liste de slugs : un pack ajouté
  // demain apparaît sans qu'on touche à cette page. `prestations` arrive déjà
  // triée par `ordre`, donc c'est IGRID qui décide lesquels passent en premier.
  const packs = prestations.filter((p) => p.slug.startsWith("pack-")).slice(0, 3);

  // Le cursus long se reconnaît à son programme détaillé. Le noyer dans la liste
  // des modules le rendait indiscernable d'une session de vingt heures, alors que
  // c'est l'offre la plus structurée d'IGRID et celle que leur page Facebook met
  // le plus en avant.
  const cursus = formations.find((f) => f.programme !== null);
  const horsCursus = formations.filter((f) => f.id !== cursus?.id);
  const modules = horsCursus.slice(0, 3);

  // Le montant ne chiffre que les modules courts, et il se calcule sur eux seuls :
  // ni Gradient ni le cours du soir n'ont de prix publié, si bien qu'un minimum
  // pris sur l'ensemble des formations revenait toujours à un module. La phrase
  // annonçait alors le tarif d'une session de vingt heures juste après avoir parlé
  // de huit mois d'école — un candidat pouvait arriver en croyant le cursus à ce
  // prix. Le jour où le cursus sera tarifé, ce calcul ne le confondra pas avec un
  // module. Sur `horsCursus` et non sur `modules`, qui n'en montre que trois.
  const prixModuleLePlusBas = horsCursus
    .map((f) => f.prix)
    .filter((prix) => prix !== null)
    .sort((a, b) => a - b)[0];

  return (
    <>
      {/* --- Ouverture, en couverture ---------------------------------------- */}
      {/*
        Couverture : le titre et sa description sont posés SUR l'image, qui occupe
        toute la largeur.

        Le visuel est une pièce d'IGRID, pas une commande — c'est le seul du fonds
        qui ne porte aucun nom de client. Un travail de signalétique en ouverture
        faisait lire le nom d'un autre avant la marque de l'en-tête ; ici, la seule
        signature possible est celle du site.

        igrid-memes-droits-large.jpg est découpé dans le montage d'origine pour
        retirer la bande « Mêmes droits, même combat » incrustée en pied, qui aurait
        donné deux titres sans rapport sur le même écran. Ce recadrage n'est possible
        qu'en paysage : en 4:5, garder les deux personnages imposait de garder la
        bande.
          sips -c 950 1378 --cropOffset 200 0 igrid-memes-droits.jpg

        `bg-encre` sur la section n'est pas décoratif : sans lui, une image qui ne se
        charge pas laisserait du texte papier sur le fond papier du site, donc un
        premier écran vide.
      */}
      <section className="relative isolate overflow-hidden bg-encre">
        <Image
          src="/visuels/igrid-memes-droits-large.jpg"
          alt="Deux femmes assises sur un symbole de l'infini, visuel conçu et signé par IGRID"
          fill
          quality={90}
          priority
          sizes="100vw"
          className="-z-10 object-cover"
        />
        {/*
          Voile à 65 %, valeur MESURÉE et non choisie à l'œil : sur l'image nue, 8,3 %
          des pixels tombent sous le rapport de contraste 4,5:1 exigé pour du texte —
          la peau et les bijoux dorés de la figure de gauche descendent jusqu'à 1:1.
          À 55 % il reste 0,03 % de pixels non conformes, à 65 % plus aucun, et le
          pire rapport remonte à 5,8:1. Cette marge est ce qui autorise le texte
          secondaire en opacité réduite ci-dessous. Ne pas éclaircir sans remesurer.
        */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-encre/65" />

        {/*
          Section haute, texte aligné en bas — et ce n'est pas un effet de style.

          `object-cover` recadre l'image pour remplir la boîte : plus la section est
          BASSE, plus l'image est rognée en hauteur, au point de faire disparaître
          l'infini qui est tout le propos du visuel. Une section haute en montre
          davantage.

          Le texte en bas règle l'autre défaut : posé en haut, le titre venait
          exactement sur le visage de la figure de gauche. En bas, il croise des
          zones calmes.
        */}
        <div className="cadre flex min-h-[34rem] flex-col justify-end py-16 lg:min-h-[85vh] lg:py-24">
          <p className="etiquette text-papier/90">
            {site.baseline} — {site.ville}
          </p>
          <h1 className="mt-8 max-w-3xl text-affiche font-semibold text-balance text-papier">
            Ce que vous vendez mérite d&apos;être reconnu avant d&apos;être lu.
          </h1>
          {/* L'école appartient à cette phrase : c'est le seul endroit du site qui
              dise ce qu'est IGRID, et elle l'omettait. Le site décrivait une agence
              qui fait accessoirement des formations, alors qu'IGRID revendique cinq
              ans à former des créatifs et une marque dédiée. */}
          <p className="mt-8 max-w-xl text-sous-titre text-papier/90">
            Identité, affichage, packaging, supports imprimés, interfaces. Et une école
            pour qui veut apprendre à le faire. Dites-nous ce qu&apos;il vous manque —
            nous vous montrons ce que nous avons déjà fait pour quelqu&apos;un qui était
            à votre place.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <BoutonLien href="/devis" ton="plein-clair">
              Dites-nous ce qu&apos;il vous manque
            </BoutonLien>
            <BoutonLien href="/realisations" ton="contour-clair">
              Voir les réalisations
            </BoutonLien>
          </div>
        </div>
      </section>

      {/* --- Les sept portes d'entrée ---------------------------------------- */}
      <section className="border-y border-trait bg-papier-creux">
        <div className="cadre py-20 lg:py-28">
          <div className="max-w-xl">
            <p className="etiquette text-encre-tenue">Par où commencer</p>
            <h2 className="mt-5 text-titre font-semibold text-balance">
              Nous ne vous demandons pas quelle prestation vous voulez.
            </h2>
            <p className="mt-4 text-encre-douce">
              Nous vous demandons ce qui vous manque. Le reste, c&apos;est notre travail.
            </p>
          </div>

          <IndexBesoins />
        </div>
      </section>

      {/* --- Réalisations ---------------------------------------------------- */}
      {realisations.length > 0 && (
        <section className="cadre py-20 lg:py-28">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-lg">
              <p className="etiquette text-encre-tenue">Réalisations</p>
              <h2 className="mt-5 text-titre font-semibold text-balance">
                La preuve avant l&apos;argument.
              </h2>
            </div>
            <BoutonLien href="/realisations" ton="contour">
              Tout voir
            </BoutonLien>
          </div>

          <GrilleRealisations realisations={realisations} />
        </section>
      )}

      {/* --- Preuve par les clients ------------------------------------------ */}
      {/*
        Sans ce bloc, le site montrait du travail sans que rien n'atteste que
        quelqu'un l'ait commandé : la section témoignages ne s'affiche que si la
        table en contient, elle est vide, et la note Facebook n'était affichée
        qu'à l'intérieur — donc nulle part.

        Le montage de logos et les noms se répondent : l'image donne la couleur et la
        reconnaissance immédiate, les noms donnent la lisibilité, l'indexation et les
        onze clients absents du montage.

        L'image est dans la colonne de gauche et non en pleine largeur, et ce n'est
        pas qu'une question de composition. Le fichier source fait 950 px : étalé sur
        896 px il était agrandi 1,9 fois sur un écran retina, d'où le flou. Dans cette
        colonne il s'affiche autour de 500 px, soit 1 000 px en retina — l'agrandissement
        tombe à 1,06. Élargir cette colonne, c'est ramener le flou.

        Le titre oppose les institutions aux commerces : la section le prouve en les
        séparant réellement, au lieu de les mêler dans un même bloc.
      */}
      <section className="border-y border-trait bg-papier-creux">
        <div className="cadre grid gap-14 py-20 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20 lg:py-28">
          <div>
            <p className="etiquette text-encre-tenue">Ils nous ont fait confiance</p>
            <h2 className="mt-5 text-titre font-semibold text-balance">
              Des institutions publiques aux commerces de quartier.
            </h2>
            <p className="mt-6 max-w-md text-encre-douce">
              {institutions.length + entreprises.length} marques, dont quatre agences
              et ministères de la République du Bénin. Le même studio dessine
              l&apos;identité d&apos;une administration et l&apos;enseigne d&apos;un
              magasin d&apos;électroménager.
            </p>
            {/* `sizes` décrit la largeur réelle du rendu, pas la largeur du fichier :
                annoncer 80vw comme avant faisait demander au navigateur la plus grande
                variante disponible pour un emplacement deux fois plus étroit. */}
            <Image
              src="/visuels/igrid-clients.jpg"
              alt="Montage des logos des clients d'IGRID"
              width={950}
              height={890}
              quality={90}
              sizes="(min-width: 1024px) 32rem, 100vw"
              className="mt-10 h-auto w-full rounded-xl"
            />
          </div>

          <div>
            <p className="etiquette text-encre-tenue">Institutions et administrations</p>
            {/* Colonne de sigles à largeur fixe : sans elle, la ligne dépourvue de
                sigle — le Ministère — désaligne les trois autres noms. */}
            <ul className="mt-6 border-t border-trait-appuye">
              {institutions.map((institution) => (
                <li
                  key={institution.nom}
                  className="grid grid-cols-[3.5rem_1fr] items-baseline gap-3 border-b border-trait-appuye py-4"
                >
                  <span className="etiquette text-encre-tenue">{institution.sigle ?? ""}</span>
                  <span>{institution.nom}</span>
                </li>
              ))}
            </ul>

            <p className="etiquette mt-12 text-encre-tenue">Entreprises et commerces</p>
            <p className="mt-6 leading-loose text-encre-douce">
              {entreprises.join(" · ")}
            </p>
          </div>
        </div>
      </section>

      {/* --- L'abonnement, produit récurrent aujourd'hui invisible ------------ */}
      {abonnement && (
        <section className="cadre py-8">
          <div className="rounded-2xl bg-encre px-6 py-16 text-papier md:px-16 md:py-20">
            <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
              <div>
                <p className="etiquette text-papier/50">Le plus demandé</p>
                <h2 className="mt-5 text-titre font-semibold text-balance">
                  {abonnement.titre}
                </h2>
                <p className="mt-5 max-w-xl text-papier/70">{abonnement.resume}</p>
              </div>
              <div className="lg:text-right">
                <p className="text-titre font-semibold">
                  {abonnement.prix_min !== null
                    ? formaterFcfa(abonnement.prix_min)
                    : "Sur devis"}
                </p>
                {abonnement.unite_prix && (
                  <p className="mt-1 text-sm text-papier/60">{abonnement.unite_prix}</p>
                )}
                <BoutonLien
                  href={`/prestations/${abonnement.slug}`}
                  ton="plein-clair"
                  className="mt-6"
                >
                  Ce que comprend l&apos;abonnement
                </BoutonLien>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* --- Packs ----------------------------------------------------------- */}
      {/* Sans ce bloc, aucun montant n'apparaissait avant /prestations, sauf celui
          de l'abonnement. Un visiteur qui ne sait pas s'il est dans ses moyens
          referme l'onglet plutôt que de demander un devis. */}
      {packs.length > 0 && (
        <section className="cadre py-20 lg:py-28">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-lg">
              <p className="etiquette text-encre-tenue">Packs</p>
              <h2 className="mt-5 text-titre font-semibold text-balance">
                Un contenu annoncé, un budget annoncé.
              </h2>
            </div>
            <BoutonLien href="/prestations" ton="contour">
              Toutes les prestations
            </BoutonLien>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {packs.map((pack) => (
              <CartePrestation key={pack.id} prestation={pack} />
            ))}
          </div>
        </section>
      )}

      {/* --- Formations ------------------------------------------------------ */}
      {formations.length > 0 && (
        <section className="cadre grid gap-10 py-20 lg:grid-cols-[1fr_1.2fr] lg:py-28">
          <div>
            {/* « Ou apprenez... » posait l'école comme un repli, l'alternative à ce
                qui précède. C'est une seconde activité, avec sa marque et sa page :
                le titre l'énonce, l'étiquette la nomme. */}
            <p className="etiquette text-encre-tenue">Spanic, l&apos;école d&apos;IGRID</p>
            <h2 className="mt-5 text-titre font-semibold text-balance">
              Nous ne faisons pas que produire : nous formons.
            </h2>
            {/* Décrit la FORME de l'offre — un cursus long, des modules courts —
                plutôt que les intitulés du moment. Nommer Photoshop rendait la
                phrase fausse le jour où la formation longue est arrivée.

                Le montant nomme ce qu'il chiffre. « À partir de 70 000 F » posé
                après « un cursus long » laissait attribuer au cursus le prix d'un
                module. Il ouvre sa propre phrase pour une seconde raison : inséré
                en cours de phrase via toLowerCase(), il minusculait aussi le F du
                FCFA — « à partir de 70 000 f ». */}
            <p className="mt-5 max-w-md text-encre-douce">
              Un cursus long pour partir de zéro, des modules courts pour se
              perfectionner, à Cotonou.
              {prixModuleLePlusBas !== undefined
                ? ` Les modules démarrent à ${formaterFcfa(prixModuleLePlusBas)}.`
                : ""}
            </p>
            <BoutonLien href="/formations" ton="contour" className="mt-8">
              Voir les sessions
            </BoutonLien>

            {/* Seule section du site qui n'avait aucune illustration, et dont la
                colonne se vidait sous le bouton. Ce visuel-ci plutôt qu'un autre du
                lot Spanic : il ne porte aucune date — les autres annoncent une
                rentrée déjà passée — et le texte qu'il contient reste vrai,
                formation certifiée, trois mois, publics accueillis. */}
            <div className="mt-10 overflow-hidden rounded-xl bg-papier-creux">
              <Image
                src="/visuels/spanic-formation-certifiee.jpg"
                alt="Élève de Spanic en polo de l'école — formation certifiée de trois mois"
                width={1377}
                height={1377}
                quality={90}
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="h-auto w-full"
              />
            </div>
          </div>

          <div>
            {cursus && (
              <Link
                href="/formations"
                className="group block rounded-xl border border-trait bg-papier-creux p-6 transition-colors hover:border-trait-appuye hover:bg-papier md:p-8"
              >
                <p className="etiquette text-encre-tenue">
                  {libellesNiveau[cursus.niveau]}
                  {cursus.duree_libelle ? ` · ${cursus.duree_libelle}` : ""}
                </p>
                <p className="mt-4 text-sous-titre font-medium">{cursus.titre}</p>
                <p className="mt-3 text-sm text-encre-douce">{cursus.resume}</p>
                <span
                  aria-hidden
                  className="mt-5 inline-block text-encre-tenue transition-transform duration-300 ease-scene group-hover:translate-x-1 group-hover:text-encre"
                >
                  →
                </span>
              </Link>
            )}

            {modules.length > 0 && (
              <ul className="mt-8 divide-y divide-trait border-y border-trait">
                {modules.map((formation) => (
                  <li key={formation.id}>
                    <Link
                      href="/formations"
                      className="flex items-baseline justify-between gap-6 py-5 transition-colors hover:text-encre-douce"
                    >
                      <span className="font-medium">{formation.titre}</span>
                      <span className="etiquette shrink-0 text-encre-tenue">
                        {formation.duree_libelle ?? ""}
                        {formation.prix !== null ? ` · ${formaterFcfa(formation.prix)}` : ""}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* --- Témoignages ----------------------------------------------------- */}
      {temoignages.length > 0 && (
        <section className="border-y border-trait bg-papier-creux">
          <div className="cadre py-20 lg:py-28">
            {/* La note Facebook vit dans le bloc « ils nous ont fait confiance »,
                qui lui est toujours affiché. La répéter ici la ferait apparaître
                deux fois le jour où des témoignages seront saisis. */}
            <p className="etiquette text-encre-tenue">Ce qu&apos;ils en disent</p>
            {/*
              Six et non trois. Ce n'est pas qu'une question de remplissage : les avis
              n'ont pas d'ordre saisi — ils partent tous à zéro —, si bien qu'en n'en
              montrant qu'une partie, c'est Postgres qui choisissait lesquels, et son
              choix pouvait changer d'une revalidation à l'autre. Tout montrer supprime
              l'arbitraire, et six recommandations pèsent plus lourd que trois.

              La rangée se complète par multiples de trois : à sept avis saisis, il
              faudra remonter ce nombre plutôt que laisser un septième seul sur sa ligne.
            */}
            {/*
              `flex flex-col` avec un pied en `mt-auto` : les citations n'ont pas la
              même longueur — de vingt-huit à cent trente signes —, et un pied qui suit
              le flux tombait donc à trois hauteurs différentes sur une même rangée. Les
              cellules d'une grille s'étirent déjà à la hauteur de la plus haute ; il
              suffit de pousser le pied au bas de cette hauteur pour que toutes les
              signatures s'alignent.

              Le filet supérieur donne à la rangée la structure qui lui manquait : trois
              blocs de texte flottant sur un aplat se lisaient comme trois fragments,
              pas comme un ensemble. Même trait que les listes d'institutions et de
              modules ailleurs sur la page.
            */}
            <div className="mt-12 grid gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {temoignages.slice(0, 6).map((temoignage) => (
                <blockquote
                  key={temoignage.id}
                  className="flex flex-col border-t border-trait-appuye pt-6"
                >
                  <p className="text-sous-titre text-balance">« {temoignage.texte} »</p>
                  <footer className="mt-auto pt-6 text-sm text-encre-douce">
                    {temoignage.auteur}
                    {temoignage.entreprise ? ` — ${temoignage.entreprise}` : ""}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* --- Appel final ----------------------------------------------------- */}
      {/* Même respiration que les autres sections, et `text-titre` comme tous les
          autres h2 : `text-affiche` monte jusqu'à 7rem et n'appartient qu'au h1 de
          la couverture — les pages intérieures ouvrent d'ailleurs en `text-titre`.
          Posé ici, il donnait à la page deux points culminants, et l'appel final
          concurrençait l'ouverture au lieu de la conclure. L'emphase vient du
          centrage et du bouton plein, seuls de leur espèce sur la page. */}
      <section className="cadre py-20 text-center lg:py-28">
        <h2 className="mx-auto max-w-3xl text-titre font-semibold text-balance">
          Décrivez votre besoin en quatre questions.
        </h2>
        <p className="mx-auto mt-6 max-w-lg text-encre-douce">
          Vous saurez immédiatement quelle prestation correspond et dans quelle
          fourchette de prix vous vous situez. Sans engagement, sans rendez-vous.
        </p>
        <BoutonLien href="/devis" className="mt-10">
          Commencer
        </BoutonLien>
      </section>
    </>
  );
}
