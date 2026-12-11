"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { useSound } from "@/context/SoundContext";

interface LeetCodeCubeStackProps {
  easy: number;
  medium: number;
  hard: number;
  total: number;
  username: string;
}

type TierKey = "easy" | "medium" | "hard";

const EASE = [0.22, 1, 0.36, 1] as const;

export function LeetCodeCubeStack({
  easy,
  medium,
  hard,
  total,
  username,
}: LeetCodeCubeStackProps) {
  const { playSound } = useSound();
  const [active, setActive] = useState<TierKey | null>(null);

  const denom = Math.max(1, total);

  const bands: {
    key: TierKey;
    code: string;
    label: string;
    count: number;
    pct: number;
    bg: string;
    fg: string;
    subFg: string;
    baseWeight: number;
  }[] = [
    {
      key: "easy",
      code: "01",
      label: "EASY",
      count: easy,
      pct: Math.round((easy / denom) * 100),
      bg: "#8f99a3",
      fg: "#11161b",
      subFg: "rgba(17, 22, 27, 0.88)",
      baseWeight: Math.max(1.2, (easy / denom) * 3.2),
    },
    {
      key: "medium",
      code: "02",
      label: "MEDIUM",
      count: medium,
      pct: Math.round((medium / denom) * 100),
      bg: "#cfd4d9",
      fg: "#11161b",
      subFg: "rgba(17, 22, 27, 0.88)",
      baseWeight: Math.max(1, (medium / denom) * 3.2),
    },
    {
      key: "hard",
      code: "03",
      label: "HARD",
      count: hard,
      pct: Math.round((hard / denom) * 100),
      bg: "#ff6a1a",
      fg: "#11161b",
      subFg: "rgba(17, 22, 27, 0.9)",
      baseWeight: Math.max(0.85, (hard / denom) * 3.2),
    },
  ];

  return (
    <div className="relative w-full py-2">
      {/* Designer Print Artboard with Corner Crop Marks */}
      <div className="relative p-3 sm:p-4">
        {/* Corner Registration Crosshairs */}
        <span aria-hidden="true" className="absolute top-0 left-0 w-3 h-3 border-t border-l border-fog/45" />
        <span aria-hidden="true" className="absolute top-0 right-0 w-3 h-3 border-t border-r border-fog/45" />
        <span aria-hidden="true" className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-fog/45" />
        <span aria-hidden="true" className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-fog/45" />

        {/* Swiss Poster Composition */}
        <div className="flex flex-col border border-fog/15 bg-night">
          {/* Poster Top Masthead */}
          <div className="flex items-start justify-between px-5 pt-5 pb-4 border-b border-fog/15">
            <div className="space-y-1.5">
              <span className="block font-mono text-xs uppercase tracking-[0.22em] text-fog/85">
                Problem Index
              </span>
              <span className="block font-[family-name:var(--font-audiowide)] text-5xl sm:text-6xl text-fog leading-none tracking-tight tabular-nums">
                {String(total).padStart(3, "0")}
              </span>
            </div>
          </div>

          {/* Interactive Proportional Color-Block Poster Bands */}
          <div
            className="flex flex-col h-[260px] sm:h-[280px] p-2 gap-1.5"
            onMouseLeave={() => setActive(null)}
          >
            {bands.map((b) => {
              const isFocused = active === b.key;
              const isOther = active !== null && !isFocused;
              const targetFlex = isFocused
                ? b.baseWeight * 2.2 + 1.2
                : isOther
                ? 0.55
                : b.baseWeight;

              return (
                <motion.button
                  key={b.key}
                  type="button"
                  layout
                  animate={{ flexGrow: targetFlex }}
                  transition={{ duration: 0.42, ease: EASE }}
                  onMouseEnter={() => {
                    setActive(b.key);
                    playSound("hover");
                  }}
                  style={{
                    backgroundColor: b.bg,
                    color: b.fg,
                  }}
                  className="group relative w-full min-h-[48px] px-5 flex items-center justify-between overflow-hidden cursor-pointer text-left"
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span
                      style={{ color: b.subFg }}
                      className="font-mono text-xs font-bold tracking-[0.14em] shrink-0"
                    >
                      {b.code}
                    </span>
                    <span className="font-[family-name:var(--font-audiowide)] text-lg sm:text-2xl tracking-[0.04em] leading-none">
                      {b.label}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-3 shrink-0 tabular-nums">
                    <span
                      style={{ color: b.subFg }}
                      className="font-mono text-xs sm:text-sm font-bold"
                    >
                      {b.pct}%
                    </span>
                    <span className="font-[family-name:var(--font-audiowide)] text-2xl sm:text-3xl leading-none">
                      {b.count}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default LeetCodeCubeStack;
