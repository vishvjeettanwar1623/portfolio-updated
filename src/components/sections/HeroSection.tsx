"use client";

import React, { useRef } from "react";
import { motion } from "framer-motion";
import ButtonWithIcon from "@/components/ui/button-with-icon";
import { IDCardLanyard } from "@/components/ui/id-card-lanyard";
import {
  HeroParticleField,
  type HeroTextMask,
} from "@/components/ui/HeroParticleField";
import { HeroWeatherCollision } from "@/components/ui/HeroWeatherCollision";
import { SITE_CONFIG } from "@/config/site";
import { scrollToSection } from "@/lib/scroll";

const EASE = [0.22, 1, 0.36, 1] as const;
const HERO_LINES = ["VISHVJEET", "TANWAR"];

export function HeroSection() {
  const maskRef = useRef<HeroTextMask | null>(null);

  return (
    <section
      id="home"
      className="relative min-h-screen w-full overflow-hidden bg-background select-none"
    >
      {/* Semantic Heading for SEO & Screen Readers */}
      <h1 className="sr-only">
        {SITE_CONFIG.name} — Full-Stack, Web3 & 3D Developer
      </h1>

      {/* Full-Viewport Interactive WebGL Particle Typography Field */}
      <div className="absolute inset-0 z-[5]">
        <HeroParticleField
          lines={HERO_LINES}
          onMaskReady={(mask) => {
            maskRef.current = mask;
          }}
        />
      </div>

      {/* Hero Physics Layer: Autumn Leaves & Winter Snow Settle & Slide on VISHVJEET TANWAR */}
      <HeroWeatherCollision maskRef={maskRef} />

      {/* Original Explore Works Button Anchored Cleanly Below Name */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 md:px-14 min-h-screen flex flex-col justify-end pb-14 sm:pb-20 md:pb-[20%] pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.3, ease: EASE }}
          className="flex flex-col items-start pointer-events-auto"
        >
          <ButtonWithIcon
            label="EXPLORE WORKS"
            onClick={() => scrollToSection("projects")}
          />
        </motion.div>
      </div>

      {/* Signature Draggable ID Card Lanyard (Right Rail) */}
      <IDCardLanyard
        name={SITE_CONFIG.name}
        role={SITE_CONFIG.badge}
        brand="VISHVJEET"
        brandTagline="Designer & Developer"
        pillars={["Design", "Code", "Ship"]}
        location={SITE_CONFIG.location}
        idNumber="VT-2026"
        validThru="03/2005"
        avatarUrl="/assets/img.png"
        site={SITE_CONFIG.domain}
        githubUrl={SITE_CONFIG.socials.github.href}
        linkedinUrl={SITE_CONFIG.socials.linkedin.href}
        twitterUrl={SITE_CONFIG.socials.twitter.href}
        anchorX="82%"
        anchorY={0}
        ropeLength={263}
        zIndex={25}
        position="absolute"
        showHint={false}
      />

      {/* Seamless Bottom Fade into the Diagonal Marquee Ribbon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-background to-transparent z-[6]"
      />
    </section>
  );
}

export default HeroSection;
