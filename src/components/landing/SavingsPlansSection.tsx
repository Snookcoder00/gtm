"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  CalendarDays,
  Gift,
  Layers,
  ArrowUpRight,
  Sparkles,
  UserCheck,
} from "lucide-react";

export const EXACT_SAVINGS_PLANS = [
  {
    id: 1,
    name: "Plan 1",
    daily: 50,
    payout: 1000,
    bonus: 3000,
    highlight: false,
  },
  {
    id: 2,
    name: "Plan 2",
    daily: 100,
    payout: 2250,
    bonus: 4000,
    highlight: false,
  },
  {
    id: 3,
    name: "Plan 3",
    daily: 150,
    payout: 3500,
    bonus: 6000,
    highlight: true,
  },
  {
    id: 4,
    name: "Plan 4",
    daily: 200,
    payout: 5000,
    bonus: 6500,
    highlight: false,
  },
  {
    id: 5,
    name: "Plan 5",
    daily: 250,
    payout: 6000,
    bonus: 9000,
    highlight: false,
  },
];

export function SavingsPlansSection() {
  return (
    <section
      id="plans"
      className="relative overflow-hidden border-b border-slate-200/80 bg-[#FBF9F5] py-20 text-slate-900 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* En-tête + Illustration Épargne Quotidienne (epargne.png) */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-[#051122] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
              <Layers className="h-3.5 w-3.5 text-[#EAB308]" />
              Le Sol & Épargne Quotidienne (30 Jours)
            </span>

            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#051122] sm:text-4xl">
              5 Plan - 5 Opsyon : Ou ka fè tout 5 plan yo an menm tan.
            </h2>

            <p className="mt-4 text-base leading-relaxed text-slate-600">
              <strong className="text-[#051122]">Plan yo pa obligatwa !</strong>{" "}
              Choisissez un plan ou cumulez jusqu&apos;aux 5 plans en même
              temps selon votre rythme. Chaque cycle dure{" "}
              <strong className="text-[#051122]">30 jours</strong>, sans aucune
              obligation de parrainage.
            </p>

            <div className="mt-5 inline-flex items-start gap-2.5 rounded-2xl border border-[#0B6E4F]/25 bg-[#E6F4EF] px-4 py-3 text-sm font-medium text-[#08523A]">
              <UserCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0B6E4F]" />
              <span>
                Yon moun pa bezwen parene moun nan GTM. Envesti sèlman, epi
                resevwa pwofi w la.
              </span>
            </div>
          </motion.div>

          {/* Image 2 : epargne.png */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="flex justify-center lg:col-span-5"
          >
            <div className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xl">
              <div className="relative aspect-square w-full">
                <Image
                  src="/images/epargne.png"
                  alt="Le Sol et Épargne Quotidienne GTM"
                  fill
                  sizes="(max-width: 1024px) 80vw, 360px"
                  className="object-contain"
                />
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-slate-600">
                <span className="flex items-center gap-1.5 text-[#051122]">
                  <CalendarDays className="h-4 w-4 text-[#D4A017]" />
                  Cycle de 30 jours
                </span>
                <span className="rounded-full bg-[#FEF6D8] px-2.5 py-0.5 text-[#B8860B]">
                  Dépôts NatCash
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Grille des 5 Plans d'Épargne Exacts */}
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-6">
          {EXACT_SAVINGS_PLANS.map((plan, index) => {
            const colSpan = index < 3 ? "lg:col-span-2" : "lg:col-span-3";
            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                whileHover={{ y: -6 }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`${colSpan} relative flex flex-col justify-between overflow-hidden rounded-3xl p-7 transition-shadow duration-300 ${
                  plan.highlight
                    ? "bg-gradient-to-b from-[#0A1D37] to-[#051122] text-white shadow-2xl ring-2 ring-[#EAB308]"
                    : "border border-slate-200/90 bg-white text-slate-900 shadow-lg hover:border-[#D4A017]/60 hover:shadow-xl"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                        plan.highlight
                          ? "bg-[#EAB308] text-[#051122]"
                          : "bg-[#051122] text-[#FDE68A]"
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {plan.name}
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        plan.highlight ? "text-[#FDE68A]" : "text-slate-500"
                      }`}
                    >
                      30 jou
                    </span>
                  </div>

                  {/* Montant Quotidien */}
                  <div className="mt-5 border-b border-dashed border-current/15 pb-4">
                    <p
                      className={`text-xs font-semibold uppercase tracking-wider ${
                        plan.highlight ? "text-slate-300" : "text-slate-500"
                      }`}
                    >
                      Depoze chak jou
                    </p>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span
                        className={`font-display text-4xl font-extrabold tabular-nums ${
                          plan.highlight ? "text-[#EAB308]" : "text-[#051122]"
                        }`}
                      >
                        {plan.daily}
                      </span>
                      <span className="text-sm font-bold">goud / jou</span>
                    </div>
                  </div>

                  {/* Libellés & Chiffres Exacts */}
                  <div className="mt-5 space-y-3 text-sm tabular-nums">
                    <div
                      className={`flex items-center justify-between rounded-xl px-4 py-3 ${
                        plan.highlight
                          ? "bg-white/[0.06] ring-1 ring-white/10"
                          : "bg-slate-50 ring-1 ring-slate-200/70"
                      }`}
                    >
                      <span className="flex items-center gap-2 font-medium">
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${
                            plan.highlight
                              ? "text-emerald-400"
                              : "text-[#0B6E4F]"
                          }`}
                        />
                        Wap resevwa :
                      </span>
                      <span
                        className={`font-display text-lg font-extrabold ${
                          plan.highlight ? "text-white" : "text-[#051122]"
                        }`}
                      >
                        {plan.payout} goud
                      </span>
                    </div>

                    <div
                      className={`flex items-center justify-between rounded-xl px-4 py-3 ${
                        plan.highlight
                          ? "bg-[#EAB308]/15 ring-1 ring-[#EAB308]/40"
                          : "bg-[#FEF6D8]/80 ring-1 ring-[#D4A017]/30"
                      }`}
                    >
                      <span className="flex items-center gap-2 font-medium">
                        <Gift
                          className={`h-4 w-4 shrink-0 ${
                            plan.highlight
                              ? "text-[#FDE68A]"
                              : "text-[#B8860B]"
                          }`}
                        />
                        Bonis ane a :
                      </span>
                      <span
                        className={`font-display text-lg font-extrabold ${
                          plan.highlight ? "text-[#FDE68A]" : "text-[#B8860B]"
                        }`}
                      >
                        + {plan.bonus} goud
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <Link
                    href={`/register?plan=SAVINGS_PLAN_${plan.id}`}
                    className={`flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold uppercase tracking-wider transition-all ${
                      plan.highlight
                        ? "bg-gradient-to-r from-[#EAB308] to-[#D4A017] text-[#051122] shadow-lg shadow-[#D4A017]/25 hover:brightness-105"
                        : "bg-[#051122] text-white hover:bg-[#0A1D37]"
                    }`}
                  >
                    <span>Choisir {plan.name}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
