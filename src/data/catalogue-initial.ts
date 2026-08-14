import type { CleBesoin } from "@/config/besoins";
import type { Formation, Prestation, Realisation } from "@/types/contenus";

/**
 * Catalogue initial d'IGRID — source du seed SQL.
 *
 * Ce fichier ne sert plus le site : les pages lisent toutes Supabase. Il ne subsiste
 * que pour peupler une base neuve — `pnpm seed:sql` en dérive
 * supabase/seeds/0001_catalogue_initial.sql — et pour garder consignée la provenance
 * de chaque donnée.
 *
 * Ne jamais éditer le fichier SQL à la main : il serait écrasé à la génération
 * suivante, et on se retrouverait avec deux jeux de données divergents dont un
 * seul est testé. Le contenu qui fait foi est celui de la base : une fois le seed
 * passé, IGRID modifie depuis son tableau de bord et ce fichier ne suit pas.
 *
 * PROVENANCE — relevé le 2026-08-08 :
 *  - Tarifs : page « Offres » d'igrid.media. Ce qu'IGRID ne publie pas reste à
 *    `null`, ce qui s'affiche « Sur devis ». Aucun prix inventé.
 *  - Visuels : médiathèque de l'ancien site, fichiers de 2018 à 2022, complétés par
 *    la page Facebook. Les fichiers de 2023 ont été écartés : ils ne proviennent pas
 *    d'IGRID mais du contenu injecté sur l'ancien site — voir docs/MISE_EN_LIGNE.md.
 *  - Textes de contexte : descriptifs de ce que montre le visuel. Ils n'affirment
 *    rien sur les résultats obtenus, qu'IGRID seule connaît. À relire avant toute
 *    mise en ligne publique.
 *  - Aucun témoignage : la page Facebook annonce 6 avis à 100 %, mais leur texte
 *    n'est pas accessible. Fabriquer une citation attribuée à une entreprise
 *    réelle serait un faux.
 */

type PrestationSource = Omit<Prestation, "id" | "publie" | "image_url"> &
  Partial<Pick<Prestation, "image_url">>;
type RealisationSource = Omit<Realisation, "id" | "publie" | "couverture"> &
  Partial<Pick<Realisation, "couverture">>;
type FormationSource = Omit<Formation, "id" | "publie" | "programme"> &
  Partial<Pick<Formation, "programme">>;

const b = (...cles: CleBesoin[]) => cles;

