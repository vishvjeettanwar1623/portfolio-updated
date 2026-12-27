"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { Github } from "lucide-react";

function LeetCodeIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#ff6a1a"
        d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0z"
      />
      <path
        fill="#cfd4d9"
        d="M10.614 14.534c-.77 0-1.396.618-1.396 1.381 0 .763.626 1.38 1.396 1.38h9.177c.77 0 1.396-.617 1.396-1.38 0-.763-.626-1.381-1.396-1.381h-9.177z"
      />
    </svg>
  );
}
import { useSound } from "@/context/SoundContext";
import {
  TextStaggerHover,
  TextStaggerHoverActive,
  TextStaggerHoverHidden,
} from "@/components/ui/text-stagger-hover";
import { SectionWrapper } from "@/components/sections/SectionWrapper";
import { SITE_CONFIG } from "@/config/site";
import { LeetCodeCubeStack } from "@/components/ui/LeetCodeCubeStack";

interface CommitRecord {
  sha: string;
  repo: string;
  message: string;
  date: string;
}

interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

interface LeetCodeStats {
  solved: number;
  easy: number;
  medium: number;
  hard: number;
  isLive: boolean;
}

const LEETCODE_USERNAME = SITE_CONFIG.socials.leetcode.username;

function formatShortDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatCenterDate(iso: string) {
  return new Date(`${iso}T00:00:00`)
    .toLocaleDateString("en-US", { month: "short", day: "numeric" })
    .toUpperCase();
}

function formatMonthLabel(iso: string) {
  return new Date(`${iso}T00:00:00`)
    .toLocaleDateString("en-US", { month: "short" })
    .toUpperCase();
}

function buildFallbackDays(): ContributionDay[] {
  const days: ContributionDay[] = [];
  const today = new Date();
  for (let i = 364; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const wave =
      Math.sin(i * 0.14) * 0.5 +
      Math.cos(i * 0.37) * 0.3 +
      ((i * 29) % 17) / 24;
    const count = wave < 0.18 ? 0 : Math.max(1, Math.round(wave * 7));
    days.push({
      date: iso,
      count,
      level: count === 0 ? 0 : count <= 2 ? 1 : count <= 4 ? 2 : count <= 6 ? 3 : 4,
    });
  }
  return days;
}

