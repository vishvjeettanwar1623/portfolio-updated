"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";

const LiquidParticleName = dynamic(
  () => import("@/components/ui/LiquidParticleName").then((m) => m.LiquidParticleName),
  { ssr: false }
);
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import { Github, Linkedin, Twitter, Mail, ArrowUpRight } from "lucide-react";

function LeetCodeLogo({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.869 14.534c-.77 0-1.396.618-1.396 1.381 0 .763.626 1.38 1.396 1.38h9.177c.77 0 1.396-.617 1.396-1.38 0-.763-.626-1.381-1.396-1.381h-9.177z" />
    </svg>
  );
}
import {
  TextStaggerHover,
  TextStaggerHoverActive,
  TextStaggerHoverHidden,
} from "@/components/ui/text-stagger-hover";
import { LoopingWords } from "@/components/ui/looping-words-with-gsap";
import { SITE_CONFIG } from "@/config/site";

export function Footer() {
  const currentYear = new Date().getFullYear();
  const [activeSocial, setActiveSocial] = useState<{
    name: string;
    image: string;
  } | null>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 22, stiffness: 250, mass: 0.5 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const socialLinks = [
    {
      name: SITE_CONFIG.socials.github.label,
      href: SITE_CONFIG.socials.github.href,
      icon: <Github className="w-5 h-5" />,
      image: "/assets/socials/github.png",
    },
    {
      name: SITE_CONFIG.socials.linkedin.label,
      href: SITE_CONFIG.socials.linkedin.href,
      icon: <Linkedin className="w-5 h-5" />,
      image: "/assets/socials/linkedIn.png",
    },
    {
      name: SITE_CONFIG.socials.twitter.label,
      href: SITE_CONFIG.socials.twitter.href,
      icon: <Twitter className="w-5 h-5" />,
      image: "/assets/socials/twitter.png",
    },
    {
      name: SITE_CONFIG.socials.leetcode.label,
      href: SITE_CONFIG.socials.leetcode.href,
      icon: <LeetCodeLogo className="w-5 h-5" />,
      image: "/assets/socials/leetcode.svg",
    },
    {
      name: "Email me",
      href: SITE_CONFIG.emailHref,
      icon: <Mail className="w-5 h-5" />,
      image: "/assets/socials/email_card.png",
    },
  ];

  return (
    <footer
      id="contact"
      onMouseMove={handleMouseMove}
      className="relative border-t border-foreground/10 bg-background transition-colors duration-400 overflow-visible min-h-[520px] flex flex-col justify-between py-16 md:py-24"
    >
      <AnimatePresence>
        {activeSocial && (
          <motion.div
            style={{
              left: smoothX,
              top: smoothY,
            }}
            initial={{ opacity: 0, scale: 0.5, rotate: -6, y: 15 }}
            animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, rotate: 6, y: 15 }}
            transition={{ type: "spring", stiffness: 320, damping: 22 }}
            className="pointer-events-none absolute z-50 -translate-x-1/2 -translate-y-[115%] w-64 h-40 sm:w-72 sm:h-44 rounded-2xl p-1.5 bg-night/90 dark:bg-night/90 border border-fog/20 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] overflow-hidden"
          >
            <div className="relative w-full h-full rounded-xl overflow-hidden bg-night-2 border border-fog/10">
              <Image
                src={activeSocial.image}
                alt={`${activeSocial.name} card`}
                fill
                sizes="(max-width: 768px) 300px, 400px"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-night/80 via-transparent to-transparent flex items-end p-3">
                <span className="text-xs font-mono font-bold text-fog uppercase tracking-widest">
                  {activeSocial.name}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="container relative z-10 mx-auto px-6 flex flex-col justify-between flex-grow max-w-6xl"
      >
        {/* Liquid Ink Gathers Back Into "SAY HI" at Contact */}
        <div className="w-full h-[180px] sm:h-[220px] md:h-[260px] mb-2">
          <LiquidParticleName
            text="SAY HI"
            mode="gather"
            align="center"
            maxWidthFrac={0.62}
            yCenterFrac={0.5}
            count={1400}
            brushRadius={38}
          />
        </div>

        <div className="w-full flex items-center justify-center text-center my-6 sm:my-8 overflow-hidden">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center justify-center gap-2 md:gap-3 max-w-full"
          >
            <span className="text-sm sm:text-base md:text-xl lg:text-2xl xl:text-3xl font-black uppercase font-[family-name:var(--font-audiowide)] tracking-tight text-fog select-none flex-shrink-0">
              CURRENTLY DOING SOMETHING
            </span>

            <LoopingWords
              words={[
                "EXTRAORDINARY",
                "DECENTRALIZED",
                "IMMERSIVE",
                "FUTURE-PROOF",
                "IMPACTFUL",
                "CREATIVE",
              ]}
              fontFamily="var(--font-audiowide)"
              className="text-xs sm:text-base md:text-xl lg:text-2xl xl:text-3xl flex-shrink-0"
            />
          </motion.div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-6 pt-6 border-t border-foreground/10">
          <div className="flex flex-col gap-2 text-center md:text-left">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <TextStaggerHover as="h2" className="text-2xl md:text-3xl font-bold text-fog font-[family-name:var(--font-audiowide)] tracking-tight cursor-pointer">
                <TextStaggerHoverActive animation="top">
                  {SITE_CONFIG.name}
                </TextStaggerHoverActive>
                <TextStaggerHoverHidden animation="bottom">
                  {SITE_CONFIG.name}
                </TextStaggerHoverHidden>
              </TextStaggerHover>
            </motion.div>
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="text-fog/80 text-sm md:text-base max-w-md font-light leading-relaxed"
            >
              {SITE_CONFIG.tagline}
            </motion.p>
          </div>

          <div className="flex flex-col items-center md:items-end gap-3">
            <motion.span
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="text-xs font-mono tracking-widest uppercase text-fog/75"
            >
              Find me online
            </motion.span>
            <div className="flex items-center gap-4">
              {socialLinks.map((social, index) => (
                <motion.a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={social.name}
                  initial={{ opacity: 0, scale: 0.5, y: 20 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.5,
                    delay: 0.25 + index * 0.08,
                    type: "spring",
                    stiffness: 300,
                    damping: 20,
                  }}
                  whileHover={{ scale: 1.18, rotate: index % 2 === 0 ? 6 : -6, y: -5 }}
                  whileTap={{ scale: 0.92 }}
                  onMouseEnter={() =>
                    setActiveSocial({ name: social.name, image: social.image })
                  }
                  onMouseLeave={() => setActiveSocial(null)}
                  className="relative p-3.5 rounded-2xl bg-foreground/5 border border-foreground/15 text-foreground hover:bg-foreground hover:text-background hover:border-foreground transition-colors duration-300 shadow-md group overflow-visible cursor-pointer"
                >
                  <motion.div className="group-hover:rotate-12 group-hover:scale-110 transition-transform duration-300">
                    {social.icon}
                  </motion.div>
                </motion.a>
              ))}
            </div>
          </div>
        </div>

        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="w-full h-px bg-gradient-to-r from-transparent via-foreground/25 to-transparent my-4 origin-center"
        />

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="pt-2 text-center w-full"
        >
          <p className="text-xs md:text-sm text-foreground/60 font-mono tracking-wider">
            © {currentYear} {SITE_CONFIG.name}. All rights reserved.
          </p>
        </motion.div>
      </motion.div>
    </footer>
  );
}

export default Footer;
