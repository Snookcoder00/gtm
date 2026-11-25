"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  User,
  Phone,
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefilledEmail = searchParams.get("email") ?? "";

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(prefilledEmail);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    if (password.length < 6) {
      setErrorMsg("Le mot de passe doit contenir au moins 6 caractères.");
      setLoading(false);
      return;
    }

    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: phone.trim(),
          },
        },
      });

      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
        return;
      }

      if (data.session) {
        router.push("/dashboard");
        router.refresh();
        return;
      }

      setSuccessMsg(
        "Votre compte client GTM et votre numéro de compte unique ont été créés ! Veuillez confirmer votre adresse e-mail puis vous connecter."
      );
      setLoading(false);
    } catch {
      setErrorMsg("Impossible de créer le compte pour le moment. Veuillez réessayer.");
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-[#D4A017]/30 bg-[#0A1D37] p-8 shadow-2xl">
      <div className="flex justify-center">
        <div className="relative h-14 w-24 overflow-hidden rounded-xl bg-white p-1 shadow-sm">
          <Image
            src="/images/gtm-logo.png"
            alt="Logo officiel GTM"
            fill
            sizes="96px"
            className="object-contain p-0.5"
            priority
          />
        </div>
      </div>

      <h1 className="mt-5 text-center font-display text-2xl font-extrabold text-white">
        Inscription Client GTM
      </h1>
      <p className="mt-1.5 text-center text-xs text-slate-300">
        Un numéro de compte personnel unique vous sera attribué automatiquement.
      </p>

      {errorMsg && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-xs text-rose-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="mt-5 flex flex-col gap-3 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-4 text-xs text-emerald-200">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-[#051122]"
          >
            Aller à la page de connexion
          </Link>
        </div>
      )}

      {!successMsg && (
        <form onSubmit={handleRegister} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
              Nom complet
            </label>
            <div className="relative mt-1.5">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ex : Jean Baptiste"
                className="w-full rounded-xl border border-white/15 bg-[#051122] py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#EAB308] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
              Téléphone (NatCash / MonCash)
            </label>
            <div className="relative mt-1.5">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="509-XXXX-XXXX"
                className="w-full rounded-xl border border-white/15 bg-[#051122] py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#EAB308] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
              Adresse e-mail
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nom@exemple.com"
                className="w-full rounded-xl border border-white/15 bg-[#051122] py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#EAB308] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
              Mot de passe (min. 6 caractères)
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/15 bg-[#051122] py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#EAB308] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EAB308] via-[#D4A017] to-[#F59E0B] py-3.5 text-sm font-bold text-[#051122] shadow-lg shadow-[#D4A017]/25 transition-all hover:brightness-105 disabled:opacity-60"
          >
            <span>
              {loading ? "Création en cours..." : "Créer mon compte client"}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-xs text-slate-300">
        Déjà inscrit ?{" "}
        <Link
          href="/login"
          className="font-bold text-[#FDE68A] hover:underline"
        >
          Se connecter
        </Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#051122] px-4 py-12 text-white">
      <div className="mx-auto w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-[#FDE68A]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Retour à l&apos;accueil</span>
        </Link>

        <Suspense
          fallback={
            <div className="rounded-3xl border border-white/10 bg-[#0A1D37] p-8 text-center text-sm text-slate-300">
              Chargement...
            </div>
          }
        >
          <RegisterFormContent />
        </Suspense>
      </div>
    </div>
  );
}
