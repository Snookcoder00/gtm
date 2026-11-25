import type { Metadata, Viewport } from "next";
import { ApolloWrapper } from "@/graphql/client/ApolloWrapper";
import { CookieBanner } from "@/components/landing/CookieBanner";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "GTM — Plateforme d'Investissement",
  description:
    "Gagnez vos rêves — Ma première part, c'est de l'investir pour réinvestir. 5 plans d'épargne cumulables sur 30 jours et accès au crédit GTM.",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="min-h-screen overflow-x-hidden bg-gtm-alabaster font-sans text-gtm-ink selection:bg-gtm-gold-400/25 selection:text-gtm-navy-950">
        <ApolloWrapper>
          {children}
          <CookieBanner />
        </ApolloWrapper>
      </body>
    </html>
  );
}
