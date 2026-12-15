"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Release } from "@/types/release";

interface PreloaderProps {
  releases: Release[];
}

export function Preloader({ releases }: PreloaderProps) {
  const [progress, setProgress] = useState(1);
  const [phase, setPhase] = useState<"loading" | "morphing" | "done">("loading");

  useEffect(() => {
    let frameId: number;
    let morphTimer: ReturnType<typeof setTimeout>;
    let doneTimer: ReturnType<typeof setTimeout>;

    const start = () => {
      try {
        if (sessionStorage.getItem("released_preloaded_v4") === "1") {
          setPhase("done");
          return;
        }
      } catch {
        // Ignore storage errors
      }

      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReduced) {
        setPhase("done");
        return;
      }

      const startTime = performance.now();
      const duration = 2500;

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        const nextVal = Math.max(1, Math.round(eased * 100));
        setProgress(nextVal);

        if (t < 1) {
          frameId = requestAnimationFrame(tick);
        } else {
          try {
            sessionStorage.setItem("released_preloaded_v4", "1");
          } catch {
            // Ignore
          }
          morphTimer = setTimeout(() => setPhase("morphing"), 180);
          doneTimer = setTimeout(() => setPhase("done"), 950);
        }
      };

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(start);
    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(morphTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  const ringCards = releases.slice(0, 12);
  const expandFactor = progress / 100;
  const isMorphing = phase === "morphing";

  return (
    <AnimatePresence>
      {phase !== "done" && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          animate={{ opacity: isMorphing ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#F7F5F0] px-6 py-7 text-[#141413] sm:px-12 sm:py-10"
        >
          {/* Top-left serif logo */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="relative z-10"
          >
            <span className="font-serif text-4xl tracking-tight text-[#141413] sm:text-5xl">
              RELEASED<span className="text-[#E86A33]">.</span>
            </span>
          </motion.div>

          {/* Center 3D Cylinder Ring that unfolds seamlessly into the Hero Carousel */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center perspective-1200">
            <motion.div
              className="relative h-56 w-56 preserve-3d sm:h-64 sm:w-64"
              animate={{
                rotateY: isMorphing ? 180 : -20 + expandFactor * 160,
                rotateX: isMorphing ? 0 : 12 - expandFactor * 12,
                scale: isMorphing ? 1.45 : 0.7 + expandFactor * 0.38,
              }}
              transition={
                isMorphing
                  ? { duration: 0.85, ease: [0.22, 1, 0.36, 1] }
                  : { type: "tween", ease: "linear", duration: 0.04 }
              }
            >
              {ringCards.map((release, idx) => {
                const angle = (idx / ringCards.length) * 360;
                const radius = isMorphing ? 460 : 180 + expandFactor * 120;
                return (
                  <div
                    key={release.id}
                    className="absolute top-1/2 left-1/2 h-36 w-48 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-lg border border-black/15 bg-[#141413] shadow-2xl sm:h-40 sm:w-56"
                    style={{
                      transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
                    }}
                  >
                    <img
                      src={release.artwork_url}
                      alt={release.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                );
              })}
            </motion.div>
          </div>

          {/* Bottom Bar */}
          <div className="relative z-10 flex items-end justify-between">
            <button
              type="button"
              onClick={() => {
                try {
                  sessionStorage.setItem("released_preloaded_v4", "1");
                } catch {
                  // Ignore
                }
                setPhase("done");
              }}
              aria-label="Skip preloader"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-black/15 bg-white text-[#141413] shadow-xs transition-transform hover:scale-105"
            >
              <ArrowUpRight className="h-4 w-4" />
            </button>

            <div className="text-right">
              <p className="font-mono text-[10px] tracking-[0.25em] text-[#666560] uppercase">
                LOADING RELEASES
              </p>
              <p className="mt-1 font-sans text-6xl font-light tracking-tighter tabular-nums text-[#141413] sm:text-8xl">
                {String(progress).padStart(3, "0")}
                <span className="ml-1 text-3xl font-normal text-[#666560] sm:text-5xl">
                  %
                </span>
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
