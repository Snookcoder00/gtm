"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  UserCheck,
  Bell,
  MessageSquare,
  ShieldCheck,
  Lock,
  ArrowRight,
  UserPlus,
  Sparkles,
} from "lucide-react";

const SLOGAN_OFFICIEL =
  "Gagnez vos rêves — Ma première part, c'est de l'investir pour réinvestir.";

export function AccountAndVaultSection() {
  return (
    <>
      {/* SECTION 7 : COMPTE AUTOMATIQUE, NOTIFICATIONS & CHAT ADMIN (user-profile.png) */}
      <section className="border-b border-slate-200/80 bg-white py-20 text-slate-900 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Image 7 : user-profile.png */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="flex justify-center lg:col-span-5"
            >
              <div className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-slate-200 bg-[#FBF9F5] p-6 shadow-xl">
                <div className="relative aspect-square w-full">
                  <Image
                    src="/images/user-profile.png"
                    alt="Compte automatique client, notifications et messagerie Admin"
                    fill
                    sizes="(max-width: 1024px) 85vw, 360px"
                    className="object-contain"
                  />
                </div>
                <div className="mt-3 rounded-xl bg-[#051122] px-4 py-2.5 text-center text-xs font-bold tracking-wider text-[#FDE68A]">
                  Compte Auto : GTM-100001
                </div>
              </div>
            </motion.div>

            {/* Détails Compte Automatique, Notifications & Chat Admin */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7"
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-[#FEF6D8] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#B8860B] ring-1 ring-[#D4A017]/30">
                <UserCheck className="h-3.5 w-3.5" />
                Espace Client Personnel & Temps Réel
              </span>

              <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#051122] sm:text-4xl">
                Numéro de compte automatique, notifications et messagerie
                directe avec l&apos;Admin
              </h2>

              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Dès votre inscription client, GTM vous attribue un{" "}
                <strong className="text-[#051122]">
                  numéro de compte unique
                </strong>{" "}
                qui identifie chacun de vos dépôts NatCash et facilite le suivi
                de votre dossier.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-[#FBF9F5] p-4">
                  <UserCheck className="h-5 w-5 text-[#051122]" />
                  <h3 className="mt-2.5 text-sm font-bold text-[#051122]">
                    Compte Unique
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    Généré automatiquement à l&apos;inscription pour tous vos
                    plans.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-[#FBF9F5] p-4">
                  <Bell className="h-5 w-5 text-[#D4A017]" />
                  <h3 className="mt-2.5 text-sm font-bold text-[#051122]">
                    Notifications Ciblées
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    Recevez les alertes de validation et messages officiels de
                    l&apos;Admin.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-[#FBF9F5] p-4">
                  <MessageSquare className="h-5 w-5 text-[#0B6E4F]" />
                  <h3 className="mt-2.5 text-sm font-bold text-[#051122]">
                    Chat Temps Réel
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    Discutez directement avec l&apos;Admin depuis votre
                    dashboard.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 8 : COFFRE GTM & SÉCURITÉ 100% (gtm-vault.jpg) */}
      <section
        id="securite"
        className="relative overflow-hidden bg-[#051122] py-20 text-white lg:py-28"
      >
        <div className="pointer-events-none absolute left-0 top-1/2 h-[380px] w-[380px] -translate-y-1/2 rounded-full bg-[#D4A017]/10 blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Texte Sécurité & Accès */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-400/30">
                <ShieldCheck className="h-3.5 w-3.5" />
                Sekirite 100% • Discipline Financière
              </span>

              <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Coffre GTM : Protection des données, preuves chiffrées et
                accès contrôlé
              </h2>

              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                Votre compte GTM est protégé par des protocoles de chiffrement
                avancés et un contrôle d&apos;accès strict. Vos informations
                personnelles et vos transactions sont isolées et sécurisées à
                chaque étape de votre parcours d&apos;épargne.
              </p>

              <div className="mt-6 space-y-3 text-xs sm:text-sm">
                <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-4 py-3 ring-1 ring-white/10">
                  <Lock className="h-4 w-4 shrink-0 text-[#EAB308]" />
                  <span>
                    Accès personnel sécurisé avec numéro de compte unique
                  </span>
                </div>
                <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-4 py-3 ring-1 ring-white/10">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    Preuves de paiement NatCash archivées dans un coffre
                    numérique privé
                  </span>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EAB308] via-[#D4A017] to-[#F59E0B] px-7 py-3.5 text-sm font-bold text-[#051122] shadow-lg shadow-[#D4A017]/25 transition-all hover:brightness-105"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Créer mon compte client</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10"
                >
                  <Lock className="h-4 w-4 text-[#FDE68A]" />
                  <span>Connexion</span>
                </Link>
              </div>
            </motion.div>

            {/* Image 8 : gtm-vault.jpg */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <div className="relative overflow-hidden rounded-3xl border border-[#D4A017]/35 bg-[#0A1D37] shadow-2xl">
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src="/images/gtm-vault.jpg"
                    alt="Coffre GTM et Sécurité 100%"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#051122]/85 via-transparent to-transparent" />
                </div>
                <div className="flex items-center justify-between border-t border-white/10 bg-[#0A1D37]/95 px-6 py-4 text-xs">
                  <span className="font-bold uppercase tracking-wider text-[#FDE68A]">
                    Sekirite 100% • Peman rapid ak fyab
                  </span>
                  <span className="text-emerald-300 font-semibold">
                    Opòtinite san limit
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FOOTER INSTITUTIONNEL */}
      <footer className="border-t border-white/10 bg-[#040D1A] text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            {/* Logo Image Uniquement + Slogan Corrigé */}
            <div className="lg:col-span-6">
              <div className="relative h-14 w-24 overflow-hidden rounded-xl bg-white p-1 shadow-sm ring-1 ring-[#D4A017]/40">
                <Image
                  src="/images/gtm-logo.png"
                  alt="Logo officiel GTM"
                  fill
                  sizes="96px"
                  className="object-contain p-0.5"
                />
              </div>
              <blockquote className="mt-4 max-w-md rounded-xl border border-[#D4A017]/25 bg-[#0A1D37]/80 px-4 py-3 font-serif text-sm italic text-[#FDE68A]">
                <Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-[#EAB308]" />
                « {SLOGAN_OFFICIEL} »
              </blockquote>
              <p className="mt-3 max-w-md text-xs leading-relaxed text-slate-400">
                GTM — Plateforme d&apos;Investissement. 5 Plans d&apos;épargne
                cumulables sur 30 jours et 5 Plans de crédit accessibles dès
                qu&apos;un plan d&apos;épargne est actif.
              </p>
            </div>

            {/* Navigation */}
            <div className="lg:col-span-3">
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white">
                Navigation
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <a
                    href="#accueil"
                    className="text-slate-300 transition-colors hover:text-[#FDE68A]"
                  >
                    Accueil
                  </a>
                </li>
                <li>
                  <a
                    href="#plans"
                    className="text-slate-300 transition-colors hover:text-[#FDE68A]"
                  >
                    Plans d&apos;Épargne
                  </a>
                </li>
                <li>
                  <a
                    href="#credit"
                    className="text-slate-300 transition-colors hover:text-[#FDE68A]"
                  >
                    Crédit GTM
                  </a>
                </li>
                <li>
                  <a
                    href="#securite"
                    className="text-slate-300 transition-colors hover:text-[#FDE68A]"
                  >
                    Sécurité
                  </a>
                </li>
              </ul>
            </div>

            {/* Accès Rapide */}
            <div className="lg:col-span-3">
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white">
                Espace Membre
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link
                    href="/login"
                    className="text-slate-300 transition-colors hover:text-[#FDE68A]"
                  >
                    Connexion
                  </Link>
                </li>
                <li>
                  <Link
                    href="/register"
                    className="text-[#FDE68A] transition-colors hover:text-[#EAB308]"
                  >
                    Inscription
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
            <p>
              © {new Date().getFullYear()} GTM — Plateforme
              d&apos;Investissement. Tous droits réservés.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-slate-400">
              <Link href="/confidentialite" className="hover:text-[#FDE68A]">
                Confidentialité
              </Link>
              <Link href="/conditions" className="hover:text-[#FDE68A]">
                Politique d&apos;utilisation
              </Link>
              <Link href="/cookies" className="hover:text-[#FDE68A]">
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
