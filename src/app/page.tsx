"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { MotionConfig } from "framer-motion";
import { Navbar } from "@/components/sections/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import { LazyRender } from "@/components/ui/lazy-render";
import ClickSpark from "@/components/ui/ClickSpark";
import { JourneyScrollbar } from "@/components/ui/JourneyScrollbar";
import { LiquidMorphFloatingMenu } from "@/components/ui/liquid-morph-floating-menu";
import { PageLoader } from "@/components/ui/PageLoader";
import NotFound from "@/components/ui/not-found/NotFound";
import { SITE_CONFIG } from "@/config/site";

const ProjectsSection = dynamic(
  () => import("@/components/sections/ProjectsSection").then((mod) => mod.ProjectsSection),
  { ssr: false }
);
const DesignsSection = dynamic(
  () => import("@/components/sections/DesignsSection").then((mod) => mod.DesignsSection),
  { ssr: false }
);
const SkillsSection = dynamic(
  () => import("@/components/sections/SkillsSection").then((mod) => mod.SkillsSection),
  { ssr: false }
);
const AchievementsSection = dynamic(
  () => import("@/components/sections/AchievementsSection").then((mod) => mod.AchievementsSection),
  { ssr: false }
);
const AboutSection = dynamic(
  () => import("@/components/sections/AboutSection").then((mod) => mod.AboutSection),
  { ssr: false }
);
const ExperienceSection = dynamic(
  () => import("@/components/sections/ExperienceSection").then((mod) => mod.ExperienceSection),
  { ssr: false }
);
const GitHubActivitySection = dynamic(
  () => import("@/components/sections/GitHubActivitySection").then((mod) => mod.GitHubActivitySection),
  { ssr: false }
);
const VelocityMarquee = dynamic(
  () => import("@/components/sections/VelocityMarquee").then((mod) => mod.VelocityMarquee),
  { ssr: false }
);
const FallingLeavesEffect = dynamic(
  () => import("@/components/ui/FallingLeavesEffect").then((mod) => mod.FallingLeavesEffect),
  { ssr: false }
);
const Footer = dynamic(
  () => import("@/components/sections/Footer").then((mod) => mod.Footer),
  { ssr: false }
);

export default function Home() {
  useEffect(() => {
    if (SITE_CONFIG.maintenanceMode) return;
    window.scrollTo(0, 0);
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
  }, []);

  if (SITE_CONFIG.maintenanceMode) {
    const contactPillClass =
      "inline-flex h-[34px] items-center rounded-full bg-[var(--nf-button)] px-[15px] text-[13px] leading-none font-normal text-[color:var(--nf-ink)] no-underline [transition:background-color_0.2s_ease] hover:bg-[var(--nf-button-hover)]";
    return (
      <NotFound
        code="404"
        title="Page not found"
        message="This page is currently under development"
        homeHref="/"
        homeLabel="Back to home"
        accent="#ff6a1a"
        theme="dark"
        secondary={
          <>
            <a
              href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SITE_CONFIG.email)}`}
              target="_blank"
              rel="noopener noreferrer"
              className={contactPillClass}
            >
              {SITE_CONFIG.email}
            </a>
