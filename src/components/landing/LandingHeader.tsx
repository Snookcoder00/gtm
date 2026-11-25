"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowRight, Lock, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "#accueil", label: "Accueil" },
  { href: "#plans", label: "Plans d'Épargne" },
  { href: "#credit", label: "Crédit GTM" },
  { href: "#securite", label: "Sécurité" },
];

export function LandingHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled
          ? "border-b border-slate-200/80 bg-[#FBF9F5]/95 shadow-sm backdrop-blur-md"
          : "border-b border-white/10 bg-[#051122]/95 text-white backdrop-blur-md"
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Logo officiel GTM (Image uniquement) */}
        <Link
          href="/"
          className="relative flex items-center focus:outline-none"
          aria-label="GTM — Plateforme d'Investissement"
        >
          <div
            className={cn(
              "relative h-12 w-20 overflow-hidden rounded-xl px-1.5 py-1 transition-all",
              scrolled
                ? "bg-white ring-1 ring-slate-200"
                : "bg-white/95 ring-1 ring-[#D4A017]/40 shadow-sm"
            )}
          >
            <Image
              src="/images/gtm-logo.png"
              alt="Logo officiel GTM"
              fill
              sizes="80px"
              className="object-contain p-0.5"
              priority
            />
          </div>
        </Link>

        {/* Navigation centrée */}
        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label="Navigation principale"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                scrolled
                  ? "text-slate-800 hover:bg-slate-200/60 hover:text-[#051122]"
                  : "text-slate-200 hover:bg-white/10 hover:text-white"
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions Connexion & Inscription */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-all",
              scrolled
                ? "text-[#0A1D37] hover:bg-slate-200/70"
                : "text-slate-100 hover:bg-white/10"
            )}
          >
            <Lock className="h-3.5 w-3.5 opacity-80" />
            <span>Connexion</span>
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EAB308] via-[#D4A017] to-[#F59E0B] px-5 py-2.5 text-sm font-bold text-[#051122] shadow-lg shadow-[#D4A017]/25 transition-all hover:brightness-105 active:scale-[0.98]"
          >
            <UserPlus className="h-4 w-4" />
            <span>Inscription</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Bouton menu mobile */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className={cn(
            "inline-flex items-center justify-center rounded-xl p-2.5 lg:hidden",
            scrolled
              ? "text-[#051122] hover:bg-slate-200/60"
              : "text-white hover:bg-white/10"
          )}
          aria-expanded={mobileMenuOpen}
          aria-label="Ouvrir le menu"
        >
          {mobileMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Menu Mobile */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-slate-200 bg-[#FBF9F5] text-slate-900 lg:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-xl px-4 py-3 text-base font-semibold text-slate-800 hover:bg-slate-200/60"
                >
                  {link.label}
                </a>
              ))}
              <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-slate-200 pt-4 sm:grid-cols-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-[#0A1D37]"
                >
                  <Lock className="h-4 w-4" />
                  Connexion
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-full bg-[#D4A017] px-4 py-3 text-sm font-bold text-[#051122] shadow-sm"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Inscription</span>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