export function GitHubActivitySection() {
  const { playSound } = useSound();
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const dialWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [days, setDays] = useState<ContributionDay[]>(() => buildFallbackDays());
  const [commitsByDate, setCommitsByDate] = useState<Record<string, CommitRecord>>({});
  const [isLive, setIsLive] = useState(false);
  const [activeIdx, setActiveIdx] = useState(364);
  const [isDragging, setIsDragging] = useState(false);
  const [liveStats, setLiveStats] = useState({ totalCommits: 764, streak: 2 });
  const [leetcode, setLeetcode] = useState<LeetCodeStats>({
    solved: 12,
    easy: 10,
    medium: 2,
    hard: 0,
    isLive: false,
  });

  // Vinyl / chronograph physics state — start pointing at the most recent day (today)
  const angleRef = useRef(((1 / 365) * Math.PI * 2));
  const velRef = useRef(0); // angular velocity
  const draggingRef = useRef(false);
  const lastPtrAngleRef = useRef(0);
  const activeIdxRef = useRef(364);
  const resetTargetRef = useRef<number | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();

        const loadFallbackGitHub = () =>
          fetch("/data/github.json", { cache: "no-store" })
            .then((r) => (r.ok ? r.json() : null))
            .then((payload) => {
              const contribs = payload?.contributions;
              if (!Array.isArray(contribs) || contribs.length === 0) return;
              const sliced = contribs.slice(-365);
              setDays(sliced);
              const latestIdx = sliced.length - 1;
              setActiveIdx(latestIdx);
              activeIdxRef.current = latestIdx;
              angleRef.current = -((latestIdx / sliced.length) * Math.PI * 2);
              setLiveStats({
                totalCommits:
                  typeof payload?.totalCommits === "number"
                    ? payload.totalCommits
                    : sliced.reduce((sum: number, d: ContributionDay) => sum + (d.count || 0), 0),
                streak: typeof payload?.streak === "number" ? payload.streak : 0,
              });
            })
            .catch(() => {});

        fetch(`https://github-contributions-api.jogruber.de/v4/${SITE_CONFIG.socials.github.username}?y=last`, {
          cache: "no-store",
        })
          .then((res) => (res.ok ? res.json() : Promise.reject()))
          .then((payload) => {
            const contribs = payload?.contributions;
            if (!Array.isArray(contribs) || contribs.length === 0) {
              return loadFallbackGitHub();
            }

            const sliced = contribs.slice(-365);
            const latestIdx = sliced.length - 1;
            setDays(sliced);
            setActiveIdx(latestIdx);
            activeIdxRef.current = latestIdx;
            angleRef.current = -((latestIdx / sliced.length) * Math.PI * 2);
            setIsLive(true);

            const total =
              typeof payload?.total?.lastYear === "number"
                ? payload.total.lastYear
                : sliced.reduce((sum: number, d: ContributionDay) => sum + (d.count || 0), 0);

            let streak = 0;
            for (let i = contribs.length - 1; i >= 0; i--) {
              if ((contribs[i]?.count || 0) > 0) streak++;
              else if (i < contribs.length - 1) break;
            }
            setLiveStats({ totalCommits: total, streak });
          })
          .catch(() => loadFallbackGitHub());

        fetch(`https://api.github.com/users/${SITE_CONFIG.socials.github.username}/events/public`, {
          cache: "no-store",
        })
          .then((res) => res.json())
          .then((data) => {
            if (!Array.isArray(data)) return;
            const map: Record<string, CommitRecord> = {};
            data.forEach((ev: any) => {
              const iso = (ev.created_at || "").slice(0, 10);
              if (!iso || map[iso]) return;
              const repo = ev.repo?.name?.split("/")[1] || ev.repo?.name || "repository";
              const firstCommit = ev.payload?.commits?.[0];
              if (firstCommit) {
                map[iso] = {
                  sha: (firstCommit.sha || "HEAD").slice(0, 7),
                  repo,
                  message: firstCommit.message || "update codebase",
                  date: formatShortDate(iso),
                };
              }
            });
            setCommitsByDate(map);
          })
          .catch(() => {});

        // Fetch live LeetCode stats with local JSON fallback
        const loadFallbackLeetCode = () =>
          fetch("/data/leetcode.json")
            .then((r) => r.json())
            .then((d) => {
              if (typeof d?.solvedProblem === "number") {
                setLeetcode({
                  solved: d.solvedProblem,
                  easy: d.easySolved || 0,
                  medium: d.mediumSolved || 0,
                  hard: d.hardSolved || 0,
                  isLive: false,
                });
              }
            })
            .catch(() => {});

        fetch(`https://alfa-leetcode-api.onrender.com/${LEETCODE_USERNAME}/solved`)
          .then((res) => (res.ok ? res.json() : Promise.reject()))
          .then((d) => {
            if (typeof d?.solvedProblem === "number") {
              setLeetcode({
                solved: d.solvedProblem,
                easy: d.easySolved || 0,
                medium: d.mediumSolved || 0,
                hard: d.hardSolved || 0,
                isLive: true,
              });
            } else {
              return loadFallbackLeetCode();
            }
          })
          .catch(() =>
            fetch(`https://leetcode-stats-api.herokuapp.com/${LEETCODE_USERNAME}`)
              .then((res) => (res.ok ? res.json() : Promise.reject()))
              .then((d) => {
                if (typeof d?.totalSolved === "number") {
                  setLeetcode({
                    solved: d.totalSolved,
                    easy: d.easySolved || 0,
                    medium: d.mediumSolved || 0,
                    hard: d.hardSolved || 0,
                    isLive: true,
                  });
                } else {
                  return loadFallbackLeetCode();
                }
              })
              .catch(() => loadFallbackLeetCode())
          );
      },
      { threshold: 0.05 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const maxCount = useMemo(
    () => Math.max(1, ...days.map((d) => d.count)),
    [days]
  );

  const monthMarkers = useMemo(() => {
    const out: { idx: number; label: string }[] = [];
    let last = "";
    days.forEach((d, idx) => {
      const m = d.date.slice(0, 7);
      if (m !== last) {
        last = m;
        out.push({ idx, label: formatMonthLabel(d.date) });
      }
    });
    return out;
  }, [days]);

  // Draw the precision 365-day Chronograph / Vinyl Dial
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = dialWrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const draw = () => {
      if (!width || !height) {
        rafId = requestAnimationFrame(draw);
        return;
      }

      // Spin inertia or smooth reset back to today (0 rad)
      if (!draggingRef.current) {
        if (resetTargetRef.current !== null) {
          const diff = resetTargetRef.current - angleRef.current;
          angleRef.current += diff * 0.12;
          if (Math.abs(diff) < 0.002) {
            angleRef.current = resetTargetRef.current;
            resetTargetRef.current = null;
          }
        } else {
          velRef.current *= 0.945;
          if (Math.abs(velRef.current) < 0.0001) velRef.current = 0;
          angleRef.current += velRef.current;
        }
      }

      const count = days.length;
      if (count > 0) {
        // Compute which day sits right under the fixed 12 o'clock needle
        const norm = (((-angleRef.current) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const idx = Math.floor((norm / (Math.PI * 2)) * count) % count;
        if (idx !== activeIdxRef.current) {
          activeIdxRef.current = idx;
          setActiveIdx(idx);
        }
      }

      const cx = width / 2;
      const cy = height / 2;
      const outerR = Math.min(width, height) * 0.43;
      const baseR = outerR * 0.56;
      const maxSpike = outerR * 0.36;
      const hubR = outerR * 0.32;
      const rot = angleRef.current;
      const selIdx = activeIdxRef.current;

      ctx.clearRect(0, 0, width, height);

      // Subtle vinyl groove concentric circles
      for (const frac of [0.38, 0.47, 0.56, 0.68, 0.80, 0.91]) {
        ctx.beginPath();
        ctx.arc(cx, cy, outerR * frac, 0, Math.PI * 2);
        ctx.strokeStyle =
          frac === 0.56
            ? "rgba(255, 255, 255, 0.22)"
            : "rgba(207, 212, 217, 0.065)";
        ctx.lineWidth = frac === 0.56 ? 1.1 : 0.7;
        ctx.stroke();
      }

      // Outer white bezel hairline
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Month radial ticks & rotating labels
      ctx.font = "600 9px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      monthMarkers.forEach((m) => {
        const theta = -Math.PI / 2 + (m.idx / count) * Math.PI * 2 + rot;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);

        ctx.beginPath();
        ctx.moveTo(cx + cosT * (outerR - 6), cy + sinT * (outerR - 6));
        ctx.lineTo(cx + cosT * (outerR + 6), cy + sinT * (outerR + 6));
        ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
        ctx.lineWidth = 1.1;
        ctx.stroke();

        const lx = cx + cosT * (outerR + 20);
        const ly = cy + sinT * (outerR + 20);
        ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
        ctx.fillText(m.label, lx, ly);
      });

      // All 365 real daily contribution radial bars (boosted contrast & density)
      for (let i = 0; i < count; i++) {
        const d = days[i];
        const theta = -Math.PI / 2 + (i / count) * Math.PI * 2 + rot;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);
        const isSel = i === selIdx;

        if (d.count === 0) {
          ctx.beginPath();
          ctx.moveTo(cx + cosT * baseR, cy + sinT * baseR);
          ctx.lineTo(cx + cosT * (baseR + (isSel ? 12 : 4)), cy + sinT * (baseR + (isSel ? 12 : 4)));
          ctx.strokeStyle = isSel ? "#ff6a1a" : "rgba(207, 212, 217, 0.2)";
          ctx.lineWidth = isSel ? 2.6 : 1.1;
          ctx.stroke();
          continue;
        }

        const ratio = Math.pow(d.count / maxCount, 0.58);
        const len = Math.max(10, ratio * maxSpike);
        const isPeak = ratio > 0.62;

        ctx.beginPath();
        ctx.moveTo(cx + cosT * baseR, cy + sinT * baseR);
        ctx.lineTo(cx + cosT * (baseR + len), cy + sinT * (baseR + len));
        if (isSel) {
          ctx.strokeStyle = "#ff6a1a";
          ctx.lineWidth = 3.4;
        } else if (isPeak) {
          ctx.strokeStyle = "#ff6a1a";
          ctx.lineWidth = 2.4;
        } else {
          ctx.strokeStyle = `rgba(223, 227, 230, ${0.52 + ratio * 0.43})`;
          ctx.lineWidth = 2.0;
        }
        ctx.stroke();

        // Crisp tip cap on peak/selected spikes
        if (isPeak || isSel) {
          ctx.fillStyle = isSel ? "#ffffff" : "#ff6a1a";
          ctx.beginPath();
          ctx.arc(cx + cosT * (baseR + len), cy + sinT * (baseR + len), isSel ? 2.6 : 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Inner center hub circle
      ctx.beginPath();
      ctx.arc(cx, cy, hubR, 0, Math.PI * 2);
      ctx.fillStyle = "#11161b";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Fixed 12 o'clock chronograph reading needle
      ctx.beginPath();
      ctx.moveTo(cx, cy - hubR - 2);
      ctx.lineTo(cx, cy - outerR - 10);
      ctx.strokeStyle = "#ff6a1a";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Tiny triangular top index pointer
      ctx.fillStyle = "#ff6a1a";
      ctx.beginPath();
      ctx.moveTo(cx, cy - outerR - 2);
      ctx.lineTo(cx - 5, cy - outerR - 11);
      ctx.lineTo(cx + 5, cy - outerR - 11);
      ctx.closePath();
      ctx.fill();

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [days, maxCount, monthMarkers]);

  const pointerAngle = (clientX: number, clientY: number) => {
    const el = dialWrapRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    return Math.atan2(
      clientY - (rect.top + rect.height / 2),
      clientX - (rect.left + rect.width / 2)
    );
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    setIsDragging(true);
    resetTargetRef.current = null;
    velRef.current = 0;
    lastPtrAngleRef.current = pointerAngle(e.clientX, e.clientY);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const a = pointerAngle(e.clientX, e.clientY);
    let delta = a - lastPtrAngleRef.current;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    lastPtrAngleRef.current = a;
    angleRef.current += delta;
    velRef.current = delta * 0.65;
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
    setIsDragging(false);
  };

  const activeDay = days[activeIdx] ?? days[days.length - 1];
  const activeCommit = activeDay ? commitsByDate[activeDay.date] : undefined;

  return (
    <SectionWrapper id="github-activity" className="py-24 md:py-32 bg-background relative overflow-hidden">
      <div ref={sectionRef} className="w-full max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Editorial Heading Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-fog/15 mb-10">
          <TextStaggerHover
            as="h2"
            className="text-4xl sm:text-5xl md:text-6xl font-bold uppercase tracking-[3px] sm:tracking-[5px] text-fog font-[family-name:var(--font-audiowide)]"
          >
            <TextStaggerHoverActive animation="top">
              Code Activity
            </TextStaggerHoverActive>
            <TextStaggerHoverHidden animation="bottom">
              Code Activity
            </TextStaggerHoverHidden>
          </TextStaggerHover>
        </div>

        {/* Side-by-Side: GitHub Chronograph Dial + LeetCode Poster */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
          {/* Left: Spinnable 365-Day GitHub Chronograph Dial */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-fog/15 mb-4">
              <span className="inline-flex items-center gap-2.5 text-fog font-[family-name:var(--font-audiowide)] text-lg sm:text-xl uppercase tracking-[0.14em]">
                <Github className="w-5 h-5 text-molten" aria-hidden="true" />
                <span>GitHub</span>
              </span>
            </div>

            <div className="flex flex-col items-center">
              <div
                ref={dialWrapRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className={`relative w-full max-w-[540px] h-[380px] sm:h-[480px] flex items-center justify-center select-none touch-none ${
                  isDragging ? "cursor-grabbing" : "cursor-grab"
                }`}
              >
                <canvas ref={canvasRef} className="w-full h-full block pointer-events-none" />

                {/* Live Mechanical Center Hub Readout */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-mono text-xs tracking-[0.18em] text-fog/90 mb-1.5">
                    {activeDay ? formatCenterDate(activeDay.date) : "—"}
                  </span>
                  <span className="font-[family-name:var(--font-audiowide)] text-4xl sm:text-5xl text-fog leading-none tabular-nums">
                    {activeDay ? activeDay.count : 0}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-molten mt-2 font-semibold">
                    {activeDay?.count === 1 ? "commit" : "commits"}
                  </span>
                </div>
              </div>

              <div className="w-full max-w-[540px] mt-4 pt-4 border-t border-fog/15">
                <div className="space-y-1 min-w-0">
                  <span className="block font-mono text-xs text-fog font-medium">
                    {activeDay ? formatShortDate(activeDay.date) : "—"}
                  </span>
                  <p className="text-sm text-fog/85 leading-relaxed truncate">
                    {activeCommit
                      ? `${activeCommit.repo} — ${activeCommit.message}`
                      : activeDay?.count
                      ? `${activeDay.count} contribution${activeDay.count === 1 ? "" : "s"} recorded on GitHub.`
                      : "Rest day — no public commits recorded."}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: LeetCode Swiss Poster Artboard */}
          <div className="lg:col-span-5 flex flex-col lg:border-l lg:border-fog/10 lg:pl-10">
            <div className="flex items-center justify-between pb-3 border-b border-fog/15 mb-4">
              <span className="inline-flex items-center gap-2.5 text-fog font-[family-name:var(--font-audiowide)] text-lg sm:text-xl uppercase tracking-[0.14em]">
                <LeetCodeIcon className="w-5 h-5" />
                <span>LeetCode</span>
              </span>
            </div>

            <LeetCodeCubeStack
              easy={leetcode.easy}
              medium={leetcode.medium}
              hard={leetcode.hard}
              total={leetcode.solved}
              username={LEETCODE_USERNAME}
            />
          </div>
        </div>

        {/* Prominent Total Commits & Telemetry Ledger (Below Both Designs) */}
        <div className="mt-14 pt-2 border-t border-fog/15 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-fog/10">
          {[
            {
              label: "Total Commits · 1Y",
              value: liveStats.totalCommits.toLocaleString(),
              accent: true,
            },
            {
              label: "Current Streak",
              value: `${liveStats.streak}d`,
              accent: false,
            },
            {
              label: "Active Days",
              value: `${days.filter((d) => d.count > 0).length} / ${days.length}`,
              accent: false,
            },
            {
              label: "LeetCode Solved",
              value: leetcode.solved.toLocaleString(),
              accent: false,
            },
          ].map((stat) => (
            <div key={stat.label} className="py-5 px-4 sm:px-6 text-center">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-fog/85 mb-2">
                {stat.label}
              </p>
              <p
                className={`font-[family-name:var(--font-audiowide)] text-3xl sm:text-4xl leading-none tabular-nums ${
                  stat.accent ? "text-molten" : "text-fog"
                }`}
              >
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}

export default GitHubActivitySection;
