"use client";

import { FlipFadeText } from "@/components/ui/flip-fade-text";
import { SectionWrapper } from "@/components/sections/SectionWrapper";
import { KineticParallax } from "@/components/ui/KineticParallax";
import { SITE_CONFIG } from "@/config/site";

const HIGHLIGHTS = [
  {
    value: "9.4 SGPA",
    label: "",
  },
  {
    value: "3rd Place",
    label: "EduChain Delhi",
  },
  {
    value: "5th Place",
    label: "Monad Blitz V3",
  },
  {
    value: "120+",
    label: "Developers Mentored",
  },
];

export function AboutSection() {
  const lines = [
    `Hey I'm ${SITE_CONFIG.name.split(" ")[0]}.`,
    "This is my journey",
    "from bits to GigaBytes.",
  ];

  return (
    <SectionWrapper
      id="about"
      className="relative w-full py-20 md:py-28 bg-background"
      containerClassName="relative w-full max-w-6xl mx-auto px-4 sm:px-6"
      animate={false}
