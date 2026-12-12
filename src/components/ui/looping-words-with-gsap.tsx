"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface LoopingWordsProps {
  words: string[];
  className?: string;
  fontFamily?: string;
}

export const LoopingWords: React.FC<LoopingWordsProps> = ({
  words = ["EXTRAORDINARY", "DECENTRALIZED", "IMMERSIVE", "FUTURE-PROOF", "IMPACTFUL", "CREATIVE"],
  className = "",
  fontFamily,
}) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, 2800);
    return () => clearInterval(interval);
  }, [words.length]);

  const textStyle = { fontFamily: fontFamily || "inherit" };
  const textClass =
    "m-0 text-xs sm:text-base md:text-xl lg:text-2xl xl:text-3xl font-black uppercase tracking-wider text-fog select-none whitespace-nowrap leading-none";

  return (
    <div className={`inline-flex items-center justify-center relative flex-shrink-0 align-middle ${className}`}>
      <div className="relative inline-grid items-center justify-items-center h-10 sm:h-12 md:h-14 px-3.5">
        {/* Static HUD Corner Brackets */}
        <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-fog pointer-events-none" />
        <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-fog pointer-events-none" />
        <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-fog pointer-events-none" />
        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-fog pointer-events-none" />

        {/* Invisible Sizers Lock Box Width to the Longest Word at Every Breakpoint */}
        {words.map((word) => (
          <span
            key={word}
            aria-hidden="true"
            className={`${textClass} col-start-1 row-start-1 invisible pointer-events-none`}
            style={textStyle}
          >
            {word}
          </span>
        ))}

        {/* Animated Single Word Centered Inside Fixed-Width Box */}
        <div className="col-start-1 row-start-1 overflow-hidden flex items-center justify-center py-1 w-full">
          <AnimatePresence mode="wait">
            <motion.p
              key={index}
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={{ y: "-100%", opacity: 0 }}
              transition={{
                y: { type: "spring", stiffness: 280, damping: 20, mass: 0.8 },
                opacity: { duration: 0.25 },
              }}
              className={textClass}
              style={textStyle}
            >
              {words[index]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default LoopingWords;
