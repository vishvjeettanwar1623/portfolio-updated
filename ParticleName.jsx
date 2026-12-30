import { useEffect, useRef, useState } from "react";

// Each particle is drawn as a soft blob. Overlapping blobs add up to a "field".
const BLOB_VS = `#version 300 es
layout(location=0) in vec3 a_p;          // x, y, speed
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
  o = vec4(a * v_speed, 0.0, 0.0, a);    // red = foam, alpha = field
}`;

const QUAD_VS = `#version 300 es
out vec2 v_uv;
void main() {
  v_uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(v_uv * 2.0 - 1.0, 0.0, 1.0);
}`;

// Smooths the field so single particles no longer show as grain.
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

// Shades the field as a glossy liquid with a rounded edge and a soft shadow.
const LIQUID_FS = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_field;
uniform vec2 u_px;
uniform vec3 u_deep, u_light, u_rimColor;
uniform float u_time;
out vec4 o;
float field(vec2 uv) { return texture(u_field, uv).a; }
void main() {
  float f = field(v_uv);
  float aa = max(fwidth(f), 0.005);
  float body = smoothstep(0.26 - aa, 0.26 + aa, f);
  vec2 slope = vec2(field(v_uv + vec2(u_px.x, 0.0)) - field(v_uv - vec2(u_px.x, 0.0)),
                    field(v_uv + vec2(0.0, u_px.y)) - field(v_uv - vec2(0.0, u_px.y)));
  float edge = 1.0 - smoothstep(0.26, 0.66, f);         // 1 at the rim, 0 inside
  vec3 n = normalize(vec3(-slope * edge * 4.0, 0.55));  // flat middle, rounded sides

  vec2 c = v_uv - 0.5;
  vec3 bg = mix(vec3(0.055, 0.075, 0.105), vec3(0.008, 0.01, 0.018), smoothstep(0.0, 0.75, length(c)));
  float shadow = smoothstep(0.1, 0.5, field(v_uv + u_px * vec2(-1.5, 3.0)));
  bg *= 1.0 - shadow * 0.55;
  bg += u_light * smoothstep(0.02, 0.26, f) * 0.12;     // faint colour spill

  // Slow ripples of light moving through the liquid.
  vec2 p = gl_FragCoord.xy * 0.035;
  p += vec2(sin(p.y * 0.7 + u_time), cos(p.x * 0.6 - u_time * 0.8));
  float caustic = pow(0.5 + 0.5 * sin(p.x + sin(p.y + u_time * 0.6)), 6.0);

  vec3 water = mix(u_deep, u_light, smoothstep(0.15, 0.95, v_uv.y) * 0.65 + n.y * 0.35);
  water += u_light * caustic * 0.16;
  water += u_rimColor * pow(1.0 - n.z, 1.6) * 0.75;
  vec3 h1 = normalize(vec3(-0.4, 0.7, 0.75));
  vec3 h2 = normalize(vec3(0.6, -0.35, 0.7));
  water += vec3(1.0) * pow(max(dot(n, h1), 0.0), 50.0) * 0.9;
  water += u_rimColor * pow(max(dot(n, h2), 0.0), 24.0) * 0.35;
  float foam = clamp(texture(u_field, v_uv).r / max(f, 0.001), 0.0, 1.0);
  water = mix(water, vec3(0.93, 0.97, 1.0), foam * 0.35);

  o = vec4(mix(bg, water, body), 1.0);
}`;

// Each liquid has its own colors and behaviour.
const LIQUIDS = {
  Water: { deep: [0.01, 0.2, 0.36], light: [0.2, 0.72, 0.85], rim: [0.45, 0.85, 0.95], visc: 0.01, spring: 0.004, accent: "#4fd1e8" },
  Lava: { deep: [0.45, 0.04, 0.01], light: [1.0, 0.5, 0.05], rim: [1.0, 0.75, 0.2], visc: 0.04, spring: 0.003, accent: "#ff8a2a" },
  Mercury: { deep: [0.1, 0.11, 0.13], light: [0.68, 0.72, 0.78], rim: [1.0, 1.0, 1.0], visc: 0.005, spring: 0.006, accent: "#c9d1dc" },
  Slime: { deep: [0.03, 0.24, 0.05], light: [0.5, 0.92, 0.15], rim: [0.8, 1.0, 0.4], visc: 0.09, spring: 0.002, accent: "#9cef3c" },
};

/* --- Fluid solver (double density relaxation) --- */
function createFluid(n) {
  const f = () => new Float32Array(n);
  return { n, x: f(), y: f(), px: f(), py: f(), vx: f(), vy: f(), tx: f(), ty: f(),
    next: new Int32Array(n), head: new Int32Array(1), near: new Int32Array(64),
    q: new Float32Array(64), loose: f(), energy: 0 };
}

function stepFluid(s, h, width, height, pointer, opt) {
  const { n, x, y, px, py, vx, vy, tx, ty, next, near, q, loose } = s;
  const cols = Math.ceil(width / h) + 1;
  const rows = Math.ceil(height / h) + 1;
  if (s.head.length !== cols * rows) s.head = new Int32Array(cols * rows);
  const head = s.head.fill(-1);
  const radius = opt.radius;
  const { visc, spring } = LIQUIDS[opt.liquid];
  const burst = pointer.burst;
  pointer.burst = null;
  const limit = h * 0.45;

  for (let i = 0; i < n; i++) {
    // Disturbed water comes "loose": it falls freely, then slowly finds home.
    if (opt.drain) loose[i] = 1;
    else loose[i] = Math.max(0, loose[i] - 0.012);
    const hold = (1 - loose[i]) * (1 - loose[i]);
    vx[i] += (tx[i] - x[i]) * spring * 2.25 * hold;
    vy[i] += (ty[i] - y[i]) * spring * 2.25 * hold + 0.25 * loose[i];
    const dx = x[i] - pointer.x, dy = y[i] - pointer.y;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    if (opt.tool === "Grab" && pointer.down) {
      if (d < radius * 2) {                            // drag a blob around
        loose[i] = 0.8;
        vx[i] += (-dx * 0.06 - vx[i] * 0.22);
        vy[i] += (-dy * 0.06 - vy[i] * 0.22);
      }
    } else if (opt.tool === "Stir" && d < radius) {
      const push = 1 - d / radius;
      const moved = Math.abs(pointer.vx) + Math.abs(pointer.vy);
      if (moved > 1) loose[i] = Math.max(loose[i], Math.min(1, moved * push * 0.2));
      vx[i] += (dx / d) * push * 1.0 + pointer.vx * push * 0.18;
      vy[i] += (dy / d) * push * 1.0 + pointer.vy * push * 0.18;
    }
    if (burst) {
      const bx = x[i] - burst.x, by = y[i] - burst.y;
      const bd = Math.sqrt(bx * bx + by * by) || 1;
      if (bd < burst.r) {
        const force = (1 - bd / burst.r) * burst.force * 1.4;
        loose[i] = 1;
        vx[i] += (bx / bd) * force + (Math.random() - 0.5) * force;
        vy[i] += (by / bd) * force + (Math.random() - 0.5) * force;
      }
    }
    const speed = Math.sqrt(vx[i] * vx[i] + vy[i] * vy[i]);
    if (speed > limit) { vx[i] *= limit / speed; vy[i] *= limit / speed; }
    px[i] = x[i];
    py[i] = y[i];
    x[i] += vx[i];
    y[i] += vy[i];
  }

  const cx = (i) => Math.min(cols - 1, Math.max(0, (x[i] / h) | 0));
  const cy = (i) => Math.min(rows - 1, Math.max(0, (y[i] / h) | 0));
  for (let i = 0; i < n; i++) {
    const cell = cy(i) * cols + cx(i);
    next[i] = head[cell];
    head[cell] = i;
  }

  for (let i = 0; i < n; i++) {
    let found = 0, density = 0, nearDensity = 0;
    const gx = cx(i), gy = cy(i);
    for (let r = Math.max(0, gy - 1); r <= Math.min(rows - 1, gy + 1); r++) {
      for (let c = Math.max(0, gx - 1); c <= Math.min(cols - 1, gx + 1); c++) {
        for (let j = head[r * cols + c]; j !== -1; j = next[j]) {
          if (j === i || found === 64) continue;
          const dx = x[j] - x[i], dy = y[j] - y[i];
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
    const pressure = 0.045 * (density - 2.5);          // below rest = surface tension
    const nearPressure = 0.09 * nearDensity;           // stops clumping
    for (let m = 0; m < found; m++) {
      const j = near[m], k = q[m];
      const dx = x[j] - x[i], dy = y[j] - y[i];
      const d = Math.sqrt(dx * dx + dy * dy) || 0.001;
      const move = (h * (pressure * k + nearPressure * k * k) * 0.5) / d;
      x[j] += dx * move; y[j] += dy * move;
      x[i] -= dx * move; y[i] -= dy * move;
      // viscosity: neighbours drag each other along
      const ax = (vx[j] - vx[i]) * k * visc * 1.5, ay = (vy[j] - vy[i]) * k * visc * 1.5;
      vx[i] += ax; vy[i] += ay;
      vx[j] -= ax; vy[j] -= ay;
    }
  }

  let energy = 0;
  for (let i = 0; i < n; i++) {
    vx[i] = (x[i] - px[i]) * 0.97;
    vy[i] = (y[i] - py[i]) * 0.97;
    // Walls: a small bounce, plus friction along the surface.
    if (x[i] < 4 || x[i] > width - 4) {
      x[i] = x[i] < 4 ? 4 : width - 4;
      vx[i] *= -0.3; vy[i] *= 0.9;
    }
    if (y[i] < 4 || y[i] > height - 4) {
      y[i] = y[i] < 4 ? 4 : height - 4;
      vy[i] *= -0.3; vx[i] *= 0.9;
    }
    energy += vx[i] * vx[i] + vy[i] * vy[i] + loose[i];
  }
  s.energy = energy / n;                               // used to put the solver to sleep
}

// Fill the letters with evenly spread targets. Returns the particle spacing.
function sampleText(s, text, width, height, fontFamily) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  let size = height * 0.55;
  ctx.font = `900 ${size}px ${fontFamily}`;
  size *= Math.min(1, (width * 0.86) / ctx.measureText(text).width);
  ctx.font = `900 ${size}px ${fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, width / 2, height / 2);

  const data = ctx.getImageData(0, 0, width, height).data;
  const points = [];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (data[(y * width + x) * 4 + 3] > 128) points.push(y * width + x);

  for (let i = 0; i < s.n; i++) {
    const p = points.length ? points[Math.floor((i + 0.5) * points.length / s.n)] : 0;
    s.tx[i] = p % width;
    s.ty[i] = Math.floor(p / width);
  }
  return Math.max(2, Math.sqrt(points.length / s.n));
}

