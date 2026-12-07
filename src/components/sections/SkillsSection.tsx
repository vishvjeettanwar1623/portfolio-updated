"use client";

import React, { useState, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Github } from "lucide-react";
import { SectionWrapper } from "@/components/sections/SectionWrapper";
import {
  TextStaggerHover,
  TextStaggerHoverActive,
  TextStaggerHoverHidden,
} from "@/components/ui/text-stagger-hover";
import { useSound } from "@/context/SoundContext";
import { TECHNOLOGIES } from "@/config/technologies";

interface StackItem {
  title: string;
  src?: string;
  invert?: boolean;
  isGithubIcon?: boolean;
}

interface StackLayer {
  code: string;
  category: string;
  items: StackItem[];
}

const STACK_LAYERS: StackLayer[] = [
  {
    code: "L06",
    category: "AI & IDES",
    items: [
      { title: TECHNOLOGIES.ChatGPT.name, src: TECHNOLOGIES.ChatGPT.icon, invert: true },
      { title: TECHNOLOGIES.Claude.name, src: TECHNOLOGIES.Claude.icon },
      { title: TECHNOLOGIES.Gemini.name, src: TECHNOLOGIES.Gemini.icon },
      { title: TECHNOLOGIES.Cursor.name, src: TECHNOLOGIES.Cursor.icon },
      { title: "GitHub Copilot", isGithubIcon: true },
      { title: "Figma Make", src: TECHNOLOGIES.Figma.icon },
      { title: TECHNOLOGIES.Antigravity.name, src: TECHNOLOGIES.Antigravity.icon },
      { title: TECHNOLOGIES.Trae.name, src: TECHNOLOGIES.Trae.icon },
      { title: TECHNOLOGIES.WebStorm.name, src: TECHNOLOGIES.WebStorm.icon },
    ],
  },
  {
    code: "L05",
    category: "FRONTEND",
    items: [
      { title: TECHNOLOGIES.HTML.name, src: TECHNOLOGIES.HTML.icon },
      { title: TECHNOLOGIES.CSS.name, src: TECHNOLOGIES.CSS.icon },
      { title: TECHNOLOGIES.Tailwind.name, src: TECHNOLOGIES.Tailwind.icon },
      { title: TECHNOLOGIES.React.name, src: TECHNOLOGIES.React.icon },
      { title: TECHNOLOGIES.NextJS.name, src: TECHNOLOGIES.NextJS.icon, invert: TECHNOLOGIES.NextJS.invert },
    ],
  },
  {
    code: "L04",
    category: "BACKEND",
    items: [
      { title: TECHNOLOGIES.NodeJS.name, src: TECHNOLOGIES.NodeJS.icon },
      { title: TECHNOLOGIES.Express.name, src: TECHNOLOGIES.Express.icon, invert: TECHNOLOGIES.Express.invert },
      { title: TECHNOLOGIES.MongoDB.name, src: TECHNOLOGIES.MongoDB.icon },
    ],
  },
  {
    code: "L03",
    category: "BLOCKCHAIN",
    items: [
      { title: TECHNOLOGIES.SmartContracts.name, src: TECHNOLOGIES.SmartContracts.icon },
      { title: TECHNOLOGIES.IPFS.name, src: TECHNOLOGIES.IPFS.icon },
      { title: TECHNOLOGIES.Gaia.name, src: TECHNOLOGIES.Gaia.icon },
    ],
  },
  {
    code: "L02",
    category: "LANGUAGES",
    items: [
      { title: TECHNOLOGIES.JavaScript.name, src: TECHNOLOGIES.JavaScript.icon },
      { title: TECHNOLOGIES.TypeScript.name, src: TECHNOLOGIES.TypeScript.icon },
      { title: TECHNOLOGIES.Python.name, src: TECHNOLOGIES.Python.icon },
      { title: TECHNOLOGIES.C.name, src: TECHNOLOGIES.C.icon },
      { title: TECHNOLOGIES.CPP.name, src: TECHNOLOGIES.CPP.icon },
      { title: TECHNOLOGIES.Solidity.name, src: TECHNOLOGIES.Solidity.icon, invert: TECHNOLOGIES.Solidity.invert },
    ],
  },
  {
    code: "L01",
    category: "TOOLS",
    items: [
      { title: TECHNOLOGIES.Git.name, src: TECHNOLOGIES.Git.icon },
      { title: TECHNOLOGIES.GitHub.name, src: TECHNOLOGIES.GitHub.icon, invert: TECHNOLOGIES.GitHub.invert },
      { title: TECHNOLOGIES.Linux.name, src: TECHNOLOGIES.Linux.icon },
      { title: TECHNOLOGIES.Windows.name, src: TECHNOLOGIES.Windows.icon },
      { title: TECHNOLOGIES.Figma.name, src: TECHNOLOGIES.Figma.icon },
      { title: TECHNOLOGIES.Canva.name, src: TECHNOLOGIES.Canva.icon },
    ],
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

/** Always displays logos in their proper authentic colors (invert only black-ink marks). */
function ModuleIcon({
  item,
  active = false,
}: {
  item: StackItem;
  active?: boolean;
}) {
  if (item.isGithubIcon) {
    return (
      <Github
        className={`w-8 h-8 sm:w-9 sm:h-9 text-fog transition-transform duration-200 ${
          active ? "scale-110" : ""
        }`}
      />
    );
  }
  return (
    <div className="relative w-8 h-8 sm:w-9 sm:h-9 flex-shrink-0">
      <Image
        src={item.src!}
        alt={item.title}
        fill
        draggable={false}
        sizes="48px"
        loading="lazy"
        className={`object-contain transition-transform duration-200 ${
          item.invert ? "invert" : ""
        } ${active ? "scale-110" : ""}`}
      />
    </div>
  );
}

/** Deterministic evenly spaced solder-pad coordinates inside a square wafer plate */
function getPadPositions(count: number): Array<{ x: number; y: number }> {
  const cols = count <= 3 ? count : 3;
  const rows = Math.ceil(count / cols);
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < count; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const colsInRow = row === rows - 1 ? count - row * cols : cols;
    const x = colsInRow === 1 ? 50 : 22 + (col / (colsInRow - 1)) * 56;
    const y = rows === 1 ? 50 : 24 + (row / (rows - 1)) * 52;
    pts.push({ x, y });
  }
  return pts;
}

export function SkillsSection() {
  const { playSound } = useSound();
  const [activeLayerIdx, setActiveLayerIdx] = useState(4); // Default L02 LANGUAGES
  const [hoveredModuleIdx, setHoveredModuleIdx] = useState<number | null>(null);

  const activeLayer = STACK_LAYERS[activeLayerIdx];

  const selectLayer = useCallback(
    (idx: number) => {
      if (idx === activeLayerIdx) return;
      playSound("click");
      setActiveLayerIdx(idx);
      setHoveredModuleIdx(null);
    },
    [activeLayerIdx, playSound]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      selectLayer((activeLayerIdx + 1) % STACK_LAYERS.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      selectLayer((activeLayerIdx - 1 + STACK_LAYERS.length) % STACK_LAYERS.length);
    }
  };

  return (
    <SectionWrapper
      id="skills"
      className="bg-transparent py-20 md:py-28 relative overflow-hidden"
    >
      <div className="relative z-10 w-full max-w-[1380px] mx-auto px-4 sm:px-6 md:px-8">
        <div className="flex flex-col items-center text-center mb-12 md:mb-16">
          <TextStaggerHover
            as="h2"
            className="text-3xl sm:text-5xl md:text-6xl font-bold uppercase tracking-[3px] sm:tracking-[5px] text-fog font-[family-name:var(--font-audiowide)] drop-shadow-sm"
          >
            <TextStaggerHoverActive animation="top">
              My Stack
            </TextStaggerHoverActive>
            <TextStaggerHoverHidden animation="bottom">
              My Stack
            </TextStaggerHoverHidden>
          </TextStaggerHover>
        </div>

        <div onKeyDown={handleKeyDown} className="w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* LEFT: Machined 3D Extruded Silicon Wafer Stack */}
            <div className="lg:col-span-6 relative flex flex-col items-center justify-center min-h-[500px] sm:min-h-[560px] select-none">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_42%_50%,rgba(255,106,26,0.11),transparent_60%)]"
              />

              <div className="relative w-full max-w-[540px] h-[480px] sm:h-[530px]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[105px] sm:left-[125px] top-12 bottom-10 w-px bg-gradient-to-b from-transparent via-molten/45 to-transparent z-0"
                />

                {STACK_LAYERS.map((layer, idx) => {
                  const isActive = idx === activeLayerIdx;
                  const distFromActive = idx - activeLayerIdx;
                  const pads = getPadPositions(layer.items.length);

                  const baseGap = 76;
                  const spreadOffset = isActive ? 0 : distFromActive < 0 ? -18 : 18;
                  const targetY = 26 + idx * baseGap + spreadOffset;

                  return (
                    <motion.button
                      key={layer.code}
                      type="button"
                      aria-label={layer.category}
                      aria-pressed={isActive}
                      onClick={() => selectLayer(idx)}
                      onMouseEnter={() => {
                        if (idx !== activeLayerIdx) {
                          setActiveLayerIdx(idx);
                          setHoveredModuleIdx(null);
                        }
                      }}
                      initial={false}
                      animate={{
                        y: targetY,
                        x: isActive ? 24 : 0,
                        opacity: isActive ? 1 : 0.9,
                      }}
                      transition={{ type: "spring", stiffness: 250, damping: 27 }}
                      style={{ zIndex: isActive ? 40 : STACK_LAYERS.length - idx }}
                      className="group absolute left-0 sm:left-4 right-0 h-[124px] flex items-center cursor-pointer focus-visible:outline-none"
                    >
                      <div
                        className="relative w-[196px] h-[196px] sm:w-[224px] sm:h-[224px] flex-shrink-0"
                        style={{ transform: "rotateX(62deg) rotateZ(-36deg)" }}
                      >
                        <div
                          aria-hidden="true"
                          className={`absolute inset-0 translate-x-[10px] translate-y-[12px] border transition-colors duration-300 ${
                            isActive
                              ? "bg-[#0c0f13] border-molten/35"
                              : "bg-[#0a0d11] border-fog/15"
                          }`}
                        />
                        <div
                          className={`relative w-full h-full border-[1.5px] transition-all duration-300 ${
                            isActive
                              ? "border-molten bg-[#181f26] shadow-[0_24px_55px_rgba(0,0,0,0.9),inset_0_0_24px_rgba(255,106,26,0.08)]"
                              : "border-fog/38 bg-[#151b21] group-hover:border-fog/70"
                          }`}
                          style={{
                            backgroundImage: isActive
                              ? "radial-gradient(rgba(255,106,26,0.42) 1.2px, transparent 1.2px)"
                              : "radial-gradient(rgba(207,212,217,0.24) 1px, transparent 1px)",
                            backgroundSize: "18px 18px",
                          }}
                        >
                          <span
                            className={`absolute -top-px -left-px w-4 h-4 border-t-2 border-l-2 ${
                              isActive ? "border-molten" : "border-fog/55"
                            }`}
                          />
                          <span
                            className={`absolute -top-px -right-px w-4 h-4 border-t-2 border-r-2 ${
                              isActive ? "border-molten" : "border-fog/55"
                            }`}
                          />
                          <span
                            className={`absolute -bottom-px -left-px w-4 h-4 border-b-2 border-l-2 ${
                              isActive ? "border-molten" : "border-fog/55"
                            }`}
                          />
                          <span
                            className={`absolute -bottom-px -right-px w-4 h-4 border-b-2 border-r-2 ${
                              isActive ? "border-molten" : "border-fog/55"
                            }`}
                          />

                          <svg
                            viewBox="0 0 100 100"
                            className="absolute inset-0 w-full h-full pointer-events-none"
                            aria-hidden="true"
                          >
                            {pads.map((pt, pIdx) => {
                              if (pIdx === 0) return null;
                              const prev = pads[pIdx - 1];
                              return (
                                <line
                                  key={pIdx}
                                  x1={prev.x}
                                  y1={prev.y}
                                  x2={pt.x}
                                  y2={pt.y}
                                  stroke={
                                    isActive
                                      ? "rgba(255,106,26,0.45)"
                                      : "rgba(207,212,217,0.14)"
                                  }
                                  strokeWidth={isActive ? 1.1 : 0.7}
                                />
                              );
                            })}
                          </svg>

                          {pads.map((pt, padIdx) => {
                            const isHoveredPad = isActive && hoveredModuleIdx === padIdx;
                            return (
                              <span
                                key={padIdx}
                                style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-200 ${
                                  isHoveredPad
                                    ? "w-4.5 h-4.5 bg-molten ring-[6px] ring-molten/30"
                                    : isActive
                                    ? "w-2.5 h-2.5 bg-fog shadow-[0_0_8px_rgba(255,255,255,0.45)]"
                                    : "w-2 h-2 bg-fog/65"
                                }`}
                              />
                            );
                          })}
                        </div>
                      </div>

                      {/* Clean Leader Line Only (No Dot) */}
                      <div className="flex-1 flex items-center gap-3 pl-1 sm:pl-2 min-w-0">
                        <span
                          className={`h-[1.5px] transition-all duration-300 ${
                            isActive
                              ? "w-11 sm:w-16 bg-molten"
                              : "w-6 sm:w-9 bg-fog/35 group-hover:bg-fog/65"
                          }`}
                        />
                        <span
                          className={`font-mono text-xs sm:text-[13px] uppercase tracking-[0.18em] truncate transition-colors ${
                            isActive
                              ? "text-molten font-bold"
                              : "text-fog/80 group-hover:text-fog"
                          }`}
                        >
                          {layer.category}
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: Full-Color Module Matrix */}
            <div className="lg:col-span-6 w-full">
              <div className="relative pb-4 border-b border-fog/20">
                <AnimatePresence mode="wait">
                  <motion.h3
                    key={activeLayer.code}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: EASE }}
                    className="text-2xl sm:text-3xl md:text-4xl font-bold text-fog font-[family-name:var(--font-audiowide)] tracking-wide"
                  >
                    {activeLayer.category}
                  </motion.h3>
                </AnimatePresence>
                <motion.span
                  key={`accent-${activeLayer.code}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="absolute -bottom-px left-0 w-24 h-[2px] bg-molten origin-left"
                />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeLayer.code}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: EASE }}
                  className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4 py-6 min-h-[296px] content-start"
                >
                  {activeLayer.items.map((item, modIdx) => {
                    const isModActive = hoveredModuleIdx === modIdx;
                    return (
                      <motion.div
                        key={item.title}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22, delay: modIdx * 0.03, ease: EASE }}
                        onMouseEnter={() => {
                          setHoveredModuleIdx(modIdx);
                          playSound("hover");
                        }}
                        onMouseLeave={() => setHoveredModuleIdx(null)}
                        className={`group relative flex flex-col items-center justify-center gap-3 p-5 border transition-all duration-200 cursor-default overflow-hidden ${
                          isModActive
                            ? "border-molten bg-night-2 -translate-y-1 shadow-[0_14px_34px_rgba(0,0,0,0.55)]"
                            : "border-fog/20 bg-night-2/60 hover:border-fog/45"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute top-0 inset-x-0 h-[2px] transition-colors ${
                            isModActive ? "bg-molten" : "bg-transparent"
                          }`}
                        />
                        <ModuleIcon item={item} active={isModActive} />
                        <span
                          className={`font-mono text-xs tracking-[0.04em] text-center leading-tight transition-colors ${
                            isModActive ? "text-fog font-semibold" : "text-fog/90"
                          }`}
                        >
                          {item.title}
                        </span>
                      </motion.div>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
