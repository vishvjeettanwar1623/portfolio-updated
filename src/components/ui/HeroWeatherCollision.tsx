"use client";

import React, { useEffect, useRef } from "react";
import { useSeason } from "@/context/SeasonContext";
import type { HeroTextMask, LiquidImpulse } from "@/components/ui/LiquidParticleName";

const SNOW_COLORS = ["#ffffff", "#eceff1", "#cfd4d9", "#e2e8f0"];
const LEAF_COLORS = [
  "#ff6a1a",
  "#e8590c",
  "#f76707",
  "#d9480f",
  "#c92a2a",
  "#f08c00",
  "#d48806",
  "#b5651d",
];

type ParticleState = "falling" | "settled" | "loose";

interface WeatherParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  swayPhase: number;
  swayAmp: number;
  color: string;
  alpha: number;
  state: ParticleState;
  age: number;
  maxRestAge: number;
  shape: number; // 0 = maple-like, 1 = oak/pointed, 2 = diamond/ginkgo
  solidSlot: number; // index stamped into pile buffer while settled (-1 if none)
}

function drawLeaf(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  shape: number
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  if (shape === 0) {
    // Crisp stylized maple / autumn leaf silhouette
    const s = size * 0.52;
    ctx.moveTo(0, -s * 1.15);
    ctx.lineTo(s * 0.32, -s * 0.42);
    ctx.lineTo(s * 1.05, -s * 0.35);
    ctx.lineTo(s * 0.48, s * 0.18);
    ctx.lineTo(s * 0.72, s * 0.85);
    ctx.lineTo(0, s * 0.46);
    ctx.lineTo(-s * 0.72, s * 0.85);
    ctx.lineTo(-s * 0.48, s * 0.18);
    ctx.lineTo(-s * 1.05, -s * 0.35);
    ctx.lineTo(-s * 0.32, -s * 0.42);
    ctx.closePath();
  } else if (shape === 1) {
    // Tapered pointed birch / oak leaf
    const s = size * 0.52;
    ctx.moveTo(0, -s * 1.1);
    ctx.quadraticCurveTo(s * 0.9, -s * 0.1, 0, s * 1.05);
    ctx.quadraticCurveTo(-s * 0.9, -s * 0.1, 0, -s * 1.1);
  } else {
    // Ginkgo fan
    const s = size * 0.52;
    ctx.moveTo(0, s * 0.85);
    ctx.quadraticCurveTo(s * 1.15, -s * 0.1, s * 0.55, -s * 0.95);
    ctx.lineTo(0, -s * 0.55);
    ctx.lineTo(-s * 0.55, -s * 0.95);
    ctx.quadraticCurveTo(-s * 1.15, -s * 0.1, 0, s * 0.85);
  }
  ctx.fill();
}

/**
 * Hero-scoped physics canvas for Autumn leaves & Winter snow.
 * Uses the exact pixel collision mask of VISHVJEET TANWAR so particles:
 *  - rest on flat letter ledges,
 *  - slide down slanted strokes (like V, W, A, N) under gravity,
 *  - stop and gently pile at the bottom intersection/valley of slopes,
 *  - knock loose on cursor sweep and fall away when scrolling disperses the name.
 */
