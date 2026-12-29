"use client";

import React, { useEffect, useRef, useState } from "react";
import { useSound } from "@/context/SoundContext";

export interface HeroTextMask {
  width: number;
  height: number;
  data: Uint8Array;
}

export interface LiquidImpulse {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  strength?: number;
}

const BLOB_VS = `#version 300 es
layout(location=0) in vec3 a_p;
uniform vec2 u_res;
uniform float u_size;
out float v_speed;
void main() {
  vec2 clip = a_p.xy / u_res * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = u_size;
  v_speed = a_p.z;
}`;

const BLOB_FS = `#version 300 es
precision mediump float;
in float v_speed;
out vec4 o;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  float a = max(0.0, 1.0 - dot(c, c));
  a = a * a * 0.3;
  o = vec4(a * v_speed, 0.0, 0.0, a);
}`;

const QUAD_VS = `#version 300 es
out vec2 v_uv;
void main() {
  v_uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(v_uv * 2.0 - 1.0, 0.0, 1.0);
}`;

const BLUR_FS = `#version 300 es
precision mediump float;
in vec2 v_uv;
uniform sampler2D u_tex;
uniform vec2 u_step;
out vec4 o;
void main() {
  o = texture(u_tex, v_uv) * 0.227
    + (texture(u_tex, v_uv + u_step * 1.385) + texture(u_tex, v_uv - u_step * 1.385)) * 0.316
    + (texture(u_tex, v_uv + u_step * 3.231) + texture(u_tex, v_uv - u_step * 3.231)) * 0.070;
}`;

