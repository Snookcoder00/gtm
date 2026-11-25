import React from "react";
import Link from "next/link";
import { ArrowLeft, Cookie } from "lucide-react";

export default function CookiesPage() {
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
            <Cookie className="h-5 w-5" />
          </div>
          <h1 className="font-display text-3xl font-extrabold text-[#051122]">
            Politique relative aux Cookies — GTM
          </h1>
        </div>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="font-display text-lg font-bold text-[#051122]">
              1. Qu&apos;est-ce qu&apos;un cookie ?
            </h2>
            <p className="mt-2">
              Un cookie est un petit fichier texte enregistré dans votre
              navigateur lorsque vous consultez notre plateforme. Il permet de
              maintenir votre session active en toute sécurité et de mémoriser
              vos préférences d&apos;utilisation.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-[#051122]">
              2. Cookies utilisés sur GTM
            </h2>
            <ul className="mt-2 list-disc space-y-2 pl-5">
              <li>
                <strong>Cookies strictement nécessaires :</strong>{" "}
                indispensables à votre authentification sécurisée et au maintien
                de votre connexion sur votre espace client ou administrateur.
              </li>
              <li>
                <strong>Préférences de rappels & interface :</strong> mémorisent
                votre choix de consentement aux cookies et vos paramètres locaux
                d&apos;alarme quotidienne de paiement.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-[#051122]">
              3. Gestion de vos préférences
            </h2>
            <p className="mt-2">
              Vous pouvez à tout moment configurer votre navigateur pour
              bloquer ou supprimer les cookies. Toutefois, le blocage des
              cookies essentiels empêchera la connexion à votre espace personnel
              GTM.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
