"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Smartphone,
  ArrowDownToLine,
  Clock,
  CheckCircle2,
  Layers,
  FileCheck2,
  Zap,
} from "lucide-react";

export function MobileAndCumulativeSection() {
  return (
    <>
      {/* SECTION 5 : SUIVI MOBILE, DÉPÔTS NATCASH & RETRAITS MONCASH/NATCASH (my-phone.png) */}
      <section className="border-b border-slate-200/80 bg-[#FBF9F5] py-20 text-slate-900 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Image 5 : my-phone.png */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="flex justify-center lg:col-span-5"
            >
              <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-xl">
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src="/images/my-phone.png"
                    alt="Suivi Mobile GTM, Dépôts NatCash et Retraits"
                    fill
                    sizes="(max-width: 1024px) 85vw, 400px"
                    className="object-contain"
                  />
                </div>
              </div>
            </motion.div>

            {/* Explication Suivi Mobile & Retraits */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7"
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-[#051122] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
                <Smartphone className="h-3.5 w-3.5 text-[#EAB308]" />
                Suivi Mobile, Dépôts NatCash & Retraits
              </span>

              <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#051122] sm:text-4xl">
                Suivez chaque jour de votre cycle et demandez votre retrait à
                l&apos;échéance
              </h2>

              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Depuis votre tableau de bord, vous visualisez l&apos;avancement
                de vos 30 jours, l&apos;historique de vos dépôts et vos
                graphiques de suivi en temps réel.
              </p>

              <div className="mt-6 space-y-4">
                <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-[#0B6E4F]" />
                  <div>
                    <h3 className="text-sm font-bold text-[#051122]">
                      Dépôts clients via NatCash
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Vous effectuez votre dépôt sur le compte NatCash officiel
                      GTM, puis vous soumettez votre preuve de paiement avec
                      votre numéro de compte automatique.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#D4A017]" />
                  <div>
                    <h3 className="text-sm font-bold text-[#051122]">
                      Bouton « Demander un retrait » activé à 30 jours
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Dès que votre plan arrive à sa limite de 30 jours, le
                      bouton de demande de retrait s&apos;active automatiquement
                      sur votre espace client.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <ArrowDownToLine className="mt-0.5 h-5 w-5 shrink-0 text-[#051122]" />
                  <div>
                    <h3 className="text-sm font-bold text-[#051122]">
                      Versement Admin en MonCash ou NatCash
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      L&apos;administrateur valide votre demande et vous envoie
                      vos fonds mensuels sur votre numéro{" "}
                      <strong>MonCash</strong> ou <strong>NatCash</strong>.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 6 : 5 PLANS CUMULABLES & VALIDATION RAPIDE (transact.png) */}
      <section className="border-b border-white/10 bg-[#0A1D37] py-20 text-white lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Texte & Points Clés */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7"
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-[#EAB308]/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#FDE68A] ring-1 ring-[#EAB308]/30">
                <Zap className="h-3.5 w-3.5 text-[#EAB308]" />
                5 Plans Cumulables & Validation Rapide
              </span>

              <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Pilotez jusqu&apos;aux 5 plans en même temps, avec contrôle
                NatCash transparent
              </h2>

              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                Votre espace GTM vous permet de suivre simultanément plusieurs
                plans actifs. Chaque dépôt NatCash envoyé est vérifié par
                l&apos;administrateur à l&apos;aide de votre{" "}
                <strong className="text-white">preuve de paiement</strong> et de
                votre <strong className="text-white">numéro de compte</strong>{" "}
                pour garantir un traitement rapide et fiable (
                <em>Peman rapid ak fyab</em>).
              </p>

              <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-[#051122] p-5">
                  <Layers className="h-6 w-6 text-[#EAB308]" />
                  <h3 className="mt-3 font-display text-base font-bold text-white">
                    Cumul des 5 Plans
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    Activez 1, 2, 3, 4 ou les 5 plans d&apos;épargne en
                    parallèle selon vos objectifs mensuels.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#051122] p-5">
                  <FileCheck2 className="h-6 w-6 text-emerald-400" />
                  <h3 className="mt-3 font-display text-base font-bold text-white">
                    Validation Admin Rapide
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    Vérification de votre capture NatCash + numéro de compte
                    unique avec mise à jour instantanée.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-[#FDE68A]">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span>
                  Suivi instantané et mises à jour en temps réel de vos plans
                </span>
              </div>
            </motion.div>

            {/* Image 6 : transact.png */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="flex justify-center lg:col-span-5"
            >
              <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-white/95 p-4 shadow-2xl">
                <div className="relative aspect-[4/4] w-full">
                  <Image
                    src="/images/transact.png"
                    alt="Gestion simultanée des 5 plans GTM"
                    fill
                    sizes="(max-width: 1024px) 85vw, 400px"
                    className="object-contain"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