const LIQUID_FS = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_field;
uniform vec2 u_px;
uniform vec3 u_deep, u_light, u_rimColor, u_disturb;
uniform float u_time;
out vec4 o;
float field(vec2 uv) { return texture(u_field, uv).a; }
void main() {
  float f = field(v_uv);
  float aa = max(fwidth(f), 0.006);
  float body = smoothstep(0.26 - aa, 0.26 + aa, f);
  vec2 slope = vec2(
    field(v_uv + vec2(u_px.x, 0.0)) - field(v_uv - vec2(u_px.x, 0.0)),
    field(v_uv + vec2(0.0, u_px.y)) - field(v_uv - vec2(0.0, u_px.y))
  );
  float edge = 1.0 - smoothstep(0.26, 0.66, f);
  vec3 n = normalize(vec3(-slope * edge * 4.0, 0.55));

  float shadow = smoothstep(0.1, 0.5, field(v_uv + u_px * vec2(-1.5, 3.0))) * 0.38 * (1.0 - body);

  vec2 p = gl_FragCoord.xy * 0.032;
  p += vec2(sin(p.y * 0.7 + u_time * 0.75), cos(p.x * 0.6 - u_time * 0.6));
  float caustic = pow(0.5 + 0.5 * sin(p.x + sin(p.y + u_time * 0.5)), 6.0);

  vec3 ink = mix(u_deep, u_light, smoothstep(0.18, 0.92, v_uv.y) * 0.6 + n.y * 0.4);
  ink += u_light * caustic * 0.12;
  ink += u_rimColor * pow(1.0 - n.z, 1.55) * 0.65;

  vec3 h1 = normalize(vec3(-0.4, 0.7, 0.75));
  vec3 h2 = normalize(vec3(0.6, -0.35, 0.7));
  ink += vec3(1.0) * pow(max(dot(n, h1), 0.0), 48.0) * 0.78;
  ink += u_rimColor * pow(max(dot(n, h2), 0.0), 22.0) * 0.25;

  float foam = clamp(texture(u_field, v_uv).r / max(f, 0.001), 0.0, 1.0);
  ink = mix(ink, u_disturb, smoothstep(0.10, 0.70, foam) * 0.8);

  float alpha = max(body, shadow);
  vec3 col = ink * body;
  o = vec4(col, alpha);
}`;

const INK_STYLE = {
  deep: [0.34, 0.37, 0.40],
  light: [0.81, 0.83, 0.85],
  rim: [0.95, 0.96, 0.97],
  disturb: [1.0, 0.416, 0.102],
  visc: 0.018,
  spring: 0.0055,
};

interface FluidState {
  n: number;
  x: Float32Array;
  y: Float32Array;
  px: Float32Array;
  py: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  tx: Float32Array;
  ty: Float32Array;
  next: Int32Array;
  head: Int32Array;
  near: Int32Array;
  q: Float32Array;
  loose: Float32Array;
  energy: number;
  asleepKey: string;
}

function createFluid(n: number): FluidState {
  const f = () => new Float32Array(n);
  return {
    n,
    x: f(),
    y: f(),
    px: f(),
    py: f(),
    vx: f(),
    vy: f(),
    tx: f(),
    ty: f(),
    next: new Int32Array(n),
    head: new Int32Array(1),
    near: new Int32Array(64),
    q: new Float32Array(64),
    loose: f(),
    energy: 1,
    asleepKey: "",
  };
}

interface PointerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  down: boolean;
  burst: { x: number; y: number; r: number; force: number } | null;
}

function stepFluid(
  s: FluidState,
  h: number,
  width: number,
  height: number,
  pointer: PointerState,
  impulses: LiquidImpulse[],
  drainAmount: number,
  brushRadius: number
) {
  const { n, x, y, px, py, vx, vy, tx, ty, next, near, q, loose } = s;
  const cols = Math.ceil(width / h) + 1;
  const rows = Math.ceil(height / h) + 1;
  if (s.head.length !== cols * rows) s.head = new Int32Array(cols * rows);
  const head = s.head.fill(-1);
  const { visc, spring } = INK_STYLE;
  const burst = pointer.burst;
  pointer.burst = null;
  const pendingImpulses = impulses.length > 0 ? impulses.splice(0, 24) : [];
  const limit = h * 0.48;

  for (let i = 0; i < n; i++) {
    const stagger = (tx[i] / Math.max(1, width)) * 0.28 + ((i * 37) % 100) * 0.002;
    const localDrain = Math.max(0, Math.min(1, (drainAmount - stagger * 0.55) / (1 - stagger * 0.55)));

    if (localDrain > 0.02) {
      loose[i] = Math.max(loose[i], localDrain);
    } else {
      loose[i] = Math.max(0, loose[i] - 0.022);
    }

    const hold = (1 - loose[i]) * (1 - loose[i]);
    const pull = spring * (drainAmount < 0.08 ? 3.2 : 2.35) * hold;
    vx[i] += (tx[i] - x[i]) * pull;
    vy[i] += (ty[i] - y[i]) * pull + 0.34 * loose[i];

    const dx = x[i] - pointer.x;
    const dy = y[i] - pointer.y;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    if (d < brushRadius) {
      const push = 1 - d / brushRadius;
      const moved = Math.abs(pointer.vx) + Math.abs(pointer.vy);
      if (moved > 0.8) {
        loose[i] = Math.max(loose[i], Math.min(0.95, moved * push * 0.18));
      }
      vx[i] += (dx / d) * push * 1.1 + pointer.vx * push * 0.2;
      vy[i] += (dy / d) * push * 1.1 + pointer.vy * push * 0.2;
    }

    // External impulses from raindrops, swinging ID card lanyard, etc.
    for (let k = 0; k < pendingImpulses.length; k++) {
      const imp = pendingImpulses[k];
      const ix = x[i] - imp.x;
      const iy = y[i] - imp.y;
      const idSq = ix * ix + iy * iy;
      if (idSq < imp.radius * imp.radius) {
        const id = Math.sqrt(idSq) || 1;
        const falloff = 1 - id / imp.radius;
        const str = imp.strength ?? 1;
        loose[i] = Math.max(loose[i], Math.min(0.95, falloff * 0.65 * str));
        vx[i] += ((ix / id) * 1.65 * str + imp.vx * 0.26) * falloff;
        vy[i] += ((iy / id) * 1.65 * str + imp.vy * 0.26) * falloff;
      }
    }

    if (burst) {
      const bx = x[i] - burst.x;
      const by = y[i] - burst.y;
      const bd = Math.sqrt(bx * bx + by * by) || 1;
      if (bd < burst.r) {
        const force = (1 - bd / burst.r) * burst.force * 1.35;
        loose[i] = Math.max(loose[i], 0.9);
        vx[i] += (bx / bd) * force + (Math.random() - 0.5) * force;
        vy[i] += (by / bd) * force + (Math.random() - 0.5) * force;
      }
    }

    const speed = Math.sqrt(vx[i] * vx[i] + vy[i] * vy[i]);
    if (speed > limit) {
      vx[i] *= limit / speed;
      vy[i] *= limit / speed;
    }
    px[i] = x[i];
    py[i] = y[i];
    x[i] += vx[i];
    y[i] += vy[i];
  }

  const cx = (i: number) => Math.min(cols - 1, Math.max(0, (x[i] / h) | 0));
  const cy = (i: number) => Math.min(rows - 1, Math.max(0, (y[i] / h) | 0));
  for (let i = 0; i < n; i++) {
    const cell = cy(i) * cols + cx(i);
    next[i] = head[cell];
    head[cell] = i;
  }

  for (let i = 0; i < n; i++) {
    let found = 0;
    let density = 0;
    let nearDensity = 0;
    const gx = cx(i);
    const gy = cy(i);
    for (let r = Math.max(0, gy - 1); r <= Math.min(rows - 1, gy + 1); r++) {
      for (let c = Math.max(0, gx - 1); c <= Math.min(cols - 1, gx + 1); c++) {
        for (let j = head[r * cols + c]; j !== -1; j = next[j]) {
          if (j === i || found === 64) continue;
          const dx = x[j] - x[i];
          const dy = y[j] - y[i];
          const d2 = dx * dx + dy * dy;
          if (d2 >= h * h) continue;
          const k = 1 - Math.sqrt(d2) / h;
          near[found] = j;
          q[found++] = k;
          density += k * k;
          nearDensity += k * k * k;
        }
      }
    }
    const pressure = 0.045 * (density - 2.5);
    const nearPressure = 0.09 * nearDensity;
    for (let m = 0; m < found; m++) {
      const j = near[m];
      const k = q[m];
      const dx = x[j] - x[i];
      const dy = y[j] - y[i];
      const d = Math.sqrt(dx * dx + dy * dy) || 0.001;
      const move = (h * (pressure * k + nearPressure * k * k) * 0.5) / d;
      x[j] += dx * move;
      y[j] += dy * move;
      x[i] -= dx * move;
      y[i] -= dy * move;
      const ax = (vx[j] - vx[i]) * k * visc * 1.5;
      const ay = (vy[j] - vy[i]) * k * visc * 1.5;
      vx[i] += ax;
      vy[i] += ay;
      vx[j] -= ax;
      vy[j] -= ay;
    }
  }

  let energy = 0;
  for (let i = 0; i < n; i++) {
    vx[i] = (x[i] - px[i]) * 0.965;
    vy[i] = (y[i] - py[i]) * 0.965;
    if (x[i] < 4 || x[i] > width - 4) {
      x[i] = x[i] < 4 ? 4 : width - 4;
      vx[i] *= -0.3;
      vy[i] *= 0.9;
    }
    if (y[i] < 4 || y[i] > height - 4) {
      y[i] = y[i] < 4 ? 4 : height - 4;
      vy[i] *= -0.25;
      vx[i] *= 0.9;
    }
    energy += vx[i] * vx[i] + vy[i] * vy[i] + loose[i] * 0.5;
  }
  s.energy = energy / n;
}

function sampleText(
  s: FluidState,
  lines: string[],
  width: number,
  height: number,
  fontFamily: string,
  align: "left" | "center",
  maxWidthFrac: number,
  yCenterFrac: number
): { spacing: number; mask: HeroTextMask } {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    return { spacing: 4, mask: { width, height, data: new Uint8Array(width * height) } };
  }

  const isMobile = width < 768;
  const targetW = width * (isMobile ? 0.9 : maxWidthFrac);
  let size = lines.length > 1 ? (isMobile ? 84 : 185) : Math.min(height * 0.56, isMobile ? 96 : 195);
  ctx.font = `400 ${size}px ${fontFamily}`;
  const longest = lines.reduce((a, b) => (ctx.measureText(a).width > ctx.measureText(b).width ? a : b));
  const measured = Math.max(1, ctx.measureText(longest).width);
  size = Math.min(size, (size * targetW) / measured);

  ctx.font = `400 ${size}px ${fontFamily}`;
  ctx.textAlign = align === "left" && !isMobile ? "left" : "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";

  const drawX = align === "left" && !isMobile ? Math.max(40, width * 0.05) : width / 2;
  const lineH = size * 0.98;
  const totalH = lineH * lines.length;
  const firstY = height * yCenterFrac - totalH / 2 + lineH / 2;

  lines.forEach((line, idx) => {
    ctx.fillText(line, drawX, firstY + idx * lineH);
  });

  const data = ctx.getImageData(0, 0, width, height).data;
  const points: number[] = [];
  const solid = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (data[idx * 4 + 3] > 128) {
        points.push(idx);
        solid[idx] = 1;
      }
    }
  }

  for (let i = 0; i < s.n; i++) {
    const p = points.length ? points[Math.floor(((i + 0.5) * points.length) / s.n)] : 0;
    s.tx[i] = p % width;
    s.ty[i] = Math.floor(p / width);
  }

  return {
    spacing: Math.max(2, Math.sqrt(Math.max(1, points.length) / s.n)),
    mask: { width, height, data: solid },
  };
}

function createProgram(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const program = gl.createProgram();
  if (!program) throw new Error("Failed to create WebGL2 program");
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("Failed to create shader");
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || "Shader link failed");
  }
  return program;
}

export interface LiquidParticleNameProps {
  text?: string;
  lines?: string[];
  mode: "drain" | "gather";
  align?: "left" | "center";
  maxWidthFrac?: number;
  yCenterFrac?: number;
  count?: number;
  brushRadius?: number;
  className?: string;
  impulseQueueRef?: React.MutableRefObject<LiquidImpulse[]>;
  onMaskReady?: (mask: HeroTextMask | null) => void;
}

export function LiquidParticleName({
  text,
  lines,
  mode,
  align = "left",
  maxWidthFrac = 0.64,
  yCenterFrac = 0.48,
  count = 2200,
  brushRadius = 40,
  className = "",
  impulseQueueRef,
  onMaskReady,
}: LiquidParticleNameProps) {
  const resolvedLines = lines && lines.length > 0 ? lines : [text || "VISHVJEET"];
  const linesKey = resolvedLines.join("\n");

  const { playSound } = useSound();
  const playSoundRef = useRef(playSound);
  playSoundRef.current = playSound;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onMaskReadyRef = useRef(onMaskReady);
  onMaskReadyRef.current = onMaskReady;
  const fallbackImpulsesRef = useRef<LiquidImpulse[]>([]);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setFallback(true);
      return;
    }

    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = canvas.getContext("webgl2", {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
      });
    } catch {
      gl = null;
    }

    if (!gl) {
      setFallback(true);
      return;
    }

    let blob: WebGLProgram;
    let liquid: WebGLProgram;
    let blur: WebGLProgram;
    try {
      blob = createProgram(gl, BLOB_VS, BLOB_FS);
      liquid = createProgram(gl, QUAD_VS, LIQUID_FS);
      blur = createProgram(gl, QUAD_VS, BLUR_FS);
    } catch {
      setFallback(true);
      return;
    }

    const at = (p: WebGLProgram, n: string) => gl!.getUniformLocation(p, n);
    const u = {
      res: at(blob, "u_res"),
      size: at(blob, "u_size"),
      px: at(liquid, "u_px"),
      step: at(blur, "u_step"),
      time: at(liquid, "u_time"),
      deep: at(liquid, "u_deep"),
      light: at(liquid, "u_light"),
      rim: at(liquid, "u_rimColor"),
      disturb: at(liquid, "u_disturb"),
    };

    const fluid = createFluid(count);
    const points = new Float32Array(count * 3);
    const buffer = gl.createBuffer();
    const vao = gl.createVertexArray();
    const quad = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, points.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    const fbo = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const soft = [0, 1].map(() => {
      const t = gl!.createTexture();
      gl!.bindTexture(gl!.TEXTURE_2D, t);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
      return { tex: t, fbo: gl!.createFramebuffer() };
    });

    let halfW = 1;
    let halfH = 1;
    let width = 1;
    let height = 1;
    let dpr = 1;
    let spacing = 4;
    let seeded = false;
    let disposed = false;
    let visible = true;
    let frame = 0;
    let last = performance.now();
    let owed = 0;
    let drainSmooth = mode === "gather" ? 1 : 0;
    let lastStirSound = 0;

    const pointer: PointerState = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      down: false,
      burst: null,
    };

    const activeLines = linesKey.split("\n");

    const getFontFamily = () => {
      const computed =
        getComputedStyle(document.documentElement)
          .getPropertyValue("--font-audiowide")
          .trim() || "Audiowide";
      return `${computed}, Audiowide, system-ui, sans-serif`;
    };

    const retarget = () => {
      const res = sampleText(
        fluid,
        activeLines,
        width,
        height,
        getFontFamily(),
        align,
        maxWidthFrac,
        yCenterFrac
      );
      spacing = res.spacing;
      onMaskReadyRef.current?.(res.mask);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl!.bindTexture(gl!.TEXTURE_2D, tex);
      gl!.texImage2D(
        gl!.TEXTURE_2D,
        0,
        gl!.RGBA,
        canvas.width,
        canvas.height,
        0,
        gl!.RGBA,
        gl!.UNSIGNED_BYTE,
        null
      );
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, fbo);
      gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, tex, 0);
      halfW = Math.max(1, canvas.width >> 1);
      halfH = Math.max(1, canvas.height >> 1);
      soft.forEach((layer) => {
        gl!.bindTexture(gl!.TEXTURE_2D, layer.tex);
        gl!.texImage2D(
          gl!.TEXTURE_2D,
          0,
          gl!.RGBA,
          halfW,
          halfH,
          0,
          gl!.RGBA,
          gl!.UNSIGNED_BYTE,
          null
        );
        gl!.bindFramebuffer(gl!.FRAMEBUFFER, layer.fbo);
        gl!.framebufferTexture2D(
          gl!.FRAMEBUFFER,
          gl!.COLOR_ATTACHMENT0,
          gl!.TEXTURE_2D,
          layer.tex,
          0
        );
      });
      retarget();
      if (!seeded) {
        if (mode === "gather") {
          for (let i = 0; i < count; i++) {
            fluid.x[i] = width * (0.15 + Math.random() * 0.7);
            fluid.y[i] = height - 8 - Math.random() * 34;
            fluid.loose[i] = 1;
          }
        } else {
          fluid.x.set(fluid.tx);
          fluid.y.set(fluid.ty);
        }
        seeded = true;
      }
    };

    const observer = new ResizeObserver(() => {
      if (!disposed) resize();
    });

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (pointer.x > -999) {
        pointer.vx = Math.max(-20, Math.min(20, x - pointer.x));
        pointer.vy = Math.max(-20, Math.min(20, y - pointer.y));
      }
      pointer.x = x;
      pointer.y = y;

      const speed = Math.abs(pointer.vx) + Math.abs(pointer.vy);
      const now = performance.now();
      if (speed > 14 && now - lastStirSound > 240) {
        lastStirSound = now;
        playSoundRef.current("drop");
      }
    };
    const onDown = (e: PointerEvent) => {
      onMove(e);
      if (e.pointerType === "mouse") {
        pointer.down = true;
        pointer.burst = { x: pointer.x, y: pointer.y, r: brushRadius * 3.1, force: 7.2 };
        playSoundRef.current("drop");
      }
    };
    const onUp = () => {
      pointer.down = false;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
      pointer.down = false;
    };

    canvas.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("pointerdown", onDown, { passive: true });
    canvas.addEventListener("pointerup", onUp, { passive: true });
    canvas.addEventListener("pointerleave", onLeave, { passive: true });
    canvas.addEventListener("pointercancel", onLeave, { passive: true });

    const watcher = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    watcher.observe(canvas);

    const computeScrollDrain = () => {
      const rect = canvas.getBoundingClientRect();
      if (mode === "drain") {
        return Math.max(0, Math.min(1, -rect.top / Math.max(1, window.innerHeight * 0.62)));
      }
      const entryProgress = Math.max(
        0,
        Math.min(1, (window.innerHeight - rect.top) / Math.max(1, rect.height * 1.15))
      );
      return 1 - entryProgress;
    };

    const render = (now: number) => {
      if (disposed) return;
      if (!visible) {
        last = now;
        frame = requestAnimationFrame(render);
        return;
      }

      const targetDrain = computeScrollDrain();
      drainSmooth += (targetDrain - drainSmooth) * 0.14;

      const queue = impulseQueueRef?.current ?? fallbackImpulsesRef.current;

      owed = Math.min(owed + (now - last), 50);
      last = now;
      const h = spacing * 2.2;
      const asleepKey = `${linesKey}-${width}-${drainSmooth.toFixed(2)}`;

      while (owed >= 1000 / 60) {
        const calm =
          fluid.energy < 0.002 &&
          fluid.asleepKey === asleepKey &&
          drainSmooth < 0.01 &&
          !pointer.burst &&
          queue.length === 0 &&
          pointer.x < -999;
        fluid.asleepKey = asleepKey;
        if (!calm) {
          stepFluid(fluid, h, width, height, pointer, queue, drainSmooth, brushRadius);
        }
        owed -= 1000 / 60;
      }
      pointer.vx *= 0.8;
      pointer.vy *= 0.8;

      for (let i = 0; i < count; i++) {
        points[i * 3] = fluid.x[i];
        points[i * 3 + 1] = fluid.y[i];
        points[i * 3 + 2] = Math.min(
          1,
          Math.sqrt(fluid.vx[i] * fluid.vx[i] + fluid.vy[i] * fluid.vy[i]) / (h * 0.22)
        );
      }

      gl!.bindFramebuffer(gl!.FRAMEBUFFER, fbo);
      gl!.viewport(0, 0, canvas.width, canvas.height);
      gl!.clearColor(0, 0, 0, 0);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.enable(gl!.BLEND);
      gl!.blendFunc(gl!.ONE, gl!.ONE);
      gl!.useProgram(blob);
      gl!.uniform2f(u.res, width, height);
      gl!.uniform1f(u.size, spacing * 3.25 * dpr);
      gl!.bindVertexArray(vao);
      gl!.bindBuffer(gl!.ARRAY_BUFFER, buffer);
      gl!.bufferSubData(gl!.ARRAY_BUFFER, 0, points);
      gl!.drawArrays(gl!.POINTS, 0, count);
      gl!.disable(gl!.BLEND);

      gl!.bindVertexArray(quad);
      gl!.useProgram(blur);
      gl!.viewport(0, 0, halfW, halfH);
      let source: WebGLTexture | null = tex;
      for (let pass = 0; pass < 2; pass++) {
        const out = soft[pass % 2];
        gl!.bindFramebuffer(gl!.FRAMEBUFFER, out.fbo);
        gl!.bindTexture(gl!.TEXTURE_2D, source);
        const reach = spacing * 0.45;
        gl!.uniform2f(u.step, pass % 2 ? 0 : reach / width, pass % 2 ? reach / height : 0);
        gl!.drawArrays(gl!.TRIANGLES, 0, 3);
        source = out.tex;
      }

      gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
      gl!.viewport(0, 0, canvas.width, canvas.height);
      gl!.clearColor(0, 0, 0, 0);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.useProgram(liquid);
      gl!.uniform2f(u.px, (spacing * 0.8) / width, (spacing * 0.8) / height);
      gl!.uniform1f(u.time, now / 1000);
      gl!.uniform3fv(u.deep, INK_STYLE.deep);
      gl!.uniform3fv(u.light, INK_STYLE.light);
      gl!.uniform3fv(u.rim, INK_STYLE.rim);
      gl!.uniform3fv(u.disturb, INK_STYLE.disturb);
      gl!.bindTexture(gl!.TEXTURE_2D, source);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);

      frame = requestAnimationFrame(render);
    };

    const start = () => {
      if (disposed) return;
      resize();
      observer.observe(canvas);
      frame = requestAnimationFrame(render);
    };

    const fontLoad = document.fonts?.load
      ? document.fonts.load(`400 120px ${getFontFamily()}`, activeLines.join(" "))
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
      cancelAnimationFrame(frame);
      observer.disconnect();
      watcher.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointercancel", onLeave);
      gl!.deleteBuffer(buffer);
      gl!.deleteVertexArray(vao);
      gl!.deleteVertexArray(quad);
      gl!.deleteTexture(tex);
      gl!.deleteFramebuffer(fbo);
      gl!.deleteProgram(blob);
      gl!.deleteProgram(liquid);
      gl!.deleteProgram(blur);
      soft.forEach((l) => {
        gl!.deleteTexture(l.tex);
        gl!.deleteFramebuffer(l.fbo);
      });
    };
  }, [linesKey, mode, align, maxWidthFrac, yCenterFrac, count, brushRadius, impulseQueueRef]);

  if (fallback) {
    return (
      <div
        className={`flex flex-col justify-center ${
          align === "left" ? "items-start px-6 sm:px-10 md:px-14" : "items-center"
        } w-full h-full ${className}`}
      >
        {resolvedLines.map((line) => (
          <span
            key={line}
            className="font-[family-name:var(--font-audiowide)] text-[clamp(2.8rem,8.4vw,6.8rem)] leading-[0.95] tracking-tight text-fog uppercase select-none"
          >
            {line}
          </span>
        ))}
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={resolvedLines.join(" ")}
      style={{ touchAction: "pan-y" }}
      className={`block w-full h-full cursor-crosshair select-none ${className}`}
    />
  );
}

export default LiquidParticleName;
