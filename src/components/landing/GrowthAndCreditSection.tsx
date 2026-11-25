"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Award,
  CreditCard,
  LockOpen,
  ArrowRight,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";
import { EXACT_SAVINGS_PLANS } from "./SavingsPlansSection";

export const EXACT_CREDIT_PLANS = [
  { id: 1, name: "Plan 1", credit: 2000, repayment: 2500 },
  { id: 2, name: "Plan 2", credit: 2500, repayment: 3125 },
  { id: 3, name: "Plan 3", credit: 3000, repayment: 3750 },
  { id: 4, name: "Plan 4", credit: 3500, repayment: 4375 },
  { id: 5, name: "Plan 5", credit: 4000, repayment: 5000 },
];

export function GrowthAndCreditSection() {
  return (
    <>
      {/* SECTION 3 : CROISSANCE & BONUS ANNUEL (croissance.png) */}
      <section className="border-b border-white/10 bg-[#051122] py-20 text-white lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Image 3 : croissance.png */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="flex justify-center lg:col-span-5"
            >
              <div className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-[#D4A017]/30 bg-gradient-to-b from-[#0A1D37] to-[#071426] p-8 shadow-2xl">
                <div className="relative aspect-square w-full">
                  <Image
                    src="/images/croissance.png"
                    alt="Croissance et Bonus Annuel GTM"
                    fill
                    sizes="(max-width: 1024px) 80vw, 350px"
                    className="object-contain"
                  />
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                  <span className="text-slate-300">Bonus Annuel Maximal</span>
                  <span className="font-display font-bold text-[#FDE68A] tabular-nums">
                    Jusqu&apos;à 9 000 goud
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Détails Croissance & Tableau Récapitulatif */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7"
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-[#D4A017]/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#FDE68A] ring-1 ring-[#D4A017]/30">
                <TrendingUp className="h-3.5 w-3.5 text-[#EAB308]" />
                Croissance & Bonus Annuel
              </span>
              <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                L&apos;évolution de vos versements et vos{" "}
                <span className="text-[#EAB308]">bonis ane a</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                À la fin de chaque cycle de 30 jours, vous recevez le montant
                prévu de votre plan, et vous cumulez en plus votre bonus annuel
                correspondant. Plus vous êtes régulier ou cumulez les plans,
                plus votre progression est forte.
              </p>

              {/* Tableau synthétique clair */}
              <div className="mt-6 overflow-hidden rounded-2xl border border-white/15 bg-[#0A1D37]/80">
                <table className="w-full text-left text-xs tabular-nums sm:text-sm">
                  <thead className="bg-white/[0.06] text-[11px] font-bold uppercase tracking-wider text-[#FDE68A]">
                    <tr>
                      <th className="px-4 py-3">Plan</th>
                      <th className="px-4 py-3">Dépôt / jour</th>
                      <th className="px-4 py-3">Wap resevwa (30j)</th>
                      <th className="px-4 py-3 text-right">Bonis ane a</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {EXACT_SAVINGS_PLANS.map((p) => (
                      <tr key={p.id} className="hover:bg-white/[0.03]">
                        <td className="px-4 py-3 font-bold text-white">
                          {p.name}
                        </td>
                        <td className="px-4 py-3 text-slate-300">
                          {p.daily} goud
                        </td>
                        <td className="px-4 py-3 font-bold text-emerald-400">
                          {p.payout} goud
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-[#FDE68A]">
                          + {p.bonus} goud
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 4 : CRÉDIT GTM (30 JOURS) (credit.png) */}
      <section
        id="credit"
        className="border-b border-slate-200/80 bg-white py-20 text-slate-900 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Colonne Gauche : Règles & 5 Plans de Crédit Exacts */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7"
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-[#FEF6D8] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#B8860B] ring-1 ring-[#D4A017]/30">
                <CreditCard className="h-3.5 w-3.5" />
                Crédit GTM — Échéance 30 Jours
              </span>

              <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#051122] sm:text-4xl">
                Avèk kredi GTM nan, w ap rive reyalize rèv ou. Envesti ak GTM,
                se pi bon chwa a !
              </h2>

              {/* Condition stricte d'accès au crédit */}
              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm font-semibold text-amber-950">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <span>
                  Pou gen aksè avèk kredi a fòk ou gen youn nan plan sa yo (au
                  moins un plan d&apos;épargne GTM actif ou complété).
                </span>
              </div>

              {/* Les 5 Plans de Crédit Exacts */}
              <div className="mt-7 space-y-3">
                {EXACT_CREDIT_PLANS.map((cp) => (
                  <div
                    key={cp.id}
                    className="flex flex-col justify-between gap-2 rounded-2xl border border-slate-200 bg-[#FBF9F5] px-5 py-4 transition-all hover:border-[#D4A017] sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#051122] text-xs font-bold text-[#FDE68A]">
                        P{cp.id}
                      </span>
                      <div>
                        <p className="font-display text-sm font-bold text-[#051122]">
                          {cp.name} — Kredi {cp.credit} goud pou 30 jou
                        </p>
                        <p className="text-xs text-slate-500">
                          GTM ap bay kredi {cp.credit} goud pou 30 jou
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#051122] ring-1 ring-slate-200 sm:self-center tabular-nums">
                      <CheckCircle2 className="h-4 w-4 text-[#0B6E4F]" />
                      <span>Wap vèse {cp.repayment} goud</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-7">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-full bg-[#051122] px-7 py-3.5 text-sm font-bold text-white shadow-lg transition-all hover:bg-[#0A1D37]"
                >
                  <LockOpen className="h-4 w-4 text-[#EAB308]" />
                  <span>Ouvrir mon compte pour débloquer le crédit</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>

            {/* Colonne Droite : Image 4 (credit.png) */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="flex justify-center lg:col-span-5"
            >
              <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-[#FBF9F5] p-8 shadow-xl">
                <div className="relative aspect-square w-full">
                  <Image
                    src="/images/credit.png"
                    alt="Crédit GTM sur 30 jours"
                    fill
                    sizes="(max-width: 1024px) 85vw, 400px"
                    className="object-contain"
                  />
                </div>
                <div className="mt-4 rounded-2xl bg-[#051122] p-4 text-center text-xs text-white">
                  <Award className="mx-auto mb-1.5 h-5 w-5 text-[#EAB308]" />
                  <p className="font-semibold">
                    Remboursement transparent sous 30 jours
                  </p>
                  <p className="mt-0.5 text-slate-300">
                    Versement reçu via MonCash ou NatCash
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
