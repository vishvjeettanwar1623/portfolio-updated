"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from "framer-motion";
import {
  Github,
  ArrowUpRight,
  ExternalLink,
  X,
} from "lucide-react";
import { useSound } from "@/context/SoundContext";
import { SectionWrapper } from "@/components/sections/SectionWrapper";
import {
  TextStaggerHover,
  TextStaggerHoverActive,
  TextStaggerHoverHidden,
} from "@/components/ui/text-stagger-hover";

export interface Project {
  id: string;
  num: string;
  name: string;
  category: string;
  tagline: string;
  image: string;
  domainUrl: string;
  description: string;
  highlights: string[];
  techStack: string[];
  liveUrl?: string;
  codeUrl?: string;
}

const PROJECTS: Project[] = [
  {
    id: "eternal",
    num: "01",
    name: "Eternal",
    category: "ON-CHAIN ARENA",
    tagline: "Real-Time Auto-Battler with AI Code Grading",
    image: "/assets/Projects/eternal.png",
    domainUrl: "eternal.onchain.app",
    description:
      "A 1v1 on-chain auto-battler where players stake tokens, solve real-time algorithmic challenges, and get evaluated on-chain by AI validator nodes for automated payouts.",
    highlights: [
      "Real-time WebSocket match engine",
      "Solidity smart contract escrow & staking vaults",
      "AST-based AI code grading oracle",
      "Instant automated EVM contract settlement",
    ],
    techStack: ["TypeScript", "Solidity", "JavaScript", "AI"],
  },
  {
    id: "data-roots",
    num: "02",
    name: "Data Roots",
    category: "DECENTRALIZED P2P",
    tagline: "Sovereign Peer-to-Peer Data Monetization Protocol",
    image: "/assets/Projects/data_roots.webp",
    domainUrl: "data-roots.vercel.app",
    description:
      "A decentralized data marketplace for encrypting, controlling, and monetizing personal telemetry and structured datasets with Solidity and IPFS.",
    highlights: [
      "Client-side AES-GCM file encryption pipeline",
      "Decentralized storage via Pinata & IPFS nodes",
      "Programmable access licensing smart contracts",
      "Live production deployment with Web3 wallet auth",
    ],
    techStack: ["JavaScript", "Solidity", "IPFS", "Pinata"],
    codeUrl: "https://github.com/vishvjeettanwar1623/Data-Roots",
    liveUrl: "https://data-roots.vercel.app",
  },
  {
    id: "promp-ip",
    num: "03",
    name: "Promp-IP",
    category: "IP ASSET PROTOCOL",
    tagline: "AI Prompt Ownership & Programmable Licensing Marketplace",
    image: "/assets/Projects/promp-ip.png",
    domainUrl: "promp-ip.protocol.xyz",
    description:
      "An IP licensing marketplace on Story Protocol that turns prompt engineering pipelines into verifiable, royalty-earning programmable assets.",
    highlights: [
      "Story Protocol programmable IP asset registration",
      "Automated on-chain royalty distribution contracts",
      "Cryptographic prompt hashing & verification",
      "Interactive marketplace explorer with React & Web3",
    ],
    techStack: ["React", "TypeScript", "Solidity", "Story Protocol"],
  },
  {
    id: "questfi",
    num: "04",
    name: "Questfi",
    category: "WEB3 ESCROW",
    tagline: "Transparent Web3 Bounty & Milestone Protocol",
    image: "/assets/Projects/questfi.webp",
    domainUrl: "questfi.network",
    description:
      "A decentralized bounty and task platform connecting open-source developers with verified organizations through smart contract milestone escrows.",
    highlights: [
      "Smart contract milestone escrow vault architecture",
      "Proof-of-work submission & review dashboard",
      "Gas-efficient token transfer logic on EVM",
      "Real-time task tracking with instant notifications",
    ],
    techStack: ["JavaScript", "Solidity", "React"],
  },
  {
    id: "lagline",
    num: "05",
    name: "LagLine",
    category: "NATIVE DESKTOP",
    tagline: "Lightweight Multi-Repo Git Workspace Monitor",
    image: "/assets/Projects/lagline.jpg",
    domainUrl: "lagline.desktop.dev",
    description:
      "A native desktop application built with Rust and Tauri that continuously monitors workspace folders for uncommitted changes, unpushed branches, and sync lag in real-time.",
    highlights: [
      "Rust & Tauri native architecture with <15MB RAM footprint",
      "Kernel file-watcher for instant Git status detection",
      "Multi-repository dashboard with one-click branch sync",
      "Keyboard-centric UI built with React and Tailwind",
    ],
    techStack: ["Rust", "Tauri", "React", "Git"],
  },
  {
    id: "profile-auditor",
    num: "06",
    name: "Profile Auditor",
    category: "AI AUDIT ENGINE",
    tagline: "Autonomous Developer Activity Verification Engine",
    image: "/assets/Projects/profile-auditor.png",
    domainUrl: "auditor.dev/verify",
    description:
      "An automated verification engine that extracts resume claims and verifies them against public developer activity across GitHub, LeetCode, and open-source repos.",
    highlights: [
      "FastAPI asynchronous worker architecture",
      "Multi-platform developer data aggregation scrapers",
      "NLP resume entity extraction & claim matching",
      "Comprehensive verification report generator",
    ],
    techStack: ["Python", "JavaScript", "FastAPI"],
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

/* Shared Lightbox Dossier */
function ProjectLightbox({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={project.name}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[99999] bg-night/94 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.28, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-[95vw] max-w-[1344px] max-h-[90vh] rounded-2xl border border-fog/15 bg-night-2 overflow-y-auto lg:overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project preview"
              className="absolute top-5 right-5 z-20 w-10 h-10 rounded-full bg-night/85 border border-fog/20 flex items-center justify-center text-fog hover:border-molten hover:text-molten transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="lg:col-span-7 relative min-h-[300px] sm:min-h-[420px] lg:min-h-[580px] bg-night">
              <Image
                src={project.image}
                alt={project.name}
                fill
                sizes="(max-width: 1024px) 95vw, 820px"
                className="object-cover"
              />
            </div>

            <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <span className="font-mono text-xs uppercase tracking-[0.22em] text-molten">
                  {project.num} · {project.category}
                </span>
                <h4 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-fog font-[family-name:var(--font-audiowide)] tracking-tight leading-tight">
                  {project.name}
                </h4>
                <p className="text-sm sm:text-base text-fog/85 leading-relaxed">
                  {project.description}
                </p>
                <ul className="space-y-2.5 pt-3 border-t border-fog/10">
                  {project.highlights.map((h) => (
                    <li key={h} className="text-sm text-fog-dim flex items-baseline gap-2.5 leading-relaxed">
                      <span className="text-molten">—</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {project.techStack.map((t) => (
                    <span
                      key={t}
                      className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 border border-fog/15 text-fog/85"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                {(project.liveUrl || project.codeUrl) && (
                  <div className="flex items-center gap-3">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-fog text-night font-mono text-xs font-semibold uppercase tracking-wider hover:bg-molten transition-colors cursor-pointer"
                      >
                        <span>Live</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {project.codeUrl && (
                      <a
                        href={project.codeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-fog/20 text-fog font-mono text-xs uppercase tracking-wider hover:border-molten hover:text-molten transition-colors cursor-pointer"
                      >
                        <Github className="w-3.5 h-3.5" />
                        <span>Source</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * OPTION 01 — The War Room (Interactive 2D Pannable Spatial Canvas)
 * ────────────────────────────────────────────────────────────────────────── */
const CANVAS_NODES = [
  { x: 160, y: 120 },
  { x: 650, y: 70 },
  { x: 1160, y: 160 },
  { x: 260, y: 500 },
  { x: 760, y: 450 },
  { x: 1260, y: 520 },
];

const CARD_HALF_W = 195;
const CARD_HALF_H = 148;
const WORLD_W = 1820;
const WORLD_H = 920;

const CANVAS_EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [0, 3],
  [1, 4],
  [3, 4],
  [4, 5],
  [2, 5],
];

function WarRoomSpatialCanvas({
  onInspect,
}: {
  onInspect: (p: Project) => void;
}) {
  const { playSound } = useSound();
  const [focusedIdx, setFocusedIdx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // Pure GPU motion values — zero React re-renders while dragging
  const panX = useMotionValue(-30);
  const panY = useMotionValue(20);
  const focusedRef = useRef(0);
  const dragStart = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const [wrapWidth, setWrapWidth] = useState(1280);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setWrapWidth(el.clientWidth || 1280);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    focusedRef.current = focusedIdx;
  }, [focusedIdx]);

  // Live curved string from the top-center (WORK PORTFOLIO heading) to the focused card's top pin
  const tetherPath = useTransform([panX, panY], ([px, py]) => {
    const node = CANVAS_NODES[focusedRef.current];
    const startX = wrapWidth / 2;
    const startY = 0;
    const endX = node.x + CARD_HALF_W + Number(px);
    const endY = node.y + Number(py);
    const midY = (startY + endY) * 0.5 + 24;
    return `M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${startY + 40}, ${endX} ${endY}`;
  });

  const pinCx = useTransform(panX, (px) => {
    const node = CANVAS_NODES[focusedRef.current];
    return node.x + CARD_HALF_W + px;
  });

  const pinCy = useTransform(panY, (py) => {
    const node = CANVAS_NODES[focusedRef.current];
    return node.y + py;
  });

  const centerOnNode = (idx: number) => {
    playSound("click");
    focusedRef.current = idx;
    setFocusedIdx(idx);
    const wrap = wrapRef.current;
    if (!wrap) return;
    const node = CANVAS_NODES[idx];
    const targetX = Math.max(-920, Math.min(220, wrap.clientWidth / 2 - node.x - CARD_HALF_W));
    const targetY = Math.max(-460, Math.min(180, wrap.clientHeight / 2 - node.y - CARD_HALF_H));
    animate(panX, targetX, { type: "spring", stiffness: 180, damping: 26 });
    animate(panY, targetY, { type: "spring", stiffness: 180, damping: 26 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, px: panX.get(), py: panY.get() };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStart.current) return;
    const nx = dragStart.current.px + (e.clientX - dragStart.current.x);
    const ny = dragStart.current.py + (e.clientY - dragStart.current.y);
    panX.set(Math.max(-920, Math.min(220, nx)));
    panY.set(Math.max(-460, Math.min(180, ny)));
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStart.current = null;
  };

  return (
    <div
      ref={wrapRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative w-full h-[600px] sm:h-[700px] lg:h-[760px] overflow-hidden select-none touch-none ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      {/* Seamless Edge Vignettes (Invisible Border Fade into Page Background) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-background to-transparent z-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background to-transparent z-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-background to-transparent z-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-background to-transparent z-20"
      />

      {/* Live Single String Connection to WORK PORTFOLIO Heading */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-30 overflow-visible"
      >
        <motion.path
          d={tetherPath}
          fill="none"
          stroke="rgba(255, 106, 26, 0.72)"
          strokeWidth="1.5"
        />
        <circle cx={wrapWidth / 2} cy={0} r={3.5} fill="#ff6a1a" />
        <motion.circle cx={pinCx} cy={pinCy} r={4} fill="#ff6a1a" stroke="#11161b" strokeWidth={1.5} />
      </svg>

        {/* GPU-Transformed World Layer (Dot Grid Moves with Transform — Zero Paint Thrash) */}
        <motion.div
          style={{
            x: panX,
            y: panY,
            width: WORLD_W,
            height: WORLD_H,
            backgroundImage:
              "radial-gradient(rgba(207, 212, 217, 0.14) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
          className="relative will-change-transform"
        >
          {/* Connecting Routing Hairlines */}
          <svg
            width={WORLD_W}
            height={WORLD_H}
            className="absolute inset-0 pointer-events-none"
            aria-hidden="true"
          >
            {CANVAS_EDGES.map(([a, b]) => {
              const na = CANVAS_NODES[a];
              const nb = CANVAS_NODES[b];
              const activeEdge = a === focusedIdx || b === focusedIdx;
              return (
                <line
                  key={`${a}-${b}`}
                  x1={na.x + CARD_HALF_W}
                  y1={na.y + CARD_HALF_H}
                  x2={nb.x + CARD_HALF_W}
                  y2={nb.y + CARD_HALF_H}
                  stroke={
                    activeEdge
                      ? "rgba(255, 106, 26, 0.65)"
                      : "rgba(207, 212, 217, 0.14)"
                  }
                  strokeWidth={activeEdge ? 1.6 : 1}
                  strokeDasharray={activeEdge ? undefined : "5 6"}
                />
              );
            })}
          </svg>

          {/* Architectural Project Plates */}
          {PROJECTS.map((project, idx) => {
            const pos = CANVAS_NODES[idx];
            const isSel = idx === focusedIdx;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => {
                  if (isSel) {
                    playSound("click");
                    onInspect(project);
                  } else {
                    centerOnNode(idx);
                  }
                }}
                style={{ left: pos.x, top: pos.y }}
                className={`group absolute w-[350px] sm:w-[390px] rounded-xl overflow-hidden border bg-night-2 text-left transition-all duration-300 cursor-pointer ${
                  isSel
                    ? "border-molten shadow-[0_28px_80px_rgba(0,0,0,0.85)] scale-[1.04] z-20"
                    : "border-fog/15 hover:border-fog/45 opacity-85 hover:opacity-100 z-10"
                }`}
              >
                <div className="relative aspect-[16/10] w-full bg-night overflow-hidden">
                  <Image
                    src={project.image}
                    alt={project.name}
                    fill
                    draggable={false}
                    sizes="400px"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span
                    className={`absolute top-3 left-3 font-mono text-[11px] px-2.5 py-0.5 border ${
                      isSel
                        ? "bg-molten text-night border-molten font-bold"
                        : "bg-night/85 text-fog border-fog/20"
                    }`}
                  >
                    {project.num}
                  </span>
                </div>
                <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-fog-dim truncate">
                      {project.category}
                    </p>
                    <h4 className="text-base sm:text-lg font-bold text-fog font-[family-name:var(--font-audiowide)] truncate">
                      {project.name}
                    </h4>
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-fog-dim group-hover:text-molten shrink-0 transition-colors" />
                </div>
              </button>
            );
          })}
        </motion.div>
    </div>
  );
}

export function ProjectsSection() {
  const [expandedProject, setExpandedProject] = useState<Project | null>(null);

  return (
    <SectionWrapper
      id="projects"
      className="bg-transparent py-20 md:py-28 relative overflow-hidden"
    >
      <ProjectLightbox
        project={expandedProject}
        onClose={() => setExpandedProject(null)}
      />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 md:px-8">
        <div className="text-center w-full mb-8">
          <TextStaggerHover
            as="h2"
            className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold uppercase tracking-[3px] sm:tracking-[5px] text-fog font-[family-name:var(--font-audiowide)] drop-shadow-md"
          >
            <TextStaggerHoverActive animation="top">
              Work Portfolio
            </TextStaggerHoverActive>
            <TextStaggerHoverHidden animation="bottom">
              Work Portfolio
            </TextStaggerHoverHidden>
          </TextStaggerHover>
        </div>

        {/* Short Vertical Stem from Heading into the Canvas String */}
        <div aria-hidden="true" className="w-px h-8 bg-molten/75 mx-auto" />

        <WarRoomSpatialCanvas onInspect={setExpandedProject} />
      </div>
    </SectionWrapper>
  );
}

export default ProjectsSection;
