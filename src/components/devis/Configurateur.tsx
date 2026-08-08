"use client";

import { useMemo, useState, useTransition } from "react";
import { besoins, type CleBesoin } from "@/config/besoins";
import { echeances, questionsParBesoin } from "@/config/questions-devis";
import { lienWhatsApp } from "@/config/site";
import { Bouton, BoutonExterne } from "@/components/ui/Bouton";
import { enregistrerDemande } from "@/app/(site)/devis/actions";
import { formaterFcfa } from "@/utils/prix";

type Etape = 1 | 2 | 3 | 4;

const champ =
  "w-full rounded-lg border border-trait bg-papier px-4 py-3 text-encre placeholder:text-encre-tenue focus:border-encre focus:outline-none";

export function Configurateur({
  besoinInitial,
  prestationInitiale,
}: {
  besoinInitial: CleBesoin | null;
  prestationInitiale: string | null;
}) {
  // Quand on arrive depuis une page de besoin, la première question est déjà
  // répondue : la reposer donnerait l'impression que le site n'a pas suivi.
  const [etape, setEtape] = useState<Etape>(besoinInitial ? 2 : 1);
  const [besoin, setBesoin] = useState<CleBesoin | null>(besoinInitial);
  const [reponse, setReponse] = useState<string | null>(null);
  const [echeance, setEcheance] = useState<string | null>(null);

  const [nom, setNom] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [telephone, setTelephone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const [erreur, setErreur] = useState<string | null>(null);
  const [envoye, setEnvoye] = useState(false);
  const [enCours, demarrer] = useTransition();

  const question = besoin ? questionsParBesoin[besoin] : null;
  const optionChoisie = question?.options.find((o) => o.valeur === reponse) ?? null;
  const libelleBesoin = besoins.find((b) => b.cle === besoin)?.intitule ?? "";

  const estimation = useMemo(() => {
    if (!optionChoisie?.fourchette) return null;
    const [min, max] = optionChoisie.fourchette;
    return min === max
      ? formaterFcfa(min)
      : `${formaterFcfa(min)} – ${formaterFcfa(max)}`;
  }, [optionChoisie]);

  const recapitulatif = [
    libelleBesoin,
    optionChoisie?.intitule,
    echeances.find((e) => e.valeur === echeance)?.intitule,
  ]
    .filter(Boolean)
    .join(" · ");

  function envoyer() {
    setErreur(null);
    demarrer(async () => {
      const resultat = await enregistrerDemande({
        besoin,
        reponses: {
          ...(question && optionChoisie
            ? { [question.intitule]: optionChoisie.intitule }
            : {}),
          ...(prestationInitiale ? { "Prestation consultée": prestationInitiale } : {}),
          ...(estimation ? { "Fourchette annoncée": estimation } : {}),
        },
        echeance,
        nom,
        organisation,
        telephone,
        email,
        message,
        origine: prestationInitiale ? `prestation:${prestationInitiale}` : "devis",
      });

      // L'écran de confirmation n'apparaît qu'ici, après accusé de réception du
      // serveur. Le poser plus tôt afficherait « envoyé » sur une demande perdue.
      if (resultat.ok) setEnvoye(true);
      else setErreur(resultat.message);
    });
  }

  if (envoye) {
    return (
      <div className="rounded-xl border border-trait bg-papier-creux p-8 md:p-12">
        <p className="etiquette text-encre-tenue">Demande enregistrée</p>
        <h2 className="mt-5 text-titre font-semibold text-balance">
          C&apos;est noté, {nom.split(" ")[0]}.
        </h2>
        <p className="mt-4 max-w-lg text-encre-douce">
          Nous revenons vers vous sous 24 heures ouvrées au {telephone}. Si c&apos;est
          urgent, écrivez-nous directement — la conversation est déjà pré-remplie.
        </p>
        <BoutonExterne
          ton="plein"
          className="mt-8"
          href={lienWhatsApp(
            `Bonjour IGRID, je viens d'envoyer une demande depuis votre site.\n\nBesoin : ${recapitulatif}${
              estimation ? `\nFourchette annoncée : ${estimation}` : ""
            }\n\n${message}`.trim(),
          )}
        >
          Poursuivre sur WhatsApp
        </BoutonExterne>
      </div>
    );
  }

  return (
    <div>
      <ol className="mb-10 flex gap-2" aria-label="Progression">
        {([1, 2, 3, 4] as Etape[]).map((numero) => (
          <li
            key={numero}
            aria-current={etape === numero ? "step" : undefined}
            className={`h-0.5 flex-1 rounded-full transition-colors ${
              numero <= etape ? "bg-encre" : "bg-trait"
            }`}
          />
        ))}
      </ol>

      {etape === 1 && (
        <Section titre="Qu'est-ce qu'il vous manque ?" numero={1}>
          <div className="grid gap-3 sm:grid-cols-2">
            {besoins.map((b) => (
              <Choix
                key={b.cle}
                actif={besoin === b.cle}
                onClick={() => {
                  setBesoin(b.cle);
                  setReponse(null);
                  setEtape(2);
                }}
              >
                <span className="font-medium">{b.intitule}</span>
                <span className="mt-1 block text-sm text-encre-douce">{b.precision}</span>
              </Choix>
            ))}
          </div>
        </Section>
      )}

      {etape === 2 && question && (
        <Section titre={question.intitule} numero={2} onRetour={() => setEtape(1)}>
          <div className="grid gap-3">
            {question.options.map((option) => (
              <Choix
                key={option.valeur}
                actif={reponse === option.valeur}
                onClick={() => {
                  setReponse(option.valeur);
                  setEtape(3);
                }}
              >
                <span className="font-medium">{option.intitule}</span>
              </Choix>
            ))}
          </div>
        </Section>
      )}

      {etape === 3 && (
        <Section titre="Pour quand ?" numero={3} onRetour={() => setEtape(2)}>
          <div className="grid gap-3 sm:grid-cols-2">
            {echeances.map((e) => (
              <Choix
                key={e.valeur}
                actif={echeance === e.valeur}
                onClick={() => {
                  setEcheance(e.valeur);
                  setEtape(4);
                }}
              >
                <span className="font-medium">{e.intitule}</span>
              </Choix>
            ))}
          </div>
        </Section>
      )}

      {etape === 4 && (
        <Section titre="Comment vous joindre ?" numero={4} onRetour={() => setEtape(3)}>
          <form
            className="grid gap-4"
            onSubmit={(evenement) => {
              evenement.preventDefault();
              envoyer();
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="etiquette text-encre-tenue">Nom *</span>
                <input
                  required
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  className={`mt-2 ${champ}`}
                  autoComplete="name"
                />
              </label>
              <label className="block">
                <span className="etiquette text-encre-tenue">Entreprise</span>
                <input
                  value={organisation}
                  onChange={(e) => setOrganisation(e.target.value)}
                  className={`mt-2 ${champ}`}
                  autoComplete="organization"
                />
              </label>
              <label className="block">
                <span className="etiquette text-encre-tenue">Téléphone *</span>
                <input
                  required
                  type="tel"
                  inputMode="tel"
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  placeholder="+229 ..."
                  className={`mt-2 ${champ}`}
                  autoComplete="tel"
                />
              </label>
              <label className="block">
                <span className="etiquette text-encre-tenue">E-mail</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`mt-2 ${champ}`}
                  autoComplete="email"
                />
              </label>
            </div>

            <label className="block">
              <span className="etiquette text-encre-tenue">
                Quelque chose à préciser ?
              </span>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className={`mt-2 resize-y ${champ}`}
              />
            </label>

            {erreur && (
              <p role="alert" className="rounded-lg bg-papier-creux px-4 py-3 text-sm">
                {erreur}
              </p>
            )}

            <Bouton type="submit" disabled={enCours} className="mt-2 w-full sm:w-auto">
              {enCours ? "Envoi en cours…" : "Envoyer ma demande"}
            </Bouton>
          </form>
        </Section>
      )}

      {(recapitulatif || estimation) && (
        <div className="mt-10 border-t border-trait pt-6">
          {recapitulatif && (
            <p className="text-sm text-encre-douce">{recapitulatif}</p>
          )}
          {estimation ? (
            <p className="mt-2 text-sous-titre font-semibold">
              Fourchette indicative : {estimation}
            </p>
          ) : (
            reponse && (
              <p className="mt-2 text-sm text-encre-tenue">
                Ce type de projet ne se chiffre pas sans en parler — nous préférons
                vous le dire plutôt qu&apos;annoncer un montant qui changerait.
              </p>
            )
          )}
        </div>
      )}
    </div>
  );
}

function Section({
  titre,
  numero,
  onRetour,
  children,
}: {
  titre: string;
  numero: number;
  onRetour?: () => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-6 flex items-baseline gap-4">
        <span className="etiquette text-encre-tenue">
          {String(numero).padStart(2, "0")} / 04
        </span>
        {onRetour && (
          <button
            type="button"
            onClick={onRetour}
            className="etiquette text-encre-tenue underline underline-offset-4 hover:text-encre"
          >
            Retour
          </button>
        )}
      </div>
      <h2 className="mb-8 text-titre font-semibold text-balance">{titre}</h2>
      {children}
    </div>
  );
}

function Choix({
  actif,
  onClick,
  children,
}: {
  actif: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={actif}
      className={`rounded-xl border px-5 py-4 text-left transition-colors ${
        actif
          ? "border-encre bg-papier-creux"
          : "border-trait hover:border-trait-appuye hover:bg-papier-creux"
      }`}
    >
      {children}
    </button>
  );
}
