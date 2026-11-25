import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export default function ConfidentialitePage() {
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
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h1 className="font-display text-3xl font-extrabold text-[#051122]">
            Politique de Confidentialité — GTM
          </h1>
        </div>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="font-display text-lg font-bold text-[#051122]">
              1. Collecte des données personnelles
            </h2>
            <p className="mt-2">
              Dans le cadre de l&apos;ouverture et de la gestion de votre compte
              GTM, nous collectons uniquement les informations nécessaires à
              votre identification et au traitement de vos opérations : nom
              complet, numéro de téléphone (NatCash / MonCash), adresse e-mail,
              numéro de compte unique attribué automatiquement, ainsi que les
              preuves de paiement soumises lors de vos dépôts.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-[#051122]">
              2. Protection et confidentialité des preuves de paiement
            </h2>
            <p className="mt-2">
              Vos captures et justificatifs de transfert NatCash sont conservés
              dans un espace numérique privé et chiffré. Seul le titulaire du
              compte et l&apos;administration habilitée peuvent y accéder à des
              fins exclusives de vérification comptable.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-[#051122]">
              3. Usage strictement interne et non-divulgation
            </h2>
            <p className="mt-2">
              GTM ne vend, ne loue et ne partage jamais vos données personnelles
              avec des tiers commerciaux. Vos coordonnées servent uniquement à
              la gestion de vos plans d&apos;épargne (30 jours), de vos
              demandes de retrait, de vos demandes de crédit et à l&apos;envoi
              de notifications ou rappels quotidiens.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-[#051122]">
              4. Vos droits d&apos;accès et de suppression
            </h2>
            <p className="mt-2">
              Vous pouvez consulter l&apos;intégralité de votre historique,
              exporter votre bilan financier (PDF / Excel) depuis votre espace
              membre ou contacter l&apos;administration via la messagerie directe
              pour toute demande de mise à jour ou de clôture de dossier.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
