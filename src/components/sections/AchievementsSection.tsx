"use client";

import React from "react";
import { Trophy } from "lucide-react";
import { SectionWrapper } from "@/components/sections/SectionWrapper";
import AccordionGallery, {
  type AccordionGalleryItem,
} from "@/components/ui/AccordionGallery";
import {
  TextStaggerHover,
  TextStaggerHoverActive,
  TextStaggerHoverHidden,
} from "@/components/ui/text-stagger-hover";

const ACHIEVEMENT_ITEMS: AccordionGalleryItem[] = [
  {
    image: "/assets/achievements/monad.jpg",
    label: "Monad Blitz V3 — Winner",
    link: "https://www.linkedin.com/posts/vishvjeet-tanwar_hackathon-web3-buildinginpublic-activity-7444239514056724480-TZVP",
  },
  {
    image: "/assets/achievements/data-analytics.png",
    label: "Google Data Analytics",
    link: "https://www.linkedin.com/posts/vishvjeet-tanwar_googleanalytics-dataanalytics-digitalmarketing-activity-7440993113424207872-Yvg_",
  },
  {
    image: "/assets/achievements/forward.png",
    label: "McKinsey Forward Learner",
    link: "https://www.linkedin.com/posts/vishvjeet-tanwar_offline-sailing-for-a-while-for-the-past-activity-7408498174392229888-AD4J",
  },
  {
    image: "/assets/achievements/blockchain.jpg",
    label: "QuestFi Mainnet — U2U",
    link: "https://www.linkedin.com/posts/vishvjeet-tanwar_questfi-has-officially-integrated-on-u2u-activity-7383534299456811008-_sG6",
  },
  {
    image: "/assets/achievements/blockchain2.jpg",
    label: "Data Roots Mainnet — U2U",
    link: "https://www.linkedin.com/posts/vishvjeet-tanwar_questfi-has-officially-integrated-on-u2u-activity-7383534299456811008-_sG6",
  },
  {
    image: "/assets/achievements/google.png",
    label: "Google Facilitator Champion",
    link: "https://www.linkedin.com/posts/vishvjeet-tanwar_googlearcade-cloud-gamifiedlearning-activity-7338863061321023489-KBMa",
  },
  {
    image: "/assets/experience/algohour.jpg",
    label: "ACPC AlgoHour 3.0 — AIR 30",
    link: "https://www.linkedin.com/posts/vishvjeet-tanwar_competitiveprogramming-coding-problemsolving-activity-7364514173751324672-9K6R",
  },
  {
    image: "/assets/achievements/hackathon.jpg",
    label: "EduChain — 3rd Place",
    link: "https://www.linkedin.com/posts/vishvjeet-tanwar_hackathon-web3-educhain-activity-7308344042352746496-g1uL",
  },
];

export function AchievementsSection() {
  return (
    <SectionWrapper
      id="achievements"
      className="bg-background py-20 md:py-28 overflow-hidden font-mono"
    >
      <div className="w-full max-w-7xl mx-auto px-4 md:px-8">
        <div className="mb-14 text-center max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-4">
            <Trophy
              className="w-10 h-10 md:w-12 md:h-12 text-fog flex-shrink-0"
              aria-hidden="true"
            />
            <TextStaggerHover
              as="h2"
              className="text-4xl md:text-6xl font-normal uppercase tracking-[3px] md:tracking-[6px] text-fog font-[family-name:var(--font-audiowide)] drop-shadow-sm"
            >
              <TextStaggerHoverActive animation="top">
                Achievements
              </TextStaggerHoverActive>
              <TextStaggerHoverHidden animation="bottom">
                Achievements
              </TextStaggerHoverHidden>
            </TextStaggerHover>
          </div>
        </div>

        <AccordionGallery
          items={ACHIEVEMENT_ITEMS}
          defaultIndex={2}
          expandRatio={0.52}
          trigger="hover"
          accentColor="#ffffff"
          overlayColor="#0b0b0c"
          textColor="#ffffff"
          grayscale={false}
          showLabels
          duration={0.6}
          ease="power3.out"
          parallax={0.5}
          tilt={8}
          stagger={0.06}
          height={460}
          gap={10}
          radius={16}
          orientation="horizontal"
        />
      </div>
    </SectionWrapper>
  );
}

export default AchievementsSection;
