"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Lock, Mail, ArrowRight, AlertCircle, ArrowLeft } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user) {
        const msg = error?.message?.toLowerCase() ?? "";
        if (msg.includes("email not confirmed")) {
          setErrorMsg(
            "Votre adresse e-mail n'est pas encore confirmée. Veuillez cliquer sur le lien reçu par e-mail."
          );
        } else {
          setErrorMsg(
            "Identifiants incorrects. Veuillez vérifier votre e-mail et votre mot de passe."
          );
        }
        setLoading(false);
        return;
      }

      // Vérifier le rôle et le statut de blocage du compte connecté
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, is_blocked, blocked_reason")
        .eq("id", data.user.id)
        .single();

      if (profile?.is_blocked) {
        await supabase.auth.signOut();
        setErrorMsg(
          `Votre compte est bloqué : ${
            profile.blocked_reason || "Contactez l'administration GTM."
          }`
        );
        setLoading(false);
        return;
      }

      if (profile?.role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch {
      setErrorMsg("Une erreur est survenue lors de la connexion. Veuillez réessayer.");
      setLoading(false);
    }
  };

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

        <div className="rounded-3xl border border-[#D4A017]/30 bg-[#0A1D37] p-8 shadow-2xl">
          {/* Logo GTM */}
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
            Connexion à votre espace GTM
          </h1>
          <p className="mt-1.5 text-center text-xs text-slate-300">
            Accédez à vos plans d&apos;épargne, dépôts NatCash et demandes de retrait.
          </p>

          {errorMsg && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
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
                Mot de passe
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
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
              <span>{loading ? "Connexion en cours..." : "Se connecter"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-300">
            Pas encore de compte client ?{" "}
            <Link
              href="/register"
              className="font-bold text-[#FDE68A] hover:underline"
            >
              Créer un compte
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