const prestationsSource: PrestationSource[] = [
  {
    slug: "abonnement-mensuel",
    titre: "Abonnement mensuel illimité",
    resume:
      "Vos visuels produits en continu, sans repasser par un devis à chaque demande.",
    description:
      "Un forfait mensuel qui couvre l'ensemble de vos besoins graphiques courants : publications pour les réseaux, affiches, supports d'annonce, déclinaisons. Vous demandez, nous produisons, sans nouvelle négociation à chaque fois.",
    besoins: b("reseaux-sociaux", "visibilite-rue", "support-imprime"),
    prix_min: 150000,
    prix_max: 150000,
    unite_prix: "par mois",
    ordre: 1,
  },
  {
    slug: "lot-affiches-web",
    titre: "Lot d'affiches web",
    resume: "De 5 à 20 visuels pour alimenter vos réseaux sur plusieurs semaines.",
    description:
      "Conçues comme une série cohérente et non comme des images isolées : même grille, même traitement typographique, même signature. C'est la répétition qui rend une marque reconnaissable.",
    besoins: b("reseaux-sociaux"),
    prix_min: 40000,
    prix_max: 120000,
    unite_prix: "selon le nombre",
    ordre: 2,
  },
  {
    slug: "roll-up-enseigne",
    titre: "Roll-up et enseigne",
    resume: "Le support qui vous rend visible depuis la rue ou l'allée d'un salon.",
    description:
      "Conception adaptée à la distance de lecture : ce qui fonctionne sur un écran de téléphone est illisible à cinq mètres.",
    besoins: b("visibilite-rue"),
    prix_min: 20000,
    prix_max: null,
    unite_prix: "par support",
    ordre: 3,
  },
  {
    slug: "design-etiquette",
    titre: "Design d'étiquette",
    resume: "L'habillage qui fait prendre votre produit en rayon plutôt que l'autre.",
    description:
      "Étiquettes et emballages pensés pour l'impression réelle : zones de sécurité, contraintes de découpe, lisibilité des mentions obligatoires.",
    besoins: b("produit-emballage"),
    prix_min: 5000,
    prix_max: null,
    unite_prix: "par référence",
    ordre: 4,
  },
  {
    slug: "identite-de-marque",
    titre: "Identité de marque",
    resume: "Logo, couleurs, typographies et déclinaisons sur tous vos supports.",
    description:
      "Nous ne livrons pas un logo seul. Une identité n'existe que déclinée : carte de visite, papeterie, textile, enseigne, réseaux. C'est cette cohérence qui rend une marque crédible.",
    besoins: b("identite"),
    prix_min: null,
    prix_max: null,
    unite_prix: null,
    ordre: 5,
  },
  {
    slug: "conception-interface",
    titre: "Conception d'interface",
    resume: "Maquettes d'application mobile, de logiciel ou de site.",
    description:
      "Écrans conçus dans l'ordre où l'utilisateur les rencontre, jusqu'aux états d'erreur et aux écrans vides — ce sont eux qui font échouer un produit, pas la page d'accueil.",
    besoins: b("application"),
    prix_min: null,
    prix_max: null,
    unite_prix: null,
    ordre: 6,
  },
  {
    slug: "supports-imprimes",
    titre: "Supports imprimés",
    resume: "Flyers, dépliants, catalogues, magazines.",
    description:
      "Mise en page destinée à être lue, pas seulement regardée : hiérarchie de l'information, chemin de lecture, préparation des fichiers pour l'imprimeur.",
    besoins: b("support-imprime"),
    prix_min: null,
    prix_max: null,
    unite_prix: null,
    ordre: 7,
  },
  {
    slug: "pack-echo-1",
    titre: "Pack Écho 1",
    resume: "Le nécessaire pour exister : logo, papeterie, roll-up, flyer et réseaux.",
    description:
      "01 logo, 01 maquette de papier à en-tête, 01 maquette de carte de visite, 01 design de roll-up, 01 flyer A5 et 02 visuels carrés pour les réseaux. Le tarif descend à 70 000 F si vous avez déjà votre logo.",
    besoins: b("identite", "support-imprime", "visibilite-rue", "reseaux-sociaux"),
    prix_min: 70000,
    prix_max: 100000,
    unite_prix: "selon le logo",
    image_url: "/visuels/igrid-pack-echo-1.jpg",
    ordre: 8,
  },
  {
    slug: "pack-echo-2",
    titre: "Pack Écho 2",
    resume: "De quoi alimenter une campagne quand la marque existe déjà.",
    description:
      "03 visuels carrés pour les réseaux, 02 designs de flyer A5 et 01 design de roll-up. Conçu pour une opération datée plutôt que pour une création d'identité.",
    besoins: b("reseaux-sociaux", "support-imprime", "visibilite-rue"),
    prix_min: 70000,
    prix_max: 70000,
    unite_prix: "le pack",
    image_url: "/visuels/igrid-pack-echo-2.jpg",
    ordre: 9,
  },
  {
    slug: "pack-on-lallume",
    titre: "Pack On l'allume",
    resume: "Relancer une activité qui s'est endormie, sur tous les fronts à la fois.",
    description:
      "01 visuel et sa déclinaison en flyer, 01 visuel de relance d'activité, 01 bannière de page Facebook, 01 design de roll-up, 01 design de carte de visite et 01 design d'en-tête ou de facturier.",
    besoins: b("reseaux-sociaux", "visibilite-rue", "support-imprime", "identite"),
    prix_min: 65000,
    prix_max: 65000,
    unite_prix: "le pack",
    image_url: "/visuels/igrid-pack-on-lallume.jpg",
    ordre: 10,
  },
  {
    slug: "pack-pro",
    titre: "Pack Pro",
    resume: "Un logo professionnel et tout ce qui doit le porter.",
    description:
      "01 logo PRO, 01 maquette de carte de visite, 01 maquette d'en-tête, 03 affiches pour les réseaux sociaux, et au choix 02 designs de roll-up ou 01 design d'enseigne.",
    besoins: b("identite", "reseaux-sociaux", "visibilite-rue", "support-imprime"),
    prix_min: 90000,
    prix_max: 90000,
    unite_prix: "le pack",
    image_url: "/visuels/igrid-pack-dohi.jpg",
    ordre: 11,
  },
  {
    slug: "pack-calendriers-goodies",
    titre: "Pack Calendriers et goodies",
    resume: "Ce qu'on offre en fin d'année et qui reste au mur douze mois.",
    description:
      "01 maquette de calendrier mural, 01 maquette de calendrier chevalet, les maquettes de goodies — porte-clés, stylos, blocs-notes, tee-shirts, polos — et 01 design de flyer.",
    besoins: b("support-imprime"),
    prix_min: 120000,
    prix_max: 120000,
    unite_prix: "le pack",
    image_url: "/visuels/igrid-pack-dohi.jpg",
    ordre: 12,
  },
  {
    slug: "pack-visibilite-plus",
    titre: "Pack Visibilité+",
    resume: "Cinq vidéos courtes pour tenir vos réseaux sans rien tourner vous-même.",
    description:
      "01 flyer animé « Bonne semaine », 01 flyer animé « Bon week-end », 01 flyer animé de présentation de vos produits et services, 01 flyer animé invitant à vous suivre sur vos réseaux, et 01 vidéo d'indication pour trouver vos locaux. D'autres options à la demande.",
    besoins: b("reseaux-sociaux"),
    prix_min: null,
    prix_max: null,
    unite_prix: null,
    image_url: "/visuels/igrid-pack-visibilite-plus.jpg",
    ordre: 13,
  },
];

