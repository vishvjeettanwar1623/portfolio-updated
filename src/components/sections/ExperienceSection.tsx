"use client";

import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, X, RotateCw } from "lucide-react";
import Image from "next/image";
import { useSound } from "@/context/SoundContext";
import { SectionWrapper } from "@/components/sections/SectionWrapper";
import {
  TextStaggerHover,
  TextStaggerHoverActive,
  TextStaggerHoverHidden,
} from "@/components/ui/text-stagger-hover";

interface MilestoneNode {
  id: string;
  code: string;
  year: "2024" | "2025" | "2026";
  label: string;
  title: string;
  subtext: string;
  metric: string;
  category: string;
  region: string;
  image: string;
  lat: number;
  lon: number;
}

const MILESTONES: MilestoneNode[] = [
  {
    id: "m-01",
    code: "01",
    year: "2024",
    label: "JSS Noida",
    title: "B.Tech CSE — JSS University Noida",
    subtext:
      "Started Computer Science & Engineering with coursework in systems programming, discrete mathematics, and algorithms.",
    metric: "CSE Dept",
    category: "University",
    region: "28.6°N 77.3°E",
    image: "/assets/experience/college.jpg",
    lat: 28,
    lon: 77,
  },
  {
    id: "m-02",
    code: "02",
    year: "2024",
    label: "Sem 1",
    title: "Academic SGPA 9.29 — Semester 1",
    subtext: "Top departmental standing in first semester engineering examinations.",
    metric: "9.29 SGPA",
    category: "Academics",
    region: "42.0°N 52.0°E",
    image: "/assets/experience/2nd-sem.png",
    lat: 42,
    lon: 52,
  },
  {
    id: "m-03",
    code: "03",
    year: "2024",
    label: "HackQuest",
    title: "HackQuest Student Developer Advocate",
    subtext: "Hosted peer workshops and onboarded student developers to Web3 tooling.",
    metric: "Advocate",
    category: "Community",
    region: "16.0°N 112.0°E",
    image: "/assets/experience/hackquest.png",
    lat: 16,
    lon: 112,
  },
  {
    id: "m-04",
    code: "04",
    year: "2024",
    label: "Solidity",
    title: "Solidity & Escrow Protocol Research",
    subtext: "Built smart contracts for escrow custody and on-chain verification.",
    metric: "Solidity",
    category: "Research",
    region: "48.0°N 12.0°E",
    image: "/assets/experience/blockchain.png",
    lat: 48,
    lon: 12,
  },
  {
    id: "m-05",
    code: "05",
    year: "2025",
    label: "McKinsey",
    title: "McKinsey & Company Forward Fellow",
    subtext: "Completed structured problem-solving, digital business strategy, and executive communication.",
    metric: "Fellow",
    category: "Fellowship",
    region: "40.7°N 74.0°W",
    image: "/assets/experience/forward.jpg",
    lat: 40,
    lon: -74,
  },
  {
    id: "m-06",
    code: "06",
    year: "2025",
    label: "AIR 30",
    title: "AIR 30 — ACPC AlgoHour 3.0",
    subtext: "Top 30 national finish solving dynamic programming and graph algorithm challenges.",
    metric: "AIR 30",
    category: "National Rank",
    region: "12.9°N 77.6°E",
    image: "/assets/experience/algohour.jpg",
    lat: 12,
    lon: 78,
  },
  {
    id: "m-07",
    code: "07",
    year: "2025",
    label: "Cloud Arcade",
    title: "Google Cloud Arcade Champion",
    subtext: "Completed labs covering IAM security, cloud architecture, and Kubernetes deployments.",
    metric: "Champion",
    category: "Cloud",
    region: "37.7°N 122.4°W",
    image: "/assets/experience/google-arcade.png",
    lat: 37,
    lon: -122,
  },
  {
    id: "m-08",
    code: "08",
    year: "2025",
    label: "GauravGo",
    title: "3D Modelling Intern — GauravGo Games",
    subtext: "Designed hard-surface 3D assets, environmental props, and spatial geometry in Blender.",
    metric: "3D Games",
    category: "Internship",
    region: "18.0°S 136.0°E",
    image: "/assets/experience/internship.jpg",
    lat: -18,
    lon: 136,
  },
  {
    id: "m-09",
    code: "09",
    year: "2025",
    label: "EduChain",
    title: "3rd Place — EduChain Delhi Hackathon",
    subtext: "Built smart contracts for decentralized credential issuance on EVM.",
    metric: "Podium 3rd",
    category: "Hackathon",
    region: "28.6°N 77.2°E",
    image: "/assets/achievements/hackathon.jpg",
    lat: 28,
    lon: 90,
  },
  {
    id: "m-10",
    code: "10",
    year: "2025",
    label: "Sem 2",
    title: "Academic SGPA 9.45 — Semester 2",
    subtext: "Dean's Honor List recognition for academic excellence in foundational computing.",
    metric: "9.45 SGPA",
    category: "Academics",
    region: "8.0°S 32.0°E",
    image: "/assets/experience/2nd-sem.png",
    lat: -8,
    lon: 32,
  },
  {
    id: "m-11",
    code: "11",
    year: "2026",
    label: "Google Data",
    title: "Google Data Analytics Certification",
    subtext: "Hands-on training in SQL querying, R statistical modeling, data cleaning, and Tableau dashboards.",
    metric: "Google Cert",
    category: "Certification",
    region: "51.5°N 0.1°W",
    image: "/assets/experience/google-data-analytics.jpg",
    lat: 52,
    lon: -2,
  },
  {
    id: "m-12",
    code: "12",
    year: "2026",
    label: "Big Code",
    title: "Google Big Code National Finalist",
    subtext: "Ranked among top algorithmic problem solvers nationwide under timed competitive rounds.",
    metric: "Finalist",
    category: "Competition",
    region: "35.6°N 139.6°E",
    image: "/assets/experience/big-code.png",
    lat: 35,
    lon: 139,
  },
  {
    id: "m-13",
    code: "13",
    year: "2026",
    label: "Sem 3",
    title: "Academic SGPA 9.35 — Semester 3",
    subtext: "Top standing in Data Structures, Discrete Math, and Computer Organization at JSS University.",
    metric: "9.35 SGPA",
    category: "Academics",
    region: "26.0°S 52.0°W",
    image: "/assets/experience/3rd-sem.png",
    lat: -26,
    lon: -52,
  },
  {
    id: "m-14",
    code: "14",
    year: "2026",
    label: "Monad Blitz",
    title: "$100 Prize — Monad Blitz V3",
    subtext: "Built real-time high-concurrency smart contracts on Monad testnet with automated escrow payouts.",
    metric: "$100 Prize",
    category: "Hackathon",
    region: "5.0°N 22.0°W",
    image: "/assets/achievements/monad.jpg",
    lat: 5,
    lon: -22,
  },
];

