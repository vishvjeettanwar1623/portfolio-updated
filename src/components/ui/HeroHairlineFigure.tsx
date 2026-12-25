"use client";

import React, { useEffect, useRef } from "react";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/**
 * Pure monochrome isometric Hairline-style line artifact.
 * 5 stacked machined slabs with rounded corners that part, tilt, and answer
 * the pointer — illuminating a single active plate stroke in Molten Orange (#ff6a1a).
 * Zero text, zero fills/glows, GPU-light SVG stroke geometry.
 */
const PLATE_COUNT = 5;
const PLATE_HALF = 84;
const PLATE_RADIUS = 16;
const PLATE_THICKNESS = 11;
const CORNER_STEPS = 5;

function roundedRectPoints(half: number, radius: number): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  const corners: Array<[number, number, number]> = [
    [half - radius, -half + radius, -Math.PI / 2],
    [half - radius, half - radius, 0],
    [-half + radius, half - radius, Math.PI / 2],
    [-half + radius, -half + radius, Math.PI],
  ];
  for (const [cx, cy, start] of corners) {
    for (let s = 0; s <= CORNER_STEPS; s++) {
      const a = start + (s / CORNER_STEPS) * (Math.PI / 2);
      pts.push([cx + Math.cos(a) * radius, cy + Math.sin(a) * radius]);
    }
  }
  return pts;
}

const BASE_RING = roundedRectPoints(PLATE_HALF, PLATE_RADIUS);

function projectIso(
  v: Vec3,
  yaw: number,
  pitch: number,
  cx: number,
  cy: number,
  scale: number
): [number, number] {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = v.x * cosY - v.z * sinY;
  const z1 = v.x * sinY + v.z * cosY;

  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const y2 = v.y * cosP - z1 * sinP;

  return [cx + x1 * scale, cy + y2 * scale];
}

function ringToPath(pts: Array<[number, number]>): string {
  if (pts.length === 0) return "";
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    d += ` L ${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}`;
  }
  return `${d} Z`;
}

