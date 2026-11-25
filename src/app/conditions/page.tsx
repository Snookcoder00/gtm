import React from "react";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";

export default function ConditionsPage() {
  return (
    <div className="min-h-screen bg-[#FBF9F5] px-4 py-12 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#051122] hover:text-[#D4A017]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Retour à l&apos;accueil</span>
        </Link>

        <div className="mt-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#051122] text-[#EAB308]">
            <FileText className="h-5 w-5" />
          </div>
          <h1 className="font-display text-3xl font-extrabold text-[#051122]">
            Conditions & Politique d&apos;Utilisation — GTM
          </h1>
        </div>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="font-display text-lg font-bold text-[#051122]">
              1. Fonctionnement des 5 Plans d&apos;Épargne (30 jours)
            </h2>
            <p className="mt-2">
              GTM propose 5 plans d&apos;épargne quotidiens sur une durée de 30
              jours (50, 100, 150, 200 et 250 goud par jour). Les plans sont
              cumulables : un membre peut activer jusqu&apos;aux 5 plans en même
              temps sans obligation de parrainage.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-[#051122]">
              2. Dépôts NatCash, Retards & Validation
            </h2>
            <p className="mt-2">
              Les dépôts s&apos;effectuent via NatCash en mentionnant votre
              numéro de compte unique GTM et en joignant votre preuve de
              paiement. Chaque dépôt est vérifié par l&apos;administration. Les
              retards de dépôt quotidien sont suivis dans votre tableau de bord
              et doivent être régularisés pour compléter les 30 jours du cycle.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-[#051122]">
              3. Retraits & Accès au Crédit GTM
            </h2>
            <p className="mt-2">
              Le bouton de demande de retrait s&apos;active lorsque le plan
              atteint sa limite de 30 jours. Les envois sont réalisés par
              l&apos;administration via MonCash ou NatCash. L&apos;accès aux 5
              plans de crédit (30 jours) est exclusivement réservé aux membres
              disposant d&apos;au moins un plan d&apos;épargne GTM.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-[#051122]">
              4. Suspension & Résiliation
            </h2>
            <p className="mt-2">
              Toute tentative de fraude, soumission de fausse preuve de paiement
              ou réutilisation de référence de transaction entraîne le blocage
              ou la suppression immédiate du compte par l&apos;administration.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