const YEAR_FILTERS = ["ALL", "2024", "2025", "2026"] as const;
type YearFilter = (typeof YEAR_FILTERS)[number];

const DEG = Math.PI / 180;
const EASE = [0.22, 1, 0.36, 1] as const;

function latLonToVec3(lat: number, lon: number): [number, number, number] {
  const phi = lat * DEG;
  const theta = lon * DEG;
  return [
    Math.cos(phi) * Math.sin(theta),
    Math.sin(phi),
    Math.cos(phi) * Math.cos(theta),
  ];
}

function rotatePoint(
  p: [number, number, number],
  rotX: number,
  rotY: number
): [number, number, number] {
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = p[0] * cosY + p[2] * sinY;
  const z1 = -p[0] * sinY + p[2] * cosY;

  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const y2 = p[1] * cosX - z1 * sinX;
  const z2 = p[1] * sinX + z1 * cosX;

  return [x1, y2, z2];
}

function targetAnglesFor(lat: number, lon: number) {
  return {
    x: lat * DEG * 0.85,
    y: -lon * DEG,
  };
}

export function ExperienceSection() {
  const { playSound } = useSound();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pinElsRef = useRef<(HTMLButtonElement | null)[]>([]);

  const [selectedIndex, setSelectedIndex] = useState(MILESTONES.length - 1);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [yearFilter, setYearFilter] = useState<YearFilter>("ALL");
  const [modalProof, setModalProof] = useState<MilestoneNode | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const selectedRef = useRef(selectedIndex);
  const hoveredRef = useRef<number | null>(hoveredIndex);
  const filterRef = useRef<YearFilter>(yearFilter);
  const draggingRef = useRef(false);
  const autoSpinRef = useRef(false);

  const initialAngles = targetAnglesFor(
    MILESTONES[MILESTONES.length - 1].lat,
    MILESTONES[MILESTONES.length - 1].lon
  );
  const rotRef = useRef({ x: initialAngles.x, y: initialAngles.y });
  const targetRef = useRef<{ x: number; y: number } | null>(null);
  const velRef = useRef({ x: 0, y: 0 });
  const lastPtrRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    selectedRef.current = selectedIndex;
  }, [selectedIndex]);

  useEffect(() => {
    hoveredRef.current = hoveredIndex;
  }, [hoveredIndex]);

  useEffect(() => {
    filterRef.current = yearFilter;
  }, [yearFilter]);

  const milestoneVecs = useMemo(
    () => MILESTONES.map((m) => latLonToVec3(m.lat, m.lon)),
    []
  );

  // Great-circle arc samples connecting consecutive stops
  const arcs = useMemo(() => {
    const segs: [number, number, number][][] = [];
    for (let i = 0; i < milestoneVecs.length - 1; i++) {
      const a = milestoneVecs[i];
      const b = milestoneVecs[i + 1];
      const pts: [number, number, number][] = [];
      const steps = 24;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = a[0] + (b[0] - a[0]) * t;
        const y = a[1] + (b[1] - a[1]) * t;
        const z = a[2] + (b[2] - a[2]) * t;
        const len = Math.hypot(x, y, z) || 1;
        const lift = 1 + Math.sin(t * Math.PI) * 0.055;
        pts.push([(x / len) * lift, (y / len) * lift, (z / len) * lift]);
      }
      segs.push(pts);
    }
    return segs;
  }, [milestoneVecs]);

  const focusMilestone = useCallback(
    (idx: number) => {
      playSound("click");
      setSelectedIndex(idx);
      const next = targetAnglesFor(MILESTONES[idx].lat, MILESTONES[idx].lon);
      let dy = next.y - rotRef.current.y;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;
      targetRef.current = { x: next.x, y: rotRef.current.y + dy };
      velRef.current = { x: 0, y: 0 };
      autoSpinRef.current = false;
    },
    [playSound]
  );

  useEffect(() => {
    if (!modalProof) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalProof(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalProof]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    // Draw front/back segments of a graticule ring with crisp drafting opacity
    const drawGraticule = (
      isLat: boolean,
      deg: number,
      R: number,
      cx: number,
      cy: number,
      rotX: number,
      rotY: number,
      isEquatorOrPrime: boolean
    ) => {
      const steps = 72;
      let prevX = 0;
      let prevY = 0;
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * Math.PI * 2;
        const p: [number, number, number] = isLat
          ? [
            Math.cos(deg * DEG) * Math.sin(t),
            Math.sin(deg * DEG),
            Math.cos(deg * DEG) * Math.cos(t),
          ]
          : [
            Math.cos(t) * Math.sin(deg * DEG),
            Math.sin(t),
            Math.cos(t) * Math.cos(deg * DEG),
          ];
        const r = rotatePoint(p, rotX, rotY);
        const sx = cx + r[0] * R;
        const sy = cy - r[1] * R;
        if (i > 0) {
          const front = r[2] >= 0;
          ctx.beginPath();
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(sx, sy);
          if (front) {
            ctx.strokeStyle = isEquatorOrPrime
              ? "rgba(207, 212, 217, 0.2)"
              : "rgba(207, 212, 217, 0.085)";
          } else {
            ctx.strokeStyle = "rgba(207, 212, 217, 0.025)";
          }
          ctx.lineWidth = isEquatorOrPrime && front ? 0.9 : 0.7;
          ctx.stroke();
        }
        prevX = sx;
        prevY = sy;
      }
    };

    const render = () => {
      if (!draggingRef.current) {
        if (targetRef.current) {
          const dx = targetRef.current.x - rotRef.current.x;
          const dy = targetRef.current.y - rotRef.current.y;
          rotRef.current.x += dx * 0.085;
          rotRef.current.y += dy * 0.085;
          if (Math.abs(dx) < 0.002 && Math.abs(dy) < 0.002) {
            targetRef.current = null;
          }
        } else if (autoSpinRef.current && !reducedMotion) {
          rotRef.current.y += 0.0022;
        } else {
          rotRef.current.y += velRef.current.y;
          rotRef.current.x = Math.max(
            -1.05,
            Math.min(1.05, rotRef.current.x + velRef.current.x)
          );
          velRef.current.x *= 0.94;
          velRef.current.y *= 0.94;
        }
      }

      const cx = width / 2;
      const cy = height / 2;
      const R = Math.min(width, height) * 0.39;
      const { x: rotX, y: rotY } = rotRef.current;

      ctx.clearRect(0, 0, width, height);

      // Subtle drafting crosshairs behind sphere
      ctx.strokeStyle = "rgba(207, 212, 217, 0.05)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - R * 1.24, cy);
      ctx.lineTo(cx + R * 1.24, cy);
      ctx.moveTo(cx, cy - R * 1.24);
      ctx.lineTo(cx, cy + R * 1.24);
      ctx.stroke();

      // Outer compass bezel ticks (Swiss instrument dial feel)
      const outerR = R + 16;
      for (let deg = 0; deg < 360; deg += 5) {
        const rad = deg * DEG;
        const isMajor = deg % 90 === 0;
        const isMid = deg % 30 === 0;
        const len = isMajor ? 10 : isMid ? 6 : 3;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(rad) * outerR, cy + Math.sin(rad) * outerR);
        ctx.lineTo(
          cx + Math.cos(rad) * (outerR + len),
          cy + Math.sin(rad) * (outerR + len)
        );
        ctx.strokeStyle = isMajor
          ? "#ffffff"
          : isMid
            ? "rgba(255, 255, 255, 0.85)"
            : "rgba(255, 255, 255, 0.55)";
        ctx.lineWidth = isMajor ? 1.5 : isMid ? 1.1 : 0.9;
        ctx.stroke();
      }

      // Degree numerals on cardinal points
      ctx.fillStyle = "#ffffff";
      ctx.font = "600 10px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("N", cx, cy - outerR - 20);
      ctx.fillText("S", cx, cy + outerR + 20);
      ctx.fillText("E", cx + outerR + 20, cy);
      ctx.fillText("W", cx - outerR - 20, cy);

      // Sphere subtle matte fill
      ctx.fillStyle = "rgba(22, 28, 34, 0.55)";
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      // Graticule rings
      for (const lat of [-60, -30, 0, 30, 60]) {
        drawGraticule(true, lat, R, cx, cy, rotX, rotY, lat === 0);
      }
      for (let lon = 0; lon < 180; lon += 30) {
        drawGraticule(false, lon, R, cx, cy, rotX, rotY, lon === 0);
      }

      // Crisp 1px outer sphere border
      ctx.strokeStyle = "rgba(207, 212, 217, 0.28)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();

      // Chronological route arcs
      const activeIdx = selectedRef.current;
      const currentFilter = filterRef.current;
      for (let i = 0; i < arcs.length; i++) {
        const from = MILESTONES[i];
        const to = MILESTONES[i + 1];
        const matchesFilter =
          currentFilter === "ALL" ||
          from.year === currentFilter ||
          to.year === currentFilter;
        const isCurrentArc = i === activeIdx || i + 1 === activeIdx;

        ctx.beginPath();
        let avgZ = 0;
        const seg = arcs[i];
        for (let s = 0; s < seg.length; s++) {
          const r = rotatePoint(seg[s], rotX, rotY);
          avgZ += r[2];
          const sx = cx + r[0] * R;
          const sy = cy - r[1] * R;
          if (s === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        avgZ /= seg.length;
        const vis = Math.max(0.1, (avgZ + 1) * 0.5);

        if (isCurrentArc) {
          ctx.strokeStyle = `rgba(255, 106, 26, ${0.4 + vis * 0.55})`;
          ctx.lineWidth = 1.4;
          ctx.setLineDash([]);
        } else if (matchesFilter) {
          ctx.strokeStyle = `rgba(207, 212, 217, ${0.08 + vis * 0.22})`;
          ctx.lineWidth = 0.85;
          ctx.setLineDash([3, 4]);
        } else {
          ctx.strokeStyle = "rgba(207, 212, 217, 0.035)";
          ctx.lineWidth = 0.6;
          ctx.setLineDash([2, 6]);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Position minimalist drafting pins
      const hovIdx = hoveredRef.current;
      for (let i = 0; i < milestoneVecs.length; i++) {
        const r = rotatePoint(milestoneVecs[i], rotX, rotY);
        const sx = cx + r[0] * R;
        const sy = cy - r[1] * R;
        const el = pinElsRef.current[i];
        if (!el) continue;

        const m = MILESTONES[i];
        const matches = currentFilter === "ALL" || m.year === currentFilter;
        const isSel = i === activeIdx;
        const isHov = i === hovIdx;
        const visible = r[2] > -0.1;
        const alpha = matches
          ? isSel || isHov
            ? 1
            : Math.max(0.2, (r[2] + 0.4) / 1.3)
          : 0.12;

        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-6px, -6px)`;
        el.style.opacity = alpha.toFixed(3);
        el.style.zIndex = String(isSel ? 50 : isHov ? 45 : Math.round((r[2] + 1) * 15));
        el.style.pointerEvents = visible && matches ? "auto" : "none";
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafId);
    };
  }, [milestoneVecs, arcs]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    draggingRef.current = true;
    setIsDragging(true);
    targetRef.current = null;
    autoSpinRef.current = false;
    lastPtrRef.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastPtrRef.current.x;
    const dy = e.clientY - lastPtrRef.current.y;
    lastPtrRef.current = { x: e.clientX, y: e.clientY };
    const sensitivity = 0.0065;
    rotRef.current.y += dx * sensitivity;
    rotRef.current.x = Math.max(
      -1.05,
      Math.min(1.05, rotRef.current.x + dy * sensitivity)
    );
    velRef.current = { x: dy * sensitivity * 0.5, y: dx * sensitivity * 0.5 };
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
    setIsDragging(false);
  };

  const active = MILESTONES[selectedIndex];

  return (
    <SectionWrapper
      id="experience"
      className="relative bg-background py-24 md:py-32 overflow-hidden"
      containerClassName="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6"
    >
      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {modalProof && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={modalProof.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setModalProof(null)}
            className="fixed inset-0 z-[99999] bg-night/95 flex items-center justify-center p-4 sm:p-10"
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.22, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl bg-night-2 border border-fog/15"
            >
              <div className="relative w-full aspect-[16/10] bg-night">
                <Image
                  src={modalProof.image}
                  alt={modalProof.title}
                  fill
                  sizes="(max-width: 1024px) 95vw, 900px"
                  className="object-contain p-4"
                />
              </div>
              <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-t border-fog/15">
                <div className="flex items-baseline gap-3 min-w-0">
                  <span className="font-mono text-xs text-molten shrink-0">
                    {modalProof.code}
                  </span>
                  <h4 className="text-sm font-medium text-fog truncate">
                    {modalProof.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setModalProof(null)}
                  aria-label="Close preview"
                  className="p-1.5 text-fog-dim hover:text-fog transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Editorial Heading Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-fog/15 mb-10">
        <div>
          <TextStaggerHover
            as="h2"
            className="text-4xl sm:text-5xl md:text-6xl font-bold uppercase tracking-[3px] sm:tracking-[5px] text-fog font-[family-name:var(--font-audiowide)]"
          >
            <TextStaggerHoverActive animation="top">
              My Journey
            </TextStaggerHoverActive>
            <TextStaggerHoverHidden animation="bottom">
              My Journey
            </TextStaggerHoverHidden>
          </TextStaggerHover>
        </div>

        <div className="flex items-center gap-5 font-mono text-xs">
          {YEAR_FILTERS.map((yr) => {
            const isActive = yearFilter === yr;
            return (
              <button
                key={yr}
                type="button"
                onClick={() => {
                  playSound("click");
                  setYearFilter(yr);
                  if (yr !== "ALL") {
                    const idx = MILESTONES.findIndex((m) => m.year === yr);
                    if (idx >= 0) focusMilestone(idx);
                  }
                }}
                className={`pb-1 border-b transition-colors cursor-pointer ${isActive
                  ? "text-fog border-molten"
                  : "text-fog-dim border-transparent hover:text-fog"
                  }`}
              >
                {yr}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              playSound("click");
              autoSpinRef.current = !autoSpinRef.current;
              targetRef.current = null;
            }}
            title="Toggle spin"
            aria-label="Toggle globe spin"
            className="pl-3 border-l border-fog/15 text-fog-dim hover:text-molten transition-colors cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Open Unboxed Two-Column Atlas Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Left: Bare Floating Compass Globe */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className={`relative lg:col-span-7 h-[420px] sm:h-[520px] lg:h-[580px] select-none touch-none ${isDragging ? "cursor-grabbing" : "cursor-grab"
            }`}
        >
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
          />

          {/* Surgical Dot Pins + Bare Monospace Callouts */}
          {MILESTONES.map((m, idx) => {
            const isSel = idx === selectedIndex;
            const isHov = idx === hoveredIndex;
            return (
              <button
                key={m.id}
                ref={(el) => {
                  pinElsRef.current[idx] = el;
                }}
                type="button"
                onClick={() => focusMilestone(idx)}
                onMouseEnter={() => {
                  setHoveredIndex(idx);
                  playSound("hover");
                }}
                onMouseLeave={() => setHoveredIndex(null)}
                className="group absolute top-0 left-0 flex items-center gap-2 cursor-pointer will-change-transform focus:outline-none"
                aria-label={`${m.code} ${m.title}`}
              >
                <span
                  className={`relative w-3 h-3 rounded-full flex items-center justify-center transition-transform ${isSel ? "scale-125" : "group-hover:scale-125"
                    }`}
                >
                  {isSel && (
                    <span className="absolute inset-[-4px] rounded-full border border-molten" />
                  )}
                  <span
                    className={`w-2 h-2 rounded-full ${isSel
                      ? "bg-molten"
                      : isHov
                        ? "bg-fog"
                        : "bg-fog/80 ring-2 ring-background"
                      }`}
                  />
                </span>

                <span
                  className={`font-mono text-[10px] tracking-wider whitespace-nowrap leading-none px-1 py-0.5 bg-background/85 ${isSel
                    ? "text-molten font-semibold"
                    : isHov
                      ? "text-fog"
                      : "text-fog-dim"
                    }`}
                >
                  {isSel || isHov ? `${m.code} — ${m.label}` : m.code}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Editorial Unboxed Entry */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div className="flex items-center justify-end font-mono text-[11px] pb-3 border-b border-fog/15 mb-5">
            <span className="text-fog">{active.year}</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EASE }}
              className="space-y-5"
            >
              <div className="group/img relative w-full aspect-[16/10] rounded-md overflow-hidden border border-fog/15 bg-night-2">
                <button
                  type="button"
                  onClick={() => {
                    playSound("click");
                    setModalProof(active);
                  }}
                  className="relative block w-full h-full cursor-pointer"
                  aria-label={`Inspect ${active.title}`}
                >
                  <Image
                    src={active.image}
                    alt={active.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 460px"
                    className="object-cover group-hover/img:scale-[1.02] transition-transform duration-500"
                  />
                  <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 px-2.5 py-1 rounded bg-night/85 border border-fog/20 text-[10px] font-mono text-fog opacity-0 group-hover/img:opacity-100 transition-opacity pointer-events-none">
                    <span>Inspect</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </span>
                </button>

                {/* Left Edge Index Rail (Prev Milestone) */}
                {(() => {
                  const prevIdx = (selectedIndex - 1 + MILESTONES.length) % MILESTONES.length;
                  const prevM = MILESTONES[prevIdx];
                  return (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        focusMilestone(prevIdx);
                      }}
                      aria-label={`Previous milestone: ${prevM.title}`}
                      className="group/prev absolute inset-y-0 left-0 w-16 sm:w-20 flex items-center justify-start pl-3 bg-gradient-to-r from-night/90 via-night/45 to-transparent opacity-0 -translate-x-2 group-hover/img:opacity-100 group-hover/img:translate-x-0 transition-all duration-300 cursor-pointer focus:opacity-100 focus:translate-x-0 focus:outline-none"
                    >
                      <span className="flex items-center gap-1.5">
                        <span className="block w-px h-8 bg-fog/40 group-hover/prev:bg-molten group-hover/prev:h-11 transition-all duration-200" />
                        <ArrowLeft className="w-4 h-4 text-fog group-hover/prev:text-molten group-hover/prev:-translate-x-0.5 transition-all" />
                      </span>
                    </button>
                  );
                })()}

                {/* Right Edge Index Rail (Next Milestone) */}
                {(() => {
                  const nextIdx = (selectedIndex + 1) % MILESTONES.length;
                  const nextM = MILESTONES[nextIdx];
                  return (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        focusMilestone(nextIdx);
                      }}
                      aria-label={`Next milestone: ${nextM.title}`}
                      className="group/next absolute inset-y-0 right-0 w-16 sm:w-20 flex items-center justify-end pr-3 bg-gradient-to-l from-night/90 via-night/45 to-transparent opacity-0 translate-x-2 group-hover/img:opacity-100 group-hover/img:translate-x-0 transition-all duration-300 cursor-pointer focus:opacity-100 focus:translate-x-0 focus:outline-none"
                    >
                      <span className="flex items-center gap-1.5">
                        <ArrowRight className="w-4 h-4 text-fog group-hover/next:text-molten group-hover/next:translate-x-0.5 transition-all" />
                        <span className="block w-px h-8 bg-fog/40 group-hover/next:bg-molten group-hover/next:h-11 transition-all duration-200" />
                      </span>
                    </button>
                  );
                })()}
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center gap-3 font-mono text-[11px] text-fog-dim">
                  <span className="text-molten">{active.category}</span>
                  <span>—</span>
                  <span className="text-fog">{active.metric}</span>
                </div>

                <h3 className="text-2xl sm:text-[26px] font-semibold text-fog tracking-tight leading-snug">
                  {active.title}
                </h3>

                <p className="text-sm text-fog/75 leading-relaxed">
                  {active.subtext}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </SectionWrapper>
  );
}

export default ExperienceSection;
