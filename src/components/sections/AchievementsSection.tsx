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