export function HeroWeatherCollision({
  maskRef,
  impulseQueueRef,
}: {
  maskRef: React.MutableRefObject<HeroTextMask | null>;
  impulseQueueRef?: React.MutableRefObject<LiquidImpulse[]>;
}) {
  const { season } = useSeason();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (season !== "winter" && season !== "autumn") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const isWinter = season === "winter";
    const maxParticles = isWinter ? 240 : 72;
    const maxSettled = isWinter ? 240 : 60;

    let width = 1;
    let height = 1;
    let rafId = 0;
    let disposed = false;
    let clock = 0;
    let introElapsed = 0;
    let lastMaskRef: HeroTextMask | null = null;

    // Separate occupancy layer for gently piled particles (doesn't mutate base letter mask)
    let pile = new Uint8Array(0);

    let ptrX = -9999;
    let ptrY = -9999;
    let ptrActive = false;

    const particles: WeatherParticle[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const syncPile = (m: HeroTextMask | null) => {
      if (m === lastMaskRef) return;
      lastMaskRef = m;
      pile = m ? new Uint8Array(m.width * m.height) : new Uint8Array(0);
      for (const p of particles) {
        p.state = "falling";
        p.solidSlot = -1;
      }
    };

    const isSolidAt = (m: HeroTextMask, x: number, y: number): boolean => {
      const ix = Math.round(x);
      const iy = Math.round(y);
      if (ix < 0 || ix >= m.width || iy < 0 || iy >= m.height) return false;
      const idx = iy * m.width + ix;
      if (m.data[idx] === 1) return true;
      if (pile.length === m.data.length && pile[idx] === 1) return true;
      return false;
    };

    const stampPile = (m: HeroTextMask, x: number, y: number, r: number): number => {
      if (pile.length !== m.data.length) return -1;
      const ix = Math.round(x);
      const iy = Math.round(y);
      if (ix < 0 || ix >= m.width || iy < 0 || iy >= m.height) return -1;
      const centerIdx = iy * m.width + ix;
      const rad = Math.max(1, Math.min(3, Math.round(r * 0.4)));
      for (let dy = -rad; dy <= 0; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const nx = ix + dx;
          const ny = iy + dy;
          if (nx >= 0 && nx < m.width && ny >= 0 && ny < m.height) {
            pile[ny * m.width + nx] = 1;
          }
        }
      }
      return centerIdx;
    };

    const clearPileAt = (m: HeroTextMask | null, x: number, y: number, r: number) => {
      if (!m || pile.length !== m.data.length) return;
      const ix = Math.round(x);
      const iy = Math.round(y);
      const rad = Math.max(1, Math.min(3, Math.round(r * 0.4)));
      for (let dy = -rad; dy <= 0; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const nx = ix + dx;
          const ny = iy + dy;
          if (nx >= 0 && nx < m.width && ny >= 0 && ny < m.height) {
            pile[ny * m.width + nx] = 0;
          }
        }
      }
    };

    const spawn = (randomY = false): WeatherParticle => {
      const size = isWinter
        ? 2.8 + Math.random() * 5.2
        : 12 + Math.random() * 11;
      const palette = isWinter ? SNOW_COLORS : LEAF_COLORS;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -20 - Math.random() * 60,
        vx: (Math.random() - 0.5) * (isWinter ? 0.35 : 0.7),
        vy: isWinter ? 0.85 + Math.random() * 1.1 : 1.05 + Math.random() * 1.05,
        size,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * (isWinter ? 0.01 : 0.045),
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: isWinter ? 0.28 + Math.random() * 0.4 : 0.7 + Math.random() * 0.9,
        color: palette[(Math.random() * palette.length) | 0],
        alpha: isWinter ? 0.65 + Math.random() * 0.35 : 0.88 + Math.random() * 0.12,
        state: "falling",
        age: 0,
        maxRestAge: isWinter ? 18 + Math.random() * 16 : 14 + Math.random() * 14,
        shape: (Math.random() * 3) | 0,
        solidSlot: -1,
      };
    };

    resize();
    for (let i = 0; i < (isWinter ? 105 : 28); i++) {
      particles.push(spawn(true));
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      ptrX = e.clientX - rect.left;
      ptrY = e.clientY - rect.top;
      ptrActive = ptrX >= -40 && ptrY >= -40 && ptrX <= width + 40 && ptrY <= height + 40;
    };
    const onPointerLeave = () => {
      ptrActive = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);

    const tick = () => {
      if (disposed) return;
      clock += 0.016;
      introElapsed += 0.016;

      const m = maskRef.current;
      syncPile(m);

      // Liquid ink is visible from frame 1; release settled leaves/snow when scrolling disperses the name
      const scrollRatio = window.scrollY / Math.max(1, window.innerHeight * 0.78);
      const maskActive = m !== null && introElapsed > 0.35 && scrollRatio < 0.12;

      // Count current settled particles
      let settledCount = 0;
      for (const p of particles) {
        if (p.state === "settled") settledCount++;
      }

      // Gently top up falling particles so weather feels alive
      if (particles.length < maxParticles && Math.random() < (isWinter ? 0.65 : 0.22)) {
        particles.push(spawn(false));
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        if (p.state === "settled") {
          p.age += 0.016;
          // Gentle buoyancy bob/tilt for autumn leaves resting on liquid ink
          if (!isWinter) {
            p.rot += Math.sin(clock * 1.8 + p.swayPhase) * 0.0045;
          }

          // Release if scrolling away or cursor sweeps near this resting particle
          let knock = !maskActive || p.age > p.maxRestAge;
          if (!knock && ptrActive) {
            const dx = p.x - ptrX;
            const dy = p.y - ptrY;
            if (dx * dx + dy * dy < 58 * 58) {
              knock = true;
              const d = Math.hypot(dx, dy) || 1;
              p.vx = (dx / d) * (2.6 + Math.random() * 2.2);
              p.vy = -1.4 - Math.random() * 2.2;
              p.vRot = (Math.random() - 0.5) * 0.14;
            }
          }

          if (knock) {
            clearPileAt(m, p.x, p.y, p.size);
            p.state = "loose";
            p.solidSlot = -1;
            settledCount--;
          }
        } else {
          // Falling or knocked-loose motion
          const sway = Math.sin(clock * (isWinter ? 1.1 : 1.7) + p.swayPhase) * p.swayAmp;
          const wind = isWinter ? 0.18 : 0.22;

          if (p.state === "loose") {
            p.vy = Math.min(isWinter ? 2.4 : 2.8, p.vy + 0.09);
            p.vx *= 0.96;
            p.x += p.vx + sway * 0.25;
            p.y += p.vy;
            p.rot += p.vRot;
          } else {
            const nextX = p.x + p.vx + sway * 0.45 + wind;
            const nextY = p.y + p.vy;

            // Gentle cursor air wake around falling particles
            if (ptrActive) {
              const dx = p.x - ptrX;
              const dy = p.y - ptrY;
              const dSq = dx * dx + dy * dy;
              if (dSq < 88 * 88) {
                const d = Math.sqrt(dSq) || 1;
                p.vx += (dx / d) * 0.16;
                p.vy += (dy / d) * 0.05;
              }
            }
            p.vx *= 0.96;

            if (maskActive && m && settledCount < maxSettled) {
              const probeOffset = p.size * 0.22;
              const startProbeY = p.y + probeOffset;
              const endProbeY = nextY + probeOffset;
              const steps = Math.max(1, Math.ceil(Math.abs(endProbeY - startProbeY)));
              let hitX = nextX;
              let hitY = -1;

              // Swept pixel-marching so fast leaves never tunnel through thin TANWAR outlines
              for (let s = 1; s <= steps; s++) {
                const t = s / steps;
                const sx = p.x + (nextX - p.x) * t;
                const sy = startProbeY + (endProbeY - startProbeY) * t;
                if (isSolidAt(m, sx, sy)) {
                  hitX = sx;
                  hitY = sy;
                  break;
                }
              }

              if (hitY !== -1) {
                // Send real splash ripples into the liquid ink when Winter/Rain drops hit
                if (isWinter && impulseQueueRef?.current && impulseQueueRef.current.length < 18) {
                  impulseQueueRef.current.push({
                    x: hitX,
                    y: hitY,
                    vx: p.vx * 1.4,
                    vy: Math.max(1.8, p.vy * 1.8),
                    radius: Math.max(18, p.size * 3.8),
                    strength: 0.75,
                  });
                }

                // Inspect slopes left and right (1..3px wide to catch gentle & steep V walls)
                let slideDir = 0;
                const canDownLeft =
                  !isSolidAt(m, hitX - 1, hitY + 1) || !isSolidAt(m, hitX - 2, hitY + 1) || !isSolidAt(m, hitX - 3, hitY + 1);
                const canDownRight =
                  !isSolidAt(m, hitX + 1, hitY + 1) || !isSolidAt(m, hitX + 2, hitY + 1) || !isSolidAt(m, hitX + 3, hitY + 1);

                if (canDownLeft && !canDownRight) {
                  slideDir = -1;
                } else if (canDownRight && !canDownLeft) {
                  slideDir = 1;
                } else if (canDownLeft && canDownRight) {
                  slideDir = p.vx >= 0 ? 1 : -1;
                }

                if (slideDir !== 0) {
                  // Slide smoothly down the slanted edge (e.g. inner slope of V or W)
                  const slideStep = isWinter ? 1.55 : 1.85;
                  p.x = hitX + slideDir * slideStep;
                  p.y = hitY - probeOffset + 1.05;
                  p.vx = slideDir * 0.5;
                  p.rot = slideDir * 0.45;
                } else {
                  // Both lower sides blocked = flat ledge OR intersection at bottom of V! Settle here.
                  p.x = hitX;
                  p.y = hitY - probeOffset;
                  p.state = "settled";
                  p.vx = 0;
                  p.vy = 0;
                  p.vRot = 0;
                  p.age = 0;
                  p.rot = (Math.random() - 0.5) * 0.5;
                  p.solidSlot = stampPile(m, p.x, hitY, p.size);
                  settledCount++;
                }
              } else {
                p.x = nextX;
                p.y = nextY;
                p.rot += p.vRot;
              }
            } else {
              p.x = nextX;
              p.y = nextY;
              p.rot += p.vRot;
            }
          }
        }

        // Recycle out-of-bounds falling/loose particles
        if (p.state !== "settled" && (p.y > height + 40 || p.x < -60 || p.x > width + 60)) {
          if (particles.length > (isWinter ? 140 : 40)) {
            particles.splice(i, 1);
            continue;
          }
          particles[i] = spawn(false);
          continue;
        }

        // Fade out gently as the hero scrolls down
        const fade = Math.max(0, Math.min(1, 1 - Math.max(0, scrollRatio - 0.25) * 1.4));
        ctx.save();
        ctx.globalAlpha = p.alpha * fade;
        ctx.translate(p.x, p.y);
        if (isWinter) {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.46, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.rotate(p.rot);
          drawLeaf(ctx, p.size, p.color, p.shape);
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [season, maskRef, impulseQueueRef]);

  if (season !== "winter" && season !== "autumn") return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 w-full h-full z-[7]"
    />
  );
}

export default HeroWeatherCollision;
