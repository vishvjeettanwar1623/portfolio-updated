"use client";

import React, { useEffect, useRef, useState } from "react";

const VERTEX_SHADER = `
attribute vec2 aPos;
attribute float aSize;
attribute float aHeat;
attribute float aAlpha;
uniform vec2 uView;
uniform float uRatio;
varying float vHeat;
varying float vAlpha;

void main() {
  vec2 clip = aPos / uView * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = max(1.0, aSize * uRatio);
  vHeat = aHeat;
  vAlpha = aAlpha;
}
`;

const FRAGMENT_SHADER = `
precision mediump float;
uniform vec3 uBase;
uniform vec3 uHot;
uniform vec3 uPeak;
varying float vHeat;
varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float mask = smoothstep(1.0, 0.35, d) * vAlpha;
  if (mask <= 0.005) discard;

  vec3 col = mix(uBase, uHot, clamp(vHeat * 1.35, 0.0, 1.0));
  col = mix(col, uPeak, smoothstep(0.65, 1.0, vHeat));
  gl_FragColor = vec4(col * mask, mask);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, source);
  gl.compileShader(s);
  return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export interface HeroTextMask {
  width: number;
  height: number;
  data: Uint8Array; // 1 = solid letter pixel, 0 = empty space
}

interface HeroParticleFieldProps {
  lines?: string[];
  className?: string;
  onMaskReady?: (mask: HeroTextMask | null) => void;
}

/**
 * Full-hero WebGL particle typography engine.
 * Samples the actual loaded Audiowide font onto an offscreen canvas and spawns
 * thousands of GPU particles that scatter in on load, gently breathe at rest,
 * swirl away from the cursor, ignite Molten Orange (#ff6a1a) with velocity,
 * and magnetically snap back into razor-sharp letterforms.
 */
export function HeroParticleField({
  lines = ["VISHVJEET", "TANWAR"],
  className = "",
  onMaskReady,
}: HeroParticleFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onMaskReadyRef = useRef(onMaskReady);
  onMaskReadyRef.current = onMaskReady;
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setFallback(true);
      return;
    }

    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
    });
    if (!gl) {
      setFallback(true);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const program = gl.createProgram();
    if (!vs || !fs || !program) {
      setFallback(true);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFallback(true);
      return;
    }

    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    const posBuf = gl.createBuffer();
    const sizeBuf = gl.createBuffer();
    const heatBuf = gl.createBuffer();
    const alphaBuf = gl.createBuffer();

    const aPos = gl.getAttribLocation(program, "aPos");
    const aSize = gl.getAttribLocation(program, "aSize");
    const aHeat = gl.getAttribLocation(program, "aHeat");
    const aAlpha = gl.getAttribLocation(program, "aAlpha");

    const uView = gl.getUniformLocation(program, "uView");
    const uRatio = gl.getUniformLocation(program, "uRatio");
    const uBase = gl.getUniformLocation(program, "uBase");
    const uHot = gl.getUniformLocation(program, "uHot");
    const uPeak = gl.getUniformLocation(program, "uPeak");

    // 60/30/10 Palette: Fog Silver (#cfd4d9) → Molten Orange (#ff6a1a) → Mist (#eceff1)
    gl.uniform3f(uBase, 0.812, 0.831, 0.851);
    gl.uniform3f(uHot, 1.0, 0.416, 0.102);
    gl.uniform3f(uPeak, 1.0, 0.82, 0.65);

    let width = 1;
    let height = 1;
    let ratio = 1;
    let count = 0;

    let homeX = new Float32Array(0);
    let homeY = new Float32Array(0);
    let posX = new Float32Array(0);
    let posY = new Float32Array(0);
    let velX = new Float32Array(0);
    let velY = new Float32Array(0);
    let baseHeat = new Float32Array(0);
    let heat = new Float32Array(0);
    let size = new Float32Array(0);
    let baseAlpha = new Float32Array(0);
    let alpha = new Float32Array(0);
    let dispX = new Float32Array(0);
    let dispY = new Float32Array(0);
    let dispDelay = new Float32Array(0);
    let introDelay = new Float32Array(0);
    let phase = new Float32Array(0);
    let stiffness = new Float32Array(0);
    let interleavedPos = new Float32Array(0);

    let scrollTarget = 0;
    let scrollSmooth = 0;
    let introClock = 0;

    let ptrX = -9999;
    let ptrY = -9999;
    let ptrVX = 0;
    let ptrVY = 0;
    let ptrActive = false;
    let lastPtrTime = 0;
    let disposed = false;
    let rafId = 0;
    let clock = 0;

    const sampleTypography = () => {
      const box = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(box.width));
      height = Math.max(1, Math.round(box.height));
      ratio = Math.min(2, window.devicePixelRatio || 1);

      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uView, width, height);
      gl.uniform1f(uRatio, ratio);

      // Offscreen rasterization using the actual loaded Audiowide font
      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const ctx = off.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      const isMobile = width < 768;
      // Reserve right side on desktop for the hanging ID card lanyard
      const targetMaxW = isMobile ? width * 0.94 : width * 0.68;
      const startX = isMobile ? width * 0.03 : Math.max(36, width * 0.045);

      const computedFamily =
        getComputedStyle(document.documentElement)
          .getPropertyValue("--font-audiowide")
          .trim() || "Audiowide, sans-serif";
      const fontFamily = `${computedFamily}, Audiowide, sans-serif`;

      let fontSize = isMobile ? 84 : 210;
      ctx.font = `400 ${fontSize}px ${fontFamily}`;
      const longest = lines.reduce((a, b) =>
        ctx.measureText(a).width > ctx.measureText(b).width ? a : b
      );
      const measuredW = Math.max(1, ctx.measureText(longest).width);
      fontSize = Math.min(
        fontSize,
        Math.floor((fontSize * targetMaxW) / measuredW)
      );

      ctx.font = `400 ${fontSize}px ${fontFamily}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";

      const lineH = fontSize * 0.96;
      const blockH = lineH * lines.length;
      const centerY = isMobile ? height * 0.34 : height * 0.45;
      const topY = centerY - blockH / 2 + lineH / 2;

      // Draw line 1 solid (crisp dense Fog Silver)
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(lines[0], startX, topY);
      const img1 = ctx.getImageData(0, 0, width, height).data;

      // Draw line 2 crisp outlined (matching the exact style the user loved!)
      ctx.clearRect(0, 0, width, height);
      if (lines[1]) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = Math.max(2.4, fontSize * 0.032);
        ctx.lineJoin = "round";
        ctx.strokeText(lines[1], startX, topY + lineH);
      }
      const img2 = ctx.getImageData(0, 0, width, height).data;

      // Build exact 1-byte solid collision mask for snow/leaf slope physics
      const solidMask = new Uint8Array(width * height);
      for (let idx = 0, px = 3; idx < width * height; idx++, px += 4) {
        if (img1[px] > 110 || img2[px] > 80) {
          solidMask[idx] = 1;
        }
      }
      onMaskReadyRef.current?.({ width, height, data: solidMask });

      const step = isMobile ? 3 : width > 1400 ? 4 : 3;
      const pts: Array<{ x: number; y: number; h: number }> = [];

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const i = (y * width + x) * 4 + 3;
          if (img1[i] > 120) {
            pts.push({
              x: x + (Math.random() - 0.5) * 1.4,
              y: y + (Math.random() - 0.5) * 1.4,
              h: Math.random() < 0.06 ? 0.55 : 0, // tiny subtle molten spark flecks in solid name
            });
          } else if (img2[i] > 90) {
            pts.push({
              x: x + (Math.random() - 0.5) * 1.1,
              y: y + (Math.random() - 0.5) * 1.1,
              h: Math.random() < 0.14 ? 0.45 : 0.06,
            });
          }
        }
      }

      // Add a whisper of floating ambient dust across the hero void
      const ambientCount = isMobile ? 70 : 140;
      for (let a = 0; a < ambientCount; a++) {
        pts.push({
          x: Math.random() * width,
          y: Math.random() * height,
          h: Math.random() < 0.25 ? 0.75 : 0,
        });
      }

      // Cap safely for silky 60fps everywhere
      const maxPts = isMobile ? 6500 : 13500;
      if (pts.length > maxPts) {
        const stride = pts.length / maxPts;
        const sampled: typeof pts = [];
        for (let i = 0; i < maxPts; i++) {
          sampled.push(pts[Math.floor(i * stride)]);
        }
        pts.length = 0;
        pts.push(...sampled);
      }

      count = pts.length;
      homeX = new Float32Array(count);
      homeY = new Float32Array(count);
      posX = new Float32Array(count);
      posY = new Float32Array(count);
      velX = new Float32Array(count);
      velY = new Float32Array(count);
      baseHeat = new Float32Array(count);
      heat = new Float32Array(count);
      size = new Float32Array(count);
      baseAlpha = new Float32Array(count);
      alpha = new Float32Array(count);
      dispX = new Float32Array(count);
      dispY = new Float32Array(count);
      dispDelay = new Float32Array(count);
      introDelay = new Float32Array(count);
      phase = new Float32Array(count);
      stiffness = new Float32Array(count);
      interleavedPos = new Float32Array(count * 2);
      introClock = 0;

      const blockCenterX = startX + Math.min(targetMaxW, measuredW) * 0.5;
      const blockCenterY = centerY;

      for (let i = 0; i < count; i++) {
        const p = pts[i];
        const isAmbient = i >= count - ambientCount;
        homeX[i] = p.x;
        homeY[i] = p.y;

        // Start visible & randomly scattered across the ENTIRE hero viewport
        posX[i] = Math.random() * width;
        posY[i] = Math.random() * height;
        // Brief random stagger so they sweep smoothly into formation over 2–3s
        introDelay[i] = isAmbient ? 0 : 0.15 + Math.random() * 0.65;

        // Cinematic scroll dispersion vectors: blast outward + gentle upward wind curl
        const ox = p.x - blockCenterX;
        const oy = p.y - blockCenterY;
        const baseAng = Math.atan2(oy, ox) + (Math.random() - 0.5) * 0.9;
        const reach = isAmbient
          ? 80 + Math.random() * 160
          : (isMobile ? 160 : 280) + Math.random() * (isMobile ? 240 : 460);
        dispX[i] = Math.cos(baseAng) * reach + (Math.random() * 120 - 20);
        dispY[i] = Math.sin(baseAng) * reach * 0.85 - (80 + Math.random() * 190);
        const normX = clamp((p.x - startX) / Math.max(1, targetMaxW), 0, 1);
        dispDelay[i] = normX * 0.22 + Math.random() * 0.16;

        baseHeat[i] = p.h;
        heat[i] = isAmbient ? p.h : Math.min(1, p.h + 0.35);
        size[i] = isAmbient ? 1.2 + Math.random() * 1.4 : isMobile ? 1.9 + Math.random() * 1.25 : 2.1 + Math.random() * 1.45;
        const a0 = isAmbient ? 0.16 + Math.random() * 0.22 : 0.72 + Math.random() * 0.28;
        baseAlpha[i] = a0;
        alpha[i] = a0;
        phase[i] = Math.random() * Math.PI * 2;
        stiffness[i] = isAmbient ? 0.008 : 0.045 + Math.random() * 0.035;
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, sizeBuf);
      gl.bufferData(gl.ARRAY_BUFFER, size, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(aSize);
      gl.vertexAttribPointer(aSize, 1, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, alphaBuf);
      gl.bufferData(gl.ARRAY_BUFFER, alpha.byteLength, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(aAlpha);
      gl.vertexAttribPointer(aAlpha, 1, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, heatBuf);
      gl.bufferData(gl.ARRAY_BUFFER, heat.byteLength, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(aHeat);
      gl.vertexAttribPointer(aHeat, 1, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, interleavedPos.byteLength, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    };

    const tick = () => {
      if (disposed) return;
      clock += 0.016;
      introClock += 0.016;

      const radius = width < 768 ? 85 : 135;
      const radiusSq = radius * radius;

      // Smoothly track hero scroll dispersion (0 at top → 1 near bottom of hero)
      const heroSpan = Math.max(1, window.innerHeight * 0.78);
      scrollTarget = clamp(window.scrollY / heroSpan, 0, 1);
      scrollSmooth += (scrollTarget - scrollSmooth) * 0.11;

      if (performance.now() - lastPtrTime > 90) {
        ptrVX *= 0.88;
        ptrVY *= 0.88;
      }

      for (let i = 0; i < count; i++) {
        // Smooth 2–3s magnetic assembly from full-screen random scatter
        const introRaw = clamp((introClock - introDelay[i]) / 1.9, 0, 1);
        const introEase = introRaw * introRaw * (3 - 2 * introRaw);

        // Staggered ease-in scroll dispersion for this particle
        const localRaw = clamp((scrollSmooth - dispDelay[i]) / (1 - dispDelay[i]), 0, 1);
        const disperse = localRaw * localRaw * (3 - 2 * localRaw);
        const curlAngle = disperse * 1.15 * (i % 2 === 0 ? 1 : -1);
        const cosC = Math.cos(curlAngle);
        const sinC = Math.sin(curlAngle);
        const dOffX = (dispX[i] * cosC - dispY[i] * sinC) * disperse;
        const dOffY = (dispX[i] * sinC + dispY[i] * cosC) * disperse;

        // Gentle living drift
        const breathX = Math.cos(clock * 0.7 + phase[i]) * 0.6;
        const breathY = Math.sin(clock * 0.85 + phase[i] * 1.3) * 0.6;

        const tx = homeX[i] + breathX + dOffX;
        const ty = homeY[i] + breathY + dOffY;

        // Particles stay scattered & floating at load, then pull smoothly home into the name
        const k = stiffness[i] * introEase;
        let vx = velX[i] + (tx - posX[i]) * k;
        let vy = velY[i] + (ty - posY[i]) * k;

        if (ptrActive && scrollSmooth < 0.85) {
          const dx = posX[i] - ptrX;
          const dy = posY[i] - ptrY;
          const dSq = dx * dx + dy * dy;
          if (dSq < radiusSq) {
            const dist = Math.sqrt(dSq) || 0.001;
            const falloff = (1 - dist / radius) * (1 - dist / radius);
            const push = falloff * 11.5;

            // Radial push + subtle tangential swirl from cursor motion
            vx += (dx / dist) * push + ptrVX * falloff * 0.22;
            vy += (dy / dist) * push + ptrVY * falloff * 0.22;

            // Heat particles to Molten Orange when pushed
            heat[i] = Math.min(1, heat[i] + falloff * 0.35);
          }
        }

        // Smooth damping & cooling back toward Fog Silver
        vx *= 0.82;
        vy *= 0.82;
        posX[i] += vx;
        posY[i] += vy;
        velX[i] = vx;
        velY[i] = vy;

        const speed = Math.hypot(vx, vy);
        const scrollHeat = Math.min(0.95, disperse * 1.25);
        const targetH = Math.min(1, Math.max(baseHeat[i], scrollHeat, speed * 0.085));
        heat[i] += (targetH - heat[i]) * 0.09;

        // Stay visible from frame 1 (scattered across hero), fade OUT only on scroll dispersion
        alpha[i] = baseAlpha[i] * (0.65 + introEase * 0.35) * clamp(1 - disperse * 1.12, 0, 1);

        const idx2 = i * 2;
        interleavedPos[idx2] = posX[i];
        interleavedPos[idx2 + 1] = posY[i];
      }

      gl.clear(gl.COLOR_BUFFER_BIT);
      if (count > 0) {
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, interleavedPos);
        gl.bindBuffer(gl.ARRAY_BUFFER, heatBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, heat);
        gl.bindBuffer(gl.ARRAY_BUFFER, alphaBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, alpha);
        gl.drawArrays(gl.POINTS, 0, count);
      }

      rafId = requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (ptrActive) {
        ptrVX = clamp((nx - ptrX) * 0.85, -36, 36);
        ptrVY = clamp((ny - ptrY) * 0.85, -36, 36);
      }
      ptrX = nx;
      ptrY = ny;
      ptrActive = nx >= -40 && ny >= -40 && nx <= width + 40 && ny <= height + 40;
      lastPtrTime = performance.now();
    };

    const onPointerLeave = () => {
      ptrActive = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);

    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!disposed) sampleTypography();
      }, 120);
    });

    const start = () => {
      if (disposed) return;
      sampleTypography();
      ro.observe(canvas);
      rafId = requestAnimationFrame(tick);
    };

    // Wait briefly for Audiowide font to be ready so particles match exact letterforms
    const computedFamily =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--font-audiowide")
        .trim() || "Audiowide";
    const fontLoad = document.fonts?.load
      ? document.fonts.load(`400 120px ${computedFamily}`, lines.join(" "))
      : null;

    let started = false;
    const go = () => {
      if (started) return;
      started = true;
      start();
    };

    if (fontLoad) {
      fontLoad.then(go, go);
      window.setTimeout(go, 650);
    } else {
      go();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      gl.deleteBuffer(posBuf);
      gl.deleteBuffer(sizeBuf);
      gl.deleteBuffer(heatBuf);
      gl.deleteBuffer(alphaBuf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [lines]);

  if (fallback) {
    return (
      <div className={`flex flex-col justify-center items-start px-6 sm:px-10 md:px-14 ${className}`}>
        <span className="font-[family-name:var(--font-audiowide)] text-[clamp(2.9rem,8.4vw,7.2rem)] leading-[0.92] text-fog uppercase">
          {lines[0]}
        </span>
        {lines[1] && (
          <span
            className="font-[family-name:var(--font-audiowide)] text-[clamp(2.9rem,8.4vw,7.2rem)] leading-[0.92] text-transparent uppercase"
            style={{ WebkitTextStroke: "1.5px rgba(207, 212, 217, 0.78)" }}
          >
            {lines[1]}
          </span>
        )}
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block w-full h-full pointer-events-none select-none ${className}`}
    />
  );
}

export default HeroParticleField;
