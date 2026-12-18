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
      noOverflow={true}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(207,212,217,0.05)_0%,rgba(0,0,0,0)_75%)] pointer-events-none z-0" />

      <div className="relative z-20 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-2xl border border-fog/10 bg-night-2/70 p-6 md:p-8 flex flex-col justify-center">
          <KineticParallax speed={0.1} className="w-full overflow-hidden">
            <FlipFadeText
              words={lines}
              interval={4500}
              duration={0.6}
              className="text-3xl sm:text-4xl md:text-5xl font-bold text-fog tracking-tight leading-tight font-surgena"
            />
          </KineticParallax>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          {HIGHLIGHTS.map(({ value, label }) => (
            <div
              key={label}
              className="rounded-2xl border border-fog/10 bg-night-2/70 p-5 flex flex-col justify-center gap-1.5 hover:border-fog/25 transition-colors duration-200"
            >
              <p className="text-xl sm:text-2xl font-bold text-fog font-[family-name:var(--font-audiowide)] tracking-tight">
                {value}
              </p>
              {label && (
                <p className="text-xs font-mono text-fog-dim uppercase tracking-wider">
                  {label}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
}

export default AboutSection;
