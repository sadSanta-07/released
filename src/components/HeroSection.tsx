"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Release } from "@/types/release";
import {
  formatReleaseDate,
  getLocalTodayString,
  isUpcomingRelease,
} from "@/lib/releases";

interface HeroSectionProps {
  releases: Release[];
}

const emptySubscribe = () => () => {};

const DRIFTING_LEAVES = [
  { left: "10%", top: "14%", color: "#E86A33", duration: "13s", delay: "0s" },
  { left: "26%", top: "9%", color: "#F59E0B", duration: "16s", delay: "-4s" },
  { left: "48%", top: "16%", color: "#EC4899", duration: "14s", delay: "-7s" },
  { left: "70%", top: "11%", color: "#E86A33", duration: "15s", delay: "-2s" },
  { left: "86%", top: "20%", color: "#FBBF24", duration: "17s", delay: "-9s" },
];

export function HeroSection({ releases }: HeroSectionProps) {
  const today = useSyncExternalStore(
    emptySubscribe,
    () => getLocalTodayString(),
    () => "2026-12-16"
  );

  // Smooth inertia rotation state
  const [rotation, setRotation] = useState(0);
  const targetRotationRef = useRef(0);
  const currentRotationRef = useRef(0);
  const isHoveredRef = useRef(false);
  const dragStartXRef = useRef<number | null>(null);

  const [showScheduleTooltip, setShowScheduleTooltip] = useState(false);
  const [countProgress, setCountProgress] = useState(0);

  const stepAngle = releases.length > 0 ? 360 / releases.length : 30;

  // Keyboard navigation (ArrowLeft/Right, A/D)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA" ||
        document.activeElement?.tagName === "SELECT"
      ) {
        return;
      }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        targetRotationRef.current -= stepAngle;
      } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        targetRotationRef.current += stepAngle;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stepAngle]);

  // Smooth spring-damped animation loop (like dialkit)
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    let frameId: number;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!isHoveredRef.current && dragStartXRef.current === null) {
        targetRotationRef.current -= dt * 7.5;
      }

      // Smooth lerp toward targetRotation
      const diff = targetRotationRef.current - currentRotationRef.current;
      currentRotationRef.current += diff * Math.min(1, dt * 8);
      setRotation(currentRotationRef.current);

      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, []);

  // Ticking metric counters
  useEffect(() => {
    let frameId: number;
    const start = performance.now();
    const duration = 1600;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setCountProgress(eased);
      if (t < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const { upcomingCount, pastCount } = useMemo(() => {
    const up = releases.filter((r) => isUpcomingRelease(r, today)).length;
    return {
      upcomingCount: up,
      pastCount: releases.length - up,
    };
  }, [releases, today]);

  // Find currently centered release
  const focusedRelease = useMemo(() => {
    if (releases.length === 0) return undefined;
    let bestRelease = releases[0];
    let bestDist = Infinity;
    for (let i = 0; i < releases.length; i++) {
      const raw = (((i * stepAngle + rotation) % 360) + 360) % 360;
      const norm = Math.abs(raw > 180 ? raw - 360 : raw);
      if (norm < bestDist) {
        bestDist = norm;
        bestRelease = releases[i];
      }
    }
    return bestRelease;
  }, [releases, rotation, stepAngle]);

  // Exact concave cylinder radius so panels sit edge-to-edge smoothly
  const panelWidth = 280;
  const panelGap = 8;
  const cylinderRadius = useMemo(() => {
    const n = Math.max(releases.length, 8);
    return Math.round((panelWidth + panelGap) / (2 * Math.tan(Math.PI / n)));
  }, [releases.length]);

  const totalDisplay = Math.round(releases.length * countProgress);
  const upcomingDisplay = Math.round(upcomingCount * countProgress);
  const pastDisplay = Math.round(pastCount * countProgress);

  return (
    <section
      id="overview"
      className="relative flex min-h-[calc(100vh-3.5rem)] flex-col justify-between bg-[#F7F5F0] pt-2 pb-8"
    >
      {/* Rounded Sky Window with Single-Row Seamless Curved 3D Cylinder */}
      <div
        className="relative mx-auto flex h-[480px] w-[calc(100%-2rem)] max-w-7xl flex-col items-center justify-center overflow-hidden rounded-3xl shadow-[0_24px_65px_rgba(20,20,19,0.12)] sm:h-[550px] sm:w-[calc(100%-4rem)]"
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
          dragStartXRef.current = null;
        }}
        onPointerDown={(e) => {
          dragStartXRef.current = e.clientX;
        }}
        onPointerMove={(e) => {
          if (dragStartXRef.current !== null) {
            const delta = e.clientX - dragStartXRef.current;
            dragStartXRef.current = e.clientX;
            targetRotationRef.current += delta * 0.22;
          }
        }}
        onPointerUp={() => {
          dragStartXRef.current = null;
        }}
        onWheel={(e) => {
          if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
            targetRotationRef.current -= e.deltaX * 0.16;
          }
        }}
      >
        {/* User's banner.jpg Sky Background */}
        <img
          src="/releases/banner.jpg"
          alt="Dreamy sunlit sky backdrop"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
        />

        {/* Subtle bottom gradient for crisp Forma-style title contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-44 bg-gradient-to-t from-black/75 via-black/30 to-transparent"
        />

        {/* Drifting colorful leaves */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        >
          {DRIFTING_LEAVES.map((leaf, i) => (
            <span
              key={i}
              className="animate-leaf-drift absolute h-2.5 w-4 rounded-tl-full rounded-br-full opacity-80 shadow-xs"
              style={
                {
                  left: leaf.left,
                  top: leaf.top,
                  backgroundColor: leaf.color,
                  "--leaf-duration": leaf.duration,
                  "--leaf-delay": leaf.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* Seamless Single-Row Concave 3D Cylinder (DialKit + Forma style) */}
        <div
          className="relative z-10 flex h-[300px] w-full items-center justify-center sm:h-[340px]"
          style={{ perspective: "1150px" }}
        >
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              transformStyle: "preserve-3d",
              transform: `translateZ(${cylinderRadius * 0.55}px)`,
            }}
          >
            {releases.map((release, index) => {
              const raw =
                (((index * stepAngle + rotation) % 360) + 360) % 360;
              const angle = raw > 180 ? raw - 360 : raw;
              const absAngle = Math.abs(angle);
              const isVisible = absAngle < 95;
              const rad = (angle * Math.PI) / 180;

              // True concave cylinder coordinates
              const x = Math.sin(rad) * cylinderRadius;
              const z = -Math.cos(rad) * cylinderRadius;
              const opacity = isVisible ? Math.max(0.25, 1 - absAngle / 100) : 0;

              return (
                <Link
                  key={release.id}
                  href={`/r/${release.slug}`}
                  draggable={false}
                  style={{
                    width: `${panelWidth}px`,
                    transform: `translate3d(${x}px, -18px, ${z}px) rotateY(${-angle}deg)`,
                    opacity,
                    backfaceVisibility: "hidden",
                    pointerEvents: isVisible ? "auto" : "none",
                  }}
                  className="group absolute block h-48 overflow-hidden rounded-xl border border-white/25 bg-[#141413] shadow-[0_24px_50px_rgba(0,0,0,0.45)] transition-colors duration-200 hover:border-white sm:h-56"
                >
                  <img
                    src={release.artwork_url}
                    alt={`${release.title} by ${release.artist_name}`}
                    draggable={false}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                </Link>
              );
            })}
          </div>
        </div>

        {/* Forma-style Centered Launch / Venue Metadata & Serif Title at Bottom of Banner */}
        {focusedRelease && (
          <Link
            href={`/r/${focusedRelease.slug}`}
            className="group relative z-20 -mt-4 mb-5 flex flex-col items-center text-center text-white"
          >
            <p className="font-mono text-[10px] tracking-[0.22em] text-white/80 uppercase sm:text-[11px]">
              {focusedRelease.venue
                ? `${focusedRelease.venue}  /  `
                : ""}
              {formatReleaseDate(focusedRelease.release_date)}
              {`  /  ${focusedRelease.release_type}`}
            </p>
            <div className="mt-1 flex items-center gap-2">
              <span className="font-serif text-3xl tracking-tight text-white transition-colors group-hover:text-[#F7C7A3] sm:text-5xl">
                {focusedRelease.title}
              </span>
              <ArrowUpRight className="h-5 w-5 text-white/75 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F7C7A3]" />
            </div>
          </Link>
        )}
      </div>

      {/* Bottom Two-Line Serif Statement + Superscripts + Tooltip + Counters */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-6 sm:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <h1 className="font-serif text-3xl leading-[1.15] tracking-tight text-[#141413] sm:text-5xl lg:text-[3.25rem]">
              Curating{" "}
              <Link
                href="#catalogue"
                className="underline decoration-[#2563EB] decoration-2 underline-offset-4 transition-colors hover:text-[#2563EB]"
              >
                upcoming
              </Link>
              <sup className="ml-0.5 font-mono text-[10px] text-[#666560]">
                01
              </sup>{" "}
              premieres,{" "}
              <Link
                href="#archive"
                className="underline decoration-[#E86A33] decoration-2 underline-offset-4 transition-colors hover:text-[#E86A33]"
              >
                archival
              </Link>
              <sup className="ml-0.5 font-mono text-[10px] text-[#666560]">
                02
              </sup>{" "}
              editions
              <br className="hidden sm:inline" /> and{" "}
              <Link
                href="#catalogue"
                className="underline decoration-[#D97706] decoration-2 underline-offset-4 transition-colors hover:text-[#D97706]"
              >
                timeless
              </Link>
              <sup className="ml-0.5 font-mono text-[10px] text-[#666560]">
                03
              </sup>{" "}
              records. Or just{" "}
              <span
                className="relative inline-block"
                onMouseEnter={() => setShowScheduleTooltip(true)}
                onMouseLeave={() => setShowScheduleTooltip(false)}
              >
                <Link
                  href="#calendar"
                  className="underline decoration-[#141413] decoration-2 underline-offset-4"
                >
                  explore the schedule
                </Link>
                <sup className="ml-0.5 font-mono text-[10px] text-[#666560]">
                  04
                </sup>
                .

                <AnimatePresence>
                  {showScheduleTooltip && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.18 }}
                      className="pointer-events-none absolute bottom-full left-0 z-30 mb-3 w-72 rounded-xl bg-[#141413] p-4 text-left text-white shadow-2xl"
                    >
                      <p className="font-sans text-sm font-semibold text-white">
                        Looking for a drop date?
                      </p>
                      <p className="mt-1 font-sans text-xs leading-relaxed text-white/75">
                        Jump to the interactive release calendar or add a new
                        release cover directly on any date.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </span>
            </h1>
          </motion.div>

          {/* Bottom-Right Ticking Metric Counters */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="flex shrink-0 items-end gap-7 sm:gap-9"
          >
            <div>
              <p className="font-sans text-2xl font-normal tracking-tight tabular-nums text-[#141413] sm:text-4xl">
                {String(totalDisplay).padStart(2, "0")}
                <span>+</span>
              </p>
              <p className="mt-1 font-mono text-[10px] tracking-[0.18em] text-[#666560] uppercase">
                RELEASES
              </p>
            </div>
            <div>
              <p className="font-sans text-2xl font-normal tracking-tight tabular-nums text-[#141413] sm:text-4xl">
                {String(upcomingDisplay).padStart(2, "0")}
              </p>
              <p className="mt-1 font-mono text-[10px] tracking-[0.18em] text-[#666560] uppercase">
                UPCOMING
              </p>
            </div>
            <div>
              <p className="font-sans text-2xl font-normal tracking-tight tabular-nums text-[#141413] sm:text-4xl">
                {String(pastDisplay).padStart(2, "0")}
              </p>
              <p className="mt-1 font-mono text-[10px] tracking-[0.18em] text-[#666560] uppercase">
                ARCHIVED
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