function createProgram(gl, vs, fs) {
  const program = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program));
  }
  return program;
}

export default function ParticleName({
  initialName = "Your Name",
  count = 2200,
  fontFamily = "system-ui, sans-serif",
}) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState("");
  const [options, setOptions] = useState({ liquid: "Water", tool: "Stir", drain: false, radius: 34 });
  const settings = useRef(options);
  settings.current = options;
  const pointerRef = useRef(null);
  const ringRef = useRef(null);
  const set = (key, value) => setOptions((o) => ({ ...o, [key]: value }));
  const canvasRef = useRef(null);
  const retargetRef = useRef(() => {});
  const textRef = useRef(initialName);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas.getContext("webgl2", { antialias: false });
    if (!gl) {
      setError("This browser can’t run WebGL2, so the liquid can’t be drawn.");
      return;
    }

    const blob = createProgram(gl, BLOB_VS, BLOB_FS);
    const liquid = createProgram(gl, QUAD_VS, LIQUID_FS);
    const blur = createProgram(gl, QUAD_VS, BLUR_FS);
    const at = (p, n) => gl.getUniformLocation(p, n);
    const u = {
      res: at(blob, "u_res"), size: at(blob, "u_size"),
      px: at(liquid, "u_px"), step: at(blur, "u_step"), time: at(liquid, "u_time"), deep: at(liquid, "u_deep"),
      light: at(liquid, "u_light"), rim: at(liquid, "u_rimColor"),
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
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return { tex: t, fbo: gl.createFramebuffer() };
    });
    let halfW = 1, halfH = 1;

    let width = 1, height = 1, dpr = 1, spacing = 4;
    let seeded = false;
    const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, down: false, burst: null };
    pointerRef.current = pointer;
    const ring = ringRef.current;

    const retarget = () => {
      spacing = sampleText(fluid, textRef.current.trim() || "Your Name", width, height, fontFamily);
    };
    retargetRef.current = retarget;

    const observer = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      halfW = Math.max(1, canvas.width >> 1);
      halfH = Math.max(1, canvas.height >> 1);
      soft.forEach((layer) => {
        gl.bindTexture(gl.TEXTURE_2D, layer.tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, halfW, halfH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, layer.fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, layer.tex, 0);
      });
      retarget();
      if (!seeded) {
        fluid.x.set(fluid.tx);
        fluid.y.set(fluid.ty);
        seeded = true;
      }
    });
    observer.observe(canvas);

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left, y = e.clientY - rect.top;
      if (pointer.x > -999) {
        pointer.vx = Math.max(-20, Math.min(20, x - pointer.x));
        pointer.vy = Math.max(-20, Math.min(20, y - pointer.y));
      }
      pointer.x = x;
      pointer.y = y;
      const r = settings.current.radius;
      ring.style.opacity = 1;
      ring.style.width = ring.style.height = `${r * 2}px`;
      ring.style.transform = `translate(${x - r}px, ${y - r}px)`;
    };
    const onDown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      onMove(e);
      pointer.down = true;
      if (settings.current.tool === "Stir") {
        pointer.burst = { x: pointer.x, y: pointer.y, r: settings.current.radius * 3, force: 6 };
      }
    };
    const onUp = () => { pointer.down = false; };
    const onLeave = () => {
      pointer.x = pointer.y = -9999;
      pointer.down = false;
      ring.style.opacity = 0;
    };
    const events = { pointermove: onMove, pointerdown: onDown, pointerup: onUp,
      pointerleave: onLeave, pointercancel: onLeave };
    Object.entries(events).forEach(([k, fn]) => canvas.addEventListener(k, fn));

    let visible = true;
    const watcher = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    watcher.observe(canvas);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame, last = performance.now(), owed = 0;

    const render = (now) => {
      if (!visible) { last = now; frame = requestAnimationFrame(render); return; }
      // Fixed timestep, so the liquid behaves the same on any screen.
      owed = Math.min(owed + now - last, 50);
      last = now;
      const h = spacing * 2.2;
      while (owed >= 1000 / 60) {
        const opt = settings.current;
        const calm = fluid.energy < 0.002 && fluid.asleepFor === textRef.current + width + opt.liquid
          && !opt.drain && !pointer.burst && pointer.x < -999;
        fluid.asleepFor = textRef.current + width + opt.liquid;
        if (!reduced.matches && !calm) stepFluid(fluid, h, width, height, pointer, settings.current);
        owed -= 1000 / 60;
      }
      pointer.vx *= 0.8;
      pointer.vy *= 0.8;

      for (let i = 0; i < count; i++) {
        points[i * 3] = reduced.matches ? fluid.tx[i] : fluid.x[i];
        points[i * 3 + 1] = reduced.matches ? fluid.ty[i] : fluid.y[i];
        points[i * 3 + 2] = reduced.matches ? 0 : Math.min(1, Math.sqrt(fluid.vx[i] * fluid.vx[i] + fluid.vy[i] * fluid.vy[i]) / (h * 0.25));
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(blob);
      gl.uniform2f(u.res, width, height);
      gl.uniform1f(u.size, spacing * 3.2 * dpr);
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, points);
      gl.drawArrays(gl.POINTS, 0, count);
      gl.disable(gl.BLEND);

      gl.bindVertexArray(quad);
      gl.useProgram(blur);
      gl.viewport(0, 0, halfW, halfH);
      let source = tex;
      for (let pass = 0; pass < 2; pass++) {           // sideways, then down
        const out = soft[pass % 2];
        gl.bindFramebuffer(gl.FRAMEBUFFER, out.fbo);
        gl.bindTexture(gl.TEXTURE_2D, source);
        const reach = spacing * 0.45;
        gl.uniform2f(u.step, pass % 2 ? 0 : reach / width, pass % 2 ? reach / height : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        source = out.tex;
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(liquid);
      gl.uniform2f(u.px, (spacing * 0.8) / width, (spacing * 0.8) / height);
      gl.uniform1f(u.time, reduced.matches ? 0 : now / 1000);
      const look = LIQUIDS[settings.current.liquid];
      gl.uniform3fv(u.deep, look.deep);
      gl.uniform3fv(u.light, look.light);
      gl.uniform3fv(u.rim, look.rim);
      gl.bindTexture(gl.TEXTURE_2D, source);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      watcher.disconnect();
      Object.entries(events).forEach(([k, fn]) => canvas.removeEventListener(k, fn));
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      gl.deleteVertexArray(quad);
      gl.deleteTexture(tex);
      gl.deleteFramebuffer(fbo);
      gl.deleteProgram(blob);
      gl.deleteProgram(liquid);
      gl.deleteProgram(blur);
      soft.forEach((l) => { gl.deleteTexture(l.tex); gl.deleteFramebuffer(l.fbo); });
      retargetRef.current = () => {};
    };
  }, [count, fontFamily]);

  useEffect(() => {
    textRef.current = name;
    retargetRef.current();
  }, [name]);

  const accent = LIQUIDS[options.liquid].accent;
  const chip = (label, active, onClick) => (
    <button
      key={label}
      type="button"
      aria-pressed={active}
      onClick={onClick}
      style={{
        padding: "9px 14px", borderRadius: 999, border: "none", cursor: "pointer", font: "600 13px system-ui",
        background: active ? accent : "rgba(255,255,255,0.07)", color: active ? "#05080d" : "#dbe4ee",
      }}
    >
      {label}
    </button>
  );
  const group = { display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6 };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%", height: "100dvh", minHeight: 520,
      padding: 16, boxSizing: "border-box", background: "#05080d", color: "#edf3f8", fontFamily }}>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={24}
        placeholder="Type your name"
        aria-label="Your name"
        style={{ alignSelf: "center", width: "min(100%, 420px)", padding: "8px 4px", textAlign: "center",
          font: "700 24px system-ui", color: "inherit", background: "transparent",
          border: "none", borderBottom: `2px solid ${accent}` }}
      />
      {error && <p role="alert">{error}</p>}
      <div style={{ position: "relative", flex: 1, minHeight: 0, borderRadius: 20, overflow: "hidden" }}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={name || "Your Name"}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", touchAction: "none", cursor: "crosshair" }}
        />
        <div ref={ringRef} style={{ position: "absolute", top: 0, left: 0, opacity: 0, pointerEvents: "none",
          borderRadius: "50%", border: `1.5px solid ${accent}` }} />
      </div>
      <div style={{ ...group, gap: 18, alignItems: "center" }}>
        <div style={group}>
          {Object.keys(LIQUIDS).map((k) => chip(k, options.liquid === k, () => set("liquid", k)))}
        </div>
        <div style={group}>
          {["Stir", "Grab"].map((k) => chip(k, options.tool === k, () => set("tool", k)))}
          {chip("Drain", options.drain, () => set("drain", !options.drain))}
          {chip("Shake", false, () => {
            if (pointerRef.current) pointerRef.current.burst = { x: canvasRef.current.clientWidth / 2,
              y: canvasRef.current.clientHeight / 2, r: 4000, force: 9 };
          })}
        </div>
        <label style={{ display: "flex", alignItems: "center", gap: 8, font: "600 13px system-ui" }}>
          Brush
          <input type="range" min="16" max="90" value={options.radius}
            onChange={(e) => set("radius", Number(e.target.value))} style={{ accentColor: accent }} />
        </label>
      </div>
    </div>
  );
}
