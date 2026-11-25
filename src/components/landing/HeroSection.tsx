"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Lock,
  UserPlus,
  ShieldCheck,
  Zap,
  Infinity as InfinityIcon,
  Layers,
  Sparkles,
  CheckCircle2,
  Smartphone,
  Award,
} from "lucide-react";

const SLOGAN_OFFICIEL =
  "Gagnez vos rêves — Ma première part, c'est de l'investir pour réinvestir.";

export function HeroSection() {
  return (
    <section
      id="accueil"
      className="relative overflow-hidden bg-[#051122] text-white"
    >
      {/* Arrière-plan architectural & halos dorés */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,160,23,0.16),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(10,29,55,0.92),#051122)]" />
      <div className="pointer-events-none absolute -right-28 top-12 h-[540px] w-[540px] rounded-full border border-[#D4A017]/20 opacity-60" />
      <div className="pointer-events-none absolute -right-12 top-28 h-[420px] w-[420px] rounded-full border border-[#FDE68A]/15 opacity-50" />

      <div className="relative mx-auto max-w-7xl px-4 pt-14 pb-20 sm:px-6 lg:px-8 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* COLONNE GAUCHE : Identité, Slogan Corrigé, Copywriting Fort & Boutons d'Action */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            {/* Sur-titre */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4A017]/35 bg-[#0A1D37] px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#FDE68A]">
              <Sparkles className="h-3.5 w-3.5 text-[#EAB308]" />
              <span>GTM — Plateforme d&apos;Investissement</span>
            </div>

            {/* Grand Titre Percurtant */}
            <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.3rem] lg:leading-[1.12]">
              Investissez sans contrainte,{" "}
              <span className="bg-gradient-to-r from-[#FDE68A] via-[#EAB308] to-[#D4A017] bg-clip-text text-transparent">
                recevez vos profits
              </span>{" "}
              en toute confiance.
            </h1>

            {/* Slogan Principal Corrigé */}
            <blockquote className="mt-5 rounded-2xl border border-[#D4A017]/40 bg-gradient-to-r from-[#0A1D37] to-[#07162B] px-5 py-3.5 shadow-lg">
              <p className="font-serif text-base italic text-[#FDE68A] sm:text-lg">
                « {SLOGAN_OFFICIEL} »
              </p>
            </blockquote>

            {/* Copywriting Humain & Mentions Clés */}
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              <strong className="text-white">
                5 Plan - 5 Opsyon : Ou ka fè tout 5 plan yo an menm tan.
              </strong>{" "}
              <span className="text-[#FDE68A]">Plan yo pa obligatwa !</span>{" "}
              Yon moun pa bezwen parene moun nan GTM. Envesti sèlman, epi
              resevwa pwofi w la. Dépôts simples en{" "}
              <strong className="text-white">NatCash</strong> et versements à
              l&apos;échéance de 30 jours via{" "}
              <strong className="text-white">MonCash ou NatCash</strong>.
            </p>

            {/* Boutons d'Action Principaux */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EAB308] via-[#D4A017] to-[#F59E0B] px-7 py-3.5 text-sm font-bold text-[#051122] shadow-lg shadow-[#D4A017]/30 transition-all hover:brightness-105 active:scale-[0.98]"
              >
                <UserPlus className="h-4 w-4" />
                <span>Inscription Client</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/[0.06] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:border-[#D4A017]/50 hover:bg-white/10"
              >
                <Lock className="h-4 w-4 text-[#FDE68A]" />
                <span>Connexion</span>
              </Link>

              <a
                href="#plans"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D4A017]/40 px-6 py-3.5 text-sm font-semibold text-[#FDE68A] transition-all hover:bg-[#D4A017]/10"
              >
                <Layers className="h-4 w-4" />
                <span>Découvrir les plans</span>
              </a>
            </div>

            {/* 3 Piliers de Confiance Officiels */}
            <div className="mt-9 grid grid-cols-1 gap-3 border-t border-white/10 pt-7 sm:grid-cols-3">
              <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-3.5 py-3 ring-1 ring-white/10">
                <ShieldCheck className="h-5 w-5 shrink-0 text-[#0F8A63]" />
                <span className="text-xs font-bold uppercase tracking-wider text-white">
                  Sekirite 100%
                </span>
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-3.5 py-3 ring-1 ring-white/10">
                <Zap className="h-5 w-5 shrink-0 text-[#EAB308]" />
                <span className="text-xs font-bold uppercase tracking-wider text-white">
                  Peman rapid ak fyab
                </span>
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-3.5 py-3 ring-1 ring-white/10">
                <InfinityIcon className="h-5 w-5 shrink-0 text-[#FDE68A]" />
                <span className="text-xs font-bold uppercase tracking-wider text-white">
                  Opòtinite san limit
                </span>
              </div>
            </div>
          </motion.div>

          {/* COLONNE DROITE : Emblème Officiel gtm-logo.png & Carte Récapitulative Animée */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md">
              {/* Halo doré derrière la carte */}
              <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[#D4A017]/25 via-transparent to-[#0B6E4F]/20 blur-2xl" />

              <div className="relative overflow-hidden rounded-3xl border border-[#D4A017]/35 bg-gradient-to-b from-[#0A1D37] to-[#051122] p-6 shadow-2xl sm:p-7">
                {/* Emblème officiel GTM mis en valeur */}
                <div className="flex flex-col items-center rounded-2xl bg-white p-5 shadow-inner ring-1 ring-slate-200">
                  <div className="relative h-28 w-44">
                    <Image
                      src="/images/gtm-logo.png"
                      alt="Logo officiel GTM — Étoile de réussite et ascension financière"
                      fill
                      sizes="176px"
                      className="object-contain"
                      priority
                    />
                  </div>
                  <span className="mt-2 rounded-full bg-[#051122] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#FDE68A]">
                    Ascension Financière • 30 Jours
                  </span>
                </div>

                {/* Aperçu Rapide du Fonctionnement */}
                <div className="mt-5 space-y-3 text-xs">
                  <div className="flex items-center justify-between rounded-xl bg-white/[0.05] px-4 py-3 ring-1 ring-white/10">
                    <span className="flex items-center gap-2 text-slate-200">
                      <Layers className="h-4 w-4 text-[#EAB308]" />
                      Plans d&apos;épargne cumulables
                    </span>
                    <span className="font-bold text-[#FDE68A]">
                      50 à 250 goud / j
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-white/[0.05] px-4 py-3 ring-1 ring-white/10">
                    <span className="flex items-center gap-2 text-slate-200">
                      <Award className="h-4 w-4 text-emerald-400" />
                      Bonus annuel inclus
                    </span>
                    <span className="font-bold text-emerald-300">
                      3 000 à 9 000 goud
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-white/[0.05] px-4 py-3 ring-1 ring-white/10">
                    <span className="flex items-center gap-2 text-slate-200">
                      <Smartphone className="h-4 w-4 text-[#EAB308]" />
                      Dépôts / Retraits
                    </span>
                    <span className="font-bold text-white">
                      NatCash / MonCash
                    </span>
                  </div>
                </div>

                {/* Mention accès crédit */}
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#D4A017]/25 bg-[#D4A017]/10 px-3.5 py-2.5 text-[11px] leading-relaxed text-[#FDE68A]">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EAB308]" />
                  <span>
                    Pou gen aksè avèk kredi a fòk ou gen youn nan plan sa yo.
                    Numéro de compte unique généré automatiquement à
                    l&apos;inscription.
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