const realisationsSource: RealisationSource[] = [
  {
    slug: "asic-group-identite",
    titre: "Identité complète ASIC-GROUP",
    client: "ASIC-GROUP",
    secteur: "Mine, énergie et travaux publics",
    annee: 2025,
    categorie: "logo",
    besoins: b("identite", "visibilite-rue", "support-imprime"),
    resume:
      "Du logo au totem d'entrée, en passant par le pick-up de chantier et les badges.",
    contexte:
      "Un groupe multisectoriel guinéen qui devait paraître solide devant un ministère comme sur un site minier. Le sigle boussole et l'orbite se déclinent du bloc-notes à l'enseigne de toit, et le même geste orange traverse le flanc des véhicules. C'est cette répétition qui fait reconnaître l'entreprise avant qu'on ait lu son nom.",
    visuels: [
      "/visuels/asic-group-papeterie.jpg",
      "/visuels/asic-group-logo.jpg",
      "/visuels/asic-group-cartes-visite.jpg",
      "/visuels/asic-group-bloc-notes.jpg",
      "/visuels/asic-group-depliant.jpg",
      "/visuels/asic-group-roll-up.jpg",
      "/visuels/asic-group-totem.jpg",
      "/visuels/asic-group-enseigne.jpg",
      "/visuels/asic-group-vehicule.jpg",
      "/visuels/asic-group-badges.jpg",
    ],
    ordre: 200,
  },
  {
    slug: "all-nine-plus-identite",
    titre: "Identité All Nine Plus et ses deux enseignes",
    client: "All Nine Plus",
    secteur: "Électroménager et immobilier",
    annee: 2025,
    categorie: "logo",
    besoins: b("identite", "visibilite-rue", "support-imprime"),
    resume:
      "Une marque mère, deux enseignes filles, une seule grammaire visuelle.",
    contexte:
      "Le monogramme a+n devait fonctionner seul et porter deux activités sans se dédoubler : Megastore pour l'électroménager, Villas pour l'immobilier. Le plus doré change de place, le reste ne bouge pas. Décliné sur la façade du magasin, la bâche d'accueil, le totem, la papeterie et jusqu'aux mugs.",
    // Couverture explicite : sans elle, la tuile montrerait la papeterie, comme
    // ASIC-GROUP juste au-dessus dans la grille. Deux planches à plat sur fond
    // crème côte à côte se lisent comme un doublon. La devanture donne le
    // contraste, et dit une autre facette du même travail.
    couverture: "/visuels/all-nine-megastore-enseigne.jpg",
    visuels: [
      "/visuels/all-nine-papeterie.jpg",
      "/visuels/all-nine-logo.jpg",
      "/visuels/all-nine-megastore-enseigne.jpg",
      "/visuels/all-nine-villas-bache.jpg",
      "/visuels/all-nine-totem.jpg",
      "/visuels/all-nine-roll-up.jpg",
      "/visuels/all-nine-depliant.jpg",
      "/visuels/all-nine-bloc-notes.jpg",
      "/visuels/all-nine-villas-cartes.jpg",
      "/visuels/all-nine-mugs.jpg",
    ],
    ordre: 195,
  },
  {
    slug: "coiffure-express-gammes",
    titre: "Étiquettes et gammes Coiffure Express",
    client: "Coiffure Express",
    secteur: "Cosmétique capillaire",
    annee: null,
    categorie: "print",
    besoins: b("produit-emballage", "reseaux-sociaux"),
    resume:
      "Une planche d'étiquettes et trois gammes qui se distinguent sans se séparer.",
    contexte:
      "Chaque référence porte ses mentions obligatoires, son mode d'emploi bilingue et son grammage dans un format contraint par la bouteille. La couleur sépare les gammes — hommes, enfants, anti-pelliculaire — pendant que le logo et la structure restent identiques d'un produit à l'autre.",
    visuels: [
      "/visuels/coiffure-express-etiquettes.jpg",
      "/visuels/coiffure-express-anti-pelliculaire.jpg",
      "/visuels/coiffure-express-gamme-hommes.jpg",
      "/visuels/coiffure-express-gamme-enfants.jpg",
      "/visuels/coiffure-express-peau-neuve.jpg",
      "/visuels/coiffure-express-peau-neuve-nb.jpg",
    ],
    ordre: 190,
  },
  {
    slug: "akpe-optik-journee-femmes",
    titre: "Journée des droits des femmes — Akpe Optik",
    client: "Akpe Optik",
    secteur: "Optique",
    annee: null,
    categorie: "affichage",
    besoins: b("reseaux-sociaux"),
    resume: "Deux visuels d'opticien qui font travailler l'œil du lecteur.",
    contexte:
      "Une remise se gagne en déchiffrant une phrase noyée dans des lettres parasites : le message devient un test de vue, et le test de vue devient la publicité. Le second visuel monte la monture en symbole féminin.",
    visuels: [
      "/visuels/akpe-optik-message-cache.jpg",
      "/visuels/akpe-optik-vision.jpg",
    ],
    ordre: 180,
  },
  {
    slug: "johora-pastries-journee-femmes",
    titre: "Journée des droits des femmes — Johora Pastries",
    client: "Johora Pastries",
    secteur: "Pâtisserie",
    annee: null,
    categorie: "affichage",
    besoins: b("reseaux-sociaux"),
    resume: "Un profil de femme sculpté entièrement en viennoiseries.",
    contexte:
      "Le produit ne se pose pas à côté du message, il le compose. Croissants et carrés de chocolat dessinent la coiffure et le buste, ce qui permet de parler de la journée sans quitter le métier du client.",
    visuels: ["/visuels/johora-pastries-journee-femmes.jpg"],
    ordre: 175,
  },
  {
    slug: "matanti-paques",
    titre: "Couronne de Pâques Matanti",
    client: "Matanti",
    secteur: "Agroalimentaire",
    annee: null,
    categorie: "affichage",
    besoins: b("reseaux-sociaux"),
    resume: "Une couronne d'épines tressée en spaghettis, sauce tomate comprise.",
    contexte:
      "Le pari est de dire une fête religieuse avec le produit lui-même plutôt qu'avec une image pieuse rapportée. Le paquet reste en bas à droite, petit : c'est la couronne qui fait le travail.",
    visuels: ["/visuels/matanti-paques.jpg"],
    ordre: 170,
  },
  {
    slug: "sunshine-lancement",
    titre: "Lancement Sunshine",
    client: "Sunshine",
    secteur: "Cosmétique",
    annee: null,
    categorie: "affichage",
    besoins: b("reseaux-sociaux", "produit-emballage"),
    resume: "Le pot comme socle, littéralement.",
    contexte:
      "Le produit est agrandi jusqu'à devenir un meuble sur lequel le mannequin s'assoit. Les quatre bénéfices tiennent dans un bloc blanc à gauche, hors de l'image, pour rester lisibles en vignette.",
    visuels: ["/visuels/sunshine-lancement.jpg"],
    ordre: 165,
  },
  {
    slug: "xpress-delivery-lancement",
    titre: "Lancement Xpress Delivery",
    client: "Xpress Delivery",
    secteur: "Livraison",
    annee: null,
    categorie: "affichage",
    besoins: b("reseaux-sociaux", "identite"),
    resume: "Une image coupée en deux : le magasin d'un côté, le pas de porte de l'autre.",
    contexte:
      "Le service se raconte en une seule scène plutôt qu'en une liste d'arguments. Le livreur franchit la couture centrale, et le trajet se comprend sans une ligne de texte.",
    visuels: ["/visuels/xpress-delivery-lancement.jpg"],
    ordre: 160,
  },
  {
    slug: "offre-connexion-10-giga",
    titre: "Offre 10 Go",
    client: null,
    secteur: "Télécommunications",
    annee: null,
    categorie: "affichage",
    besoins: b("reseaux-sociaux"),
    resume: "Une offre de données rendue mémorable par une image absurde.",
    contexte:
      "Un empereur en manteau d'hermine surfe sur une planche au-dessus du routeur. Le volume et le prix sont traités comme deux pastilles pleines, lisibles avant même l'illustration — c'est ce qu'on retient d'une offre télécom.",
    visuels: ["/visuels/connexion-10-giga.jpg"],
    ordre: 155,
  },
  {
    slug: "quoiacheter-kakemonos",
    titre: "Kakémonos de campagne",
    client: "Quoiacheter?",
    secteur: "Commerce en ligne",
    annee: 2022,
    categorie: "affichage",
    besoins: b("visibilite-rue", "reseaux-sociaux"),
    resume: "Deux kakémonos pour tenir un stand et une devanture avec un seul message.",
    contexte:
      "La promesse tenait en trois mots — payez à la livraison — et devait rester lisible à plusieurs mètres, au milieu d'un salon. Tout le reste, produits et QR code, est descendu sous la ligne des yeux.",
    visuels: ["/visuels/publish-241.jpg"],
    ordre: 100,
  },
  {
    slug: "quoiacheter-flyers",
    titre: "Flyers Mois du consommons local",
    client: "Quoiacheter?",
    secteur: "Commerce en ligne",
    annee: 2022,
    categorie: "print",
    besoins: b("support-imprime", "reseaux-sociaux"),
    resume: "Deux flyers recto-verso pour une opération nationale à date fixe.",
    contexte:
      "Deux cibles dans une même campagne : le commerçant qu'on invite à ouvrir sa boutique, l'acheteur à qui on montre le catalogue. Une face pour chacun, une charte commune.",
    visuels: ["/visuels/publish-261.jpg"],
    ordre: 95,
  },
  {
    slug: "ruby-store-identite",
    titre: "Identité complète Ruby Store",
    client: "Ruby Store",
    secteur: "Commerce en ligne",
    annee: 2021,
    categorie: "logo",
    besoins: b("identite", "application"),
    resume: "Du logo à la tenue des livreurs, en passant par l'application et le site.",
    contexte:
      "Une identité ne se juge pas sur le logo mais sur ses déclinaisons. Celle-ci a été construite en même temps que ses supports : papeterie, carte de visite, icône d'application, maquette de boutique en ligne, polos noirs et rouges pour les équipes.",
    visuels: ["/visuels/combin-ruby.jpg"],
    ordre: 90,
  },
  {
    slug: "ordiak-pro-identite",
    titre: "Identité et papeterie OrdiaK Pro",
    client: "OrdiaK Pro",
    secteur: "BTP, eaux et assainissement",
    annee: 2022,
    categorie: "logo",
    besoins: b("identite", "support-imprime"),
    resume:
      "Une marque de BTP qui devait inspirer confiance sur un chantier comme dans un bureau.",
    contexte:
      "Le casque intégré au sigle donne le métier au premier regard. Le motif de chevrons se décline de l'enveloppe au gilet de chantier, ce qui permet de reconnaître l'entreprise sans même lire son nom.",
    visuels: ["/visuels/OP-temp-u2.jpg", "/visuels/ordiak2.jpg"],
    ordre: 85,
  },
  {
    slug: "negocium-etiquettes",
    titre: "Étiquettes produits Negocium",
    client: "Negocium Center",
    secteur: "Agroalimentaire",
    annee: 2022,
    categorie: "print",
    besoins: b("produit-emballage"),
    resume: "Une gamme d'étiquettes qui se reconnaît en rayon avant d'être lue.",
    contexte:
      "Quatre références, quatre couleurs, une même structure : le produit en photo occupe la moitié droite, le nom traverse en grand, les mentions obligatoires restent groupées à gauche. On identifie la gamme de loin, on distingue le parfum de près.",
    visuels: ["/visuels/sticker-2x1.jpg"],
    ordre: 80,
  },
  {
    slug: "harold-photographie-brunch",
    titre: "Flyer New Year's Brunch",
    client: "Harold Photographie",
    secteur: "Événementiel",
    annee: 2022,
    categorie: "print",
    besoins: b("support-imprime", "reseaux-sociaux"),
    resume:
      "Un flyer d'événement où le programme et les tarifs devaient tenir sans étouffer l'image.",
    contexte:
      "Un événement se vend sur une ambiance, mais s'achète sur un tarif. Le visuel occupe le centre, la grille de prix est traitée comme un bloc distinct en bas, lisible même en vignette sur un téléphone.",
    visuels: ["/visuels/event-temp31.jpg"],
    ordre: 75,
  },
  {
    slug: "planche-identites",
    titre: "Six identités, six secteurs",
    client: null,
    secteur: "Secteurs variés",
    annee: 2021,
    categorie: "logo",
    besoins: b("identite"),
    resume: "Oréwa, Dònan, Baby Shop, Kids House, À 2 Roues, Procom & Business.",
    contexte:
      "Un même studio, six registres : le sceau doré d'une marque de prestige, le lettrage rond d'une boutique enfants, la ligne épurée d'un cabinet. La marque de fabrique d'une agence, c'est de ne pas en avoir une seule.",
    visuels: [
      "/visuels/logo-combin-publish1.jpg",
      "/visuels/creation_de_logo_design.jpg",
      "/visuels/afi.jpg",
    ],
    ordre: 70,
  },
  {
    slug: "abuka-stock-manager",
    titre: "Interfaces Abuka et Stock Manager",
    client: "Enova Technologies",
    secteur: "Logiciel de gestion",
    annee: 2018,
    categorie: "logiciel",
    besoins: b("application"),
    resume: "Écrans de connexion et tableaux de bord pour deux logiciels de gestion.",
    contexte:
      "Deux outils métier destinés à des postes fixes, pensés pour des sessions longues : contraste tenu, zones de saisie larges, fonctions principales atteignables sans défilement.",
    visuels: ["/visuels/design_interfaces_design.jpg"],
    ordre: 65,
  },
];

