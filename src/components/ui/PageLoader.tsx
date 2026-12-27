'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import LatticeLoader from '@/components/ui/LatticeLoader';

export function PageLoader() {
  const [status, setStatus] = useState<'working' | 'done'>('working');
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let hideTimer: ReturnType<typeof setTimeout> | null = null;

    const markReady = () => {
      if (cancelled) return;
      setStatus('done');
      hideTimer = setTimeout(() => {
        if (!cancelled) setVisible(false);
      }, 420);
    };

    const waitForFullLoad = async () => {
      const startedAt = performance.now();
      const windowLoaded =
        document.readyState === 'complete'
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              window.addEventListener('load', () => resolve(), { once: true });
            });

      const fontsReady = document.fonts?.ready
        ? document.fonts.ready.catch(() => {})
        : Promise.resolve();

      await Promise.race([
        Promise.all([windowLoaded, fontsReady]),
        new Promise<void>((resolve) => setTimeout(resolve, 6000)),
      ]);

      // Ensure the stopwatch counts visibly before freezing on "Ready in"
      const remaining = 450 - (performance.now() - startedAt);
      if (remaining > 0) {
        await new Promise<void>((resolve) => setTimeout(resolve, remaining));
      }

      markReady();
    };

    waitForFullLoad();

    return () => {
      cancelled = true;
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="page-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100000] bg-background flex items-center justify-center"
        >
          <LatticeLoader
            status={status}
            label="Loading"
            doneLabel="Ready in"
            errorLabel="Failed after"
            pattern="orbit"
            grid={3}
            shape="round"
            color="#cfd4d9"
            doneColor="#ff6a1a"
            errorColor="#ef4444"
            cellSize={8}
            gap={3}
            fontSize={16}
            step={90}
            idleOpacity={0.18}
            glow={false}
            showTimer
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default PageLoader;
