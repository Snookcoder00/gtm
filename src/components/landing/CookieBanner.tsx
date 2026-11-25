"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Cookie, X } from "lucide-react";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("gtm_cookie_consent");
    if (!consent) {
      setVisible(true);
    }
  }, []);

  const handleChoice = (choice: "accepted" | "essential") => {
    localStorage.setItem("gtm_cookie_consent", choice);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-4xl rounded-2xl border border-[#D4A017]/40 bg-[#051122]/95 p-4 text-white shadow-2xl backdrop-blur-md sm:p-5">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <Cookie className="mt-0.5 h-5 w-5 shrink-0 text-[#EAB308]" />
          <p className="text-xs leading-relaxed text-slate-200">
            GTM utilise des cookies essentiels pour sécuriser votre connexion et
            mémoriser vos préférences de rappel quotidien. Consultez notre{" "}
            <Link
              href="/confidentialite"
              className="font-semibold text-[#FDE68A] underline"
            >
              Politique de Confidentialité
            </Link>{" "}
            et notre{" "}
            <Link
              href="/cookies"
              className="font-semibold text-[#FDE68A] underline"
            >
              Politique de Cookies
            </Link>
            .
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => handleChoice("essential")}
            className="rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
          >
            Essentiels uniquement
          </button>
          <button
            type="button"
            onClick={() => handleChoice("accepted")}
            className="rounded-full bg-[#EAB308] px-4 py-2 text-xs font-bold text-[#051122] hover:brightness-105"
          >
            Accepter
          </button>
          <button
            type="button"
            onClick={() => setVisible(false)}
            className="rounded-full p-1 text-slate-400 hover:text-white"
            aria-label="Fermer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