const formationsSource: FormationSource[] = [
  {
    slug: "gradient-graphisme",
    titre: "Gradient — le graphisme de zéro en huit mois",
    niveau: "debutant",
    besoins: b("monter-en-competence"),
    // Une formation qui se compte en mois, pas en heures : duree_heures reste nul
    // et c'est le libellé qui parle. Convertir en heures donnerait un nombre exact
    // et faux.
    duree_heures: null,
    duree_libelle: "8 mois",
    // IGRID ne publie pas ce tarif. « Sur devis » s'affiche à la place — jamais un
    // montant approché.
    prix: null,
    resume:
      "La formation longue de Spanic, l'école d'IGRID : partir de zéro et sortir avec un métier.",
    programme:
      "Au programme : théorie de la couleur et typographie, identité visuelle et branding, design digital et print. Six mois de cours pratiques en demi-journées, puis un mois d'immersion en agence chez IGRID, puis un mois d'ateliers chez ceux qui fabriquent ce qu'on dessine — menuiserie ou soudure, imprimerie, sérigraphie, reportage. Le cursus déborde volontairement du graphisme : bases de l'intelligence artificielle, community management, marketing digital et comptabilité.",
    prerequis: "Aucun. La formation part de zéro.",
    ordre: 1,
  },
  {
    slug: "spanic-cours-du-soir",
    titre: "Cours du soir — formation certifiée",
    niveau: "debutant",
    besoins: b("monter-en-competence"),
    duree_heures: null,
    duree_libelle: "3 mois",
    // Non publié par IGRID, donc « Sur devis » — jamais de montant approché.
    prix: null,
    resume:
      "Devenir graphiste sans quitter son emploi : les cours se tiennent le soir.",
    programme:
      "Maîtriser les bases du design, créer des logos et des identités visuelles, concevoir des visuels d'impact pour les réseaux sociaux. Horaires adaptés, apprentissage progressif, zéro théorie inutile. Ouverte aux collégiens, étudiants et professionnels, à Dèkoungbé, rue de l'Église Catholique.",
    prerequis: "Aucun. Elle s'adresse aux débutants comme aux autodidactes.",
    ordre: 2,
  },
  {
    slug: "photoshop-debutant",
    titre: "Photoshop — niveau débutant",
    niveau: "debutant",
    besoins: b("monter-en-competence"),
    duree_heures: 20,
    duree_libelle: "20 heures",
    prix: 70000,
    resume: "Prendre en main l'outil et produire seul ses premiers visuels propres.",
    prerequis: "Aucun. Un ordinateur portable est recommandé.",
    ordre: 3,
  },
  {
    slug: "photoshop-avance",
    titre: "Photoshop — niveau avancé",
    niveau: "avance",
    besoins: b("monter-en-competence"),
    duree_heures: 20,
    duree_libelle: "20 heures",
    prix: 70000,
    resume: "Détourage, retouche, composition, préparation de fichiers pour l'impression.",
    prerequis: "Maîtriser les bases de l'interface et des calques.",
    ordre: 4,
  },
  {
    slug: "creativite-avancee",
    titre: "Créativité avancée",
    niveau: "expert",
    besoins: b("monter-en-competence"),
    duree_heures: null,
    duree_libelle: "2 mois",
    prix: 100000,
    resume:
      "Passer de l'exécution à la conception : trouver l'idée avant d'ouvrir le logiciel.",
    prerequis: "Pratique régulière d'un outil de création graphique.",
    ordre: 5,
  },
];

// `id` est volontairement absent : Postgres l'engendre. En laisser un ici le ferait
// recopier dans l'insert, qui échouerait — et le type l'interdit désormais.
export const prestationsInitiales: Omit<Prestation, "id">[] = prestationsSource.map((p) => ({
  ...p,
  image_url: p.image_url ?? null,
  publie: true,
}));

export const realisationsInitiales: Omit<Realisation, "id">[] = realisationsSource.map((r) => ({
  ...r,
  couverture: r.couverture ?? null,
  publie: true,
}));

export const formationsInitiales: Omit<Formation, "id">[] = formationsSource.map((f) => ({
  ...f,
  programme: f.programme ?? null,
  publie: true,
}));
