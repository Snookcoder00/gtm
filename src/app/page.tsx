"use client";

import React from "react";
import { MotionConfig } from "framer-motion";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { HeroSection } from "@/components/landing/HeroSection";
import { SavingsPlansSection } from "@/components/landing/SavingsPlansSection";
import { GrowthAndCreditSection } from "@/components/landing/GrowthAndCreditSection";
import { MobileAndCumulativeSection } from "@/components/landing/MobileAndCumulativeSection";
import { AccountAndVaultSection } from "@/components/landing/AccountAndVaultSection";

export default function GtmLandingPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#051122] text-white">
        {/* Section 1 : Header & Hero Section (gtm-logo.png) */}
        <LandingHeader />

        <main className="flex-1">
          <HeroSection />

          {/* Section 2 : Le Sol & Épargne Quotidienne (epargne.png + 5 plans d'épargne exacts) */}
          <SavingsPlansSection />

          {/* Section 3 (croissance.png) & Section 4 (credit.png + 5 plans de crédit exacts) */}
          <GrowthAndCreditSection />

          {/* Section 5 (my-phone.png) & Section 6 (transact.png) */}
          <MobileAndCumulativeSection />

          {/* Section 7 (user-profile.png) & Section 8 (gtm-vault.jpg) + Footer */}
          <AccountAndVaultSection />
        </main>
      </div>
    </MotionConfig>
  );
}
