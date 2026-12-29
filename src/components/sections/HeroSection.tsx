"use client";

import React, { useRef } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import ButtonWithIcon from "@/components/ui/button-with-icon";
import { IDCardLanyard } from "@/components/ui/id-card-lanyard";
import type { HeroTextMask, LiquidImpulse } from "@/components/ui/LiquidParticleName";
import { HeroWeatherCollision } from "@/components/ui/HeroWeatherCollision";
import { SITE_CONFIG } from "@/config/site";
import { scrollToSection } from "@/lib/scroll";

const LiquidParticleName = dynamic(
  () => import("@/components/ui/LiquidParticleName").then((m) => m.LiquidParticleName),
  { ssr: false }
);

const EASE = [0.22, 1, 0.36, 1] as const;
const HERO_LINES = ["VISHVJEET", "TANWAR"];

export function HeroSection() {
  const maskRef = useRef<HeroTextMask | null>(null);
  const impulseQueueRef = useRef<LiquidImpulse[]>([]);

  return (
    <section
      id="home"
      className="relative min-h-screen w-full overflow-hidden bg-background select-none"
    >
      {/* Semantic Heading for SEO & Screen Readers */}
      <h1 className="sr-only">
        {SITE_CONFIG.name} — Full-Stack, Web3 & 3D Developer
      </h1>

      {/* Client-Only Transparent Liquid Ink Wordmark ("VISHVJEET / TANWAR") */}
      <div className="absolute inset-0 z-[5]">
        <LiquidParticleName
          lines={HERO_LINES}
          mode="drain"
          align="left"
          maxWidthFrac={0.62}
          yCenterFrac={0.44}
          count={2600}
          brushRadius={44}
          impulseQueueRef={impulseQueueRef}
          onMaskReady={(mask) => {
            maskRef.current = mask;
          }}
        />
      </div>

      {/* Hero Physics Layer: Winter Splash Ripples & Floating Autumn Leaves on Liquid Ink */}
      <HeroWeatherCollision
        maskRef={maskRef}
        impulseQueueRef={impulseQueueRef}
      />
