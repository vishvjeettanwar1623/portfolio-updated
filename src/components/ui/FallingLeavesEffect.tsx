"use client";

import React, { useEffect, useState } from "react";
import { FallingLeaves } from "falling-leaves/react";
import { Snowfall } from "falling-snow/react";
import { useSeason } from "@/context/SeasonContext";

export interface FallingLeavesEffectProps {
  className?: string;
  count?: number;
  fullScreen?: boolean;
}

export function FallingLeavesEffect({
  className = "",
  count = 22,
  fullScreen = true,
}: FallingLeavesEffectProps) {
  const [mounted, setMounted] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const { season } = useSeason();

  useEffect(() => {
    setMounted(true);
    const update = () => {
      setPastHero(window.scrollY > window.innerHeight * 0.55);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  if (!mounted || season === "off") return null;

  // Rich, visible autumn and molten leaf colors (warm maple red, molten orange, golden amber, russet)
  const leafColors = [
    "#ff6a1a", // Molten orange
    "#e8590c", // Burnt orange
    "#f76707", // Vivid flame
    "#d9480f", // Deep molten
    "#c92a2a", // Autumn crimson
    "#f08c00", // Warm amber
    "#d48806", // Golden oak
    "#b5651d", // Russet copper
  ];

  // Winter snowflakes palette (crisp fog silver and pure white)
  const snowColors = ["#ffffff", "#eceff1", "#cfd4d9", "#e2e8f0"];

  // Hidden on the hero so 100% of hero leaves/snow obey HeroWeatherCollision physics
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none transition-opacity duration-500 ${
        pastHero ? "opacity-100" : "opacity-0"
      } ${className}`}
    >
      {season === "winter" ? (
        <Snowfall
          fullScreen={fullScreen}
          zIndex={2}
          count={85}
          colors={snowColors}
          size={[3, 14]}
          speed={0.85}
          wind={0.15}
          opacity={[0.45, 0.95]}
          depth={0.8}
          respectReducedMotion={true}
        />
      ) : season === "autumn" ? (
        <FallingLeaves
          fullScreen={fullScreen}
          zIndex={2}
          count={count}
          colors={leafColors}
          shapes={["maple", "oak", "ginkgo", "birch"]}
          opacity={0.9}
          size={[18, 32]}
          speed={[0.7, 1.5]}
          wind={[-0.3, 0.4]}
          sway={[0.5, 1.2]}
          respectReducedMotion={true}
        />
      ) : null}
    </div>
  );
}

export default FallingLeavesEffect;