export function HeroHairlineFigure({ className = "" }: { className?: string }) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const topPathsRef = useRef<(SVGPathElement | null)[]>([]);
  const botPathsRef = useRef<(SVGPathElement | null)[]>([]);
  const creaseLeftRef = useRef<(SVGLineElement | null)[]>([]);
  const creaseRightRef = useRef<(SVGLineElement | null)[]>([]);
  const axisRef = useRef<SVGLineElement | null>(null);
  const activeDotRef = useRef<SVGCircleElement | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let targetYaw = -0.68;
    let targetPitch = 0.56;
    let targetSpread = 24;
    let targetActive = 2;

    let curYaw = targetYaw;
    let curPitch = targetPitch;
    let curSpread = targetSpread;
    let activeIdx = 2;
    let hoverActive = false;

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion || e.pointerType === "touch") return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;

      targetYaw = -0.68 + nx * 0.42;
      targetPitch = 0.56 + ny * 0.22;
      targetSpread = 22 + Math.min(1, Math.hypot(nx, ny)) * 22;

      // Map vertical cursor position to which plate illuminates
      const band = Math.max(0, Math.min(1, (ny + 0.75) / 1.5));
      targetActive = Math.min(PLATE_COUNT - 1, Math.floor(band * PLATE_COUNT));
      hoverActive = true;
    };

    const onPointerLeave = () => {
      targetYaw = -0.68;
      targetPitch = 0.56;
      targetSpread = 24;
      targetActive = 2;
      hoverActive = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);

    const cx = 210;
    const cy = 205;
    const scale = 1.05;

    let t = 0;
    const render = () => {
      t += 0.008;
      const idleYaw = hoverActive || reducedMotion ? 0 : Math.sin(t * 0.9) * 0.08;
      const idleSpread = hoverActive || reducedMotion ? 0 : Math.sin(t * 0.7) * 3;

      curYaw += (targetYaw + idleYaw - curYaw) * 0.08;
      curPitch += (targetPitch - curPitch) * 0.08;
      curSpread += (targetSpread + idleSpread - curSpread) * 0.08;
      activeIdx = targetActive;

      const totalH = (PLATE_COUNT - 1) * curSpread;
      const startY = -totalH / 2;

      // Central vertical registration axis
      if (axisRef.current) {
        const [ax1, ay1] = projectIso({ x: 0, y: startY - 38, z: 0 }, curYaw, curPitch, cx, cy, scale);
        const [ax2, ay2] = projectIso(
          { x: 0, y: startY + totalH + PLATE_THICKNESS + 38, z: 0 },
          curYaw,
          curPitch,
          cx,
          cy,
          scale
        );
        axisRef.current.setAttribute("x1", ax1.toFixed(1));
        axisRef.current.setAttribute("y1", ay1.toFixed(1));
        axisRef.current.setAttribute("x2", ax2.toFixed(1));
        axisRef.current.setAttribute("y2", ay2.toFixed(1));
      }

      // Render from bottom to top so painter's order is crisp
      for (let i = PLATE_COUNT - 1; i >= 0; i--) {
        const isActive = i === activeIdx;
        const yTop = startY + i * curSpread - (isActive ? 5 : 0);
        const yBot = yTop + PLATE_THICKNESS;

        const topPts = BASE_RING.map(([px, pz]) =>
          projectIso({ x: px, y: yTop, z: pz }, curYaw, curPitch, cx, cy, scale)
        );
        const botPts = BASE_RING.map(([px, pz]) =>
          projectIso({ x: px, y: yBot, z: pz }, curYaw, curPitch, cx, cy, scale)
        );

        const topEl = topPathsRef.current[i];
        const botEl = botPathsRef.current[i];
        if (topEl) {
          topEl.setAttribute("d", ringToPath(topPts));
          topEl.setAttribute("stroke", isActive ? "#ff6a1a" : "rgba(207, 212, 217, 0.42)");
          topEl.setAttribute("stroke-width", isActive ? "1.65" : "1.05");
          topEl.setAttribute("fill", isActive ? "rgba(22, 28, 34, 0.92)" : "rgba(17, 22, 27, 0.78)");
        }
        if (botEl) {
          botEl.setAttribute("d", ringToPath(botPts));
          botEl.setAttribute("stroke", isActive ? "rgba(255, 106, 26, 0.45)" : "rgba(207, 212, 217, 0.16)");
        }

        // Find leftmost and rightmost projected vertex for clean silhouette crease lines
        let minIdx = 0;
        let maxIdx = 0;
        for (let k = 1; k < topPts.length; k++) {
          if (topPts[k][0] < topPts[minIdx][0]) minIdx = k;
          if (topPts[k][0] > topPts[maxIdx][0]) maxIdx = k;
        }

        const cl = creaseLeftRef.current[i];
        const cr = creaseRightRef.current[i];
        if (cl) {
          cl.setAttribute("x1", topPts[minIdx][0].toFixed(1));
          cl.setAttribute("y1", topPts[minIdx][1].toFixed(1));
          cl.setAttribute("x2", botPts[minIdx][0].toFixed(1));
          cl.setAttribute("y2", botPts[minIdx][1].toFixed(1));
          cl.setAttribute("stroke", isActive ? "#ff6a1a" : "rgba(207, 212, 217, 0.28)");
        }
        if (cr) {
          cr.setAttribute("x1", topPts[maxIdx][0].toFixed(1));
          cr.setAttribute("y1", topPts[maxIdx][1].toFixed(1));
          cr.setAttribute("x2", botPts[maxIdx][0].toFixed(1));
          cr.setAttribute("y2", botPts[maxIdx][1].toFixed(1));
          cr.setAttribute("stroke", isActive ? "#ff6a1a" : "rgba(207, 212, 217, 0.28)");
        }

        // Center indicator dot on active plate only
        if (isActive && activeDotRef.current) {
          const [dx, dy] = projectIso({ x: 0, y: yTop, z: 0 }, curYaw, curPitch, cx, cy, scale);
          activeDotRef.current.setAttribute("cx", dx.toFixed(1));
          activeDotRef.current.setAttribute("cy", dy.toFixed(1));
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 420 420"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <line
        ref={axisRef}
        stroke="rgba(207, 212, 217, 0.14)"
        strokeWidth="1"
        strokeDasharray="3 5"
      />
      {[4, 3, 2, 1, 0].map((i) => (
        <g key={i}>
          <path
            ref={(el) => {
              botPathsRef.current[i] = el;
            }}
            fill="rgba(17, 22, 27, 0.55)"
            stroke="rgba(207, 212, 217, 0.16)"
            strokeWidth="0.9"
          />
          <line
            ref={(el) => {
              creaseLeftRef.current[i] = el;
            }}
            stroke="rgba(207, 212, 217, 0.28)"
            strokeWidth="1"
          />
          <line
            ref={(el) => {
              creaseRightRef.current[i] = el;
            }}
            stroke="rgba(207, 212, 217, 0.28)"
            strokeWidth="1"
          />
          <path
            ref={(el) => {
              topPathsRef.current[i] = el;
            }}
            fill="rgba(17, 22, 27, 0.8)"
            stroke="rgba(207, 212, 217, 0.42)"
            strokeWidth="1.05"
          />
        </g>
      ))}
      <circle ref={activeDotRef} r="2.8" fill="#ff6a1a" />
    </svg>
  );
}

export default HeroHairlineFigure;
