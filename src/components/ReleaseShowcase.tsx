"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Search, X } from "lucide-react";
import type { Release } from "@/types/release";
import {
  formatReleaseDate,
  getLocalTodayString,
  getStreamingLinks,
  isUpcomingRelease,
} from "@/lib/releases";

interface ReleaseShowcaseProps {
  releases: Release[];
}

type StatusFilter = "all" | "upcoming" | "past";
type TypeFilter = "All" | "Album" | "EP" | "Single";

const emptySubscribe = () => () => {};

export function ReleaseShowcase({ releases }: ReleaseShowcaseProps) {
  const today = useSyncExternalStore(
    emptySubscribe,
    () => getLocalTodayString(),
    () => "2026-12-16"
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const counts = useMemo(() => {
    const up = releases.filter((r) => isUpcomingRelease(r, today)).length;
    return {
      all: releases.length,
      upcoming: up,
      past: releases.length - up,
    };
  }, [releases, today]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return releases.filter((r) => {
      const upcoming = isUpcomingRelease(r, today);
      if (statusFilter === "upcoming" && !upcoming) return false;
      if (statusFilter === "past" && upcoming) return false;
      if (typeFilter !== "All" && r.release_type !== typeFilter) return false;
      if (q) {
        const hay =
          `${r.title} ${r.artist_name} ${r.genre ?? ""} ${r.release_type}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [releases, today, statusFilter, typeFilter, searchQuery]);

  const upcomingItems = useMemo(
    () =>
      filtered
        .filter((r) => isUpcomingRelease(r, today))
        .sort((a, b) => a.release_date.localeCompare(b.release_date)),
    [filtered, today]
  );

  const pastItems = useMemo(
    () =>
      filtered
        .filter((r) => !isUpcomingRelease(r, today))
        .sort((a, b) => b.release_date.localeCompare(a.release_date)),
    [filtered, today]
  );

  return (
    <section
      id="catalogue"
      className="border-b border-[#E5E2DC] bg-[#F7F5F0] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* Section Intro Banner (avivashishta.com/projects style) */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#E5E2DC] pb-10 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] tracking-[0.2em] text-[#E86A33] uppercase">
              CATALOGUE · PRODUCTS OF SOUND
            </p>
            <h2 className="mt-3 font-serif text-4xl tracking-tight text-[#141413] sm:text-6xl">
              Releases,{" "}
              <span className="italic text-[#666560]">from studio to stream.</span>
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[#666560]">
            Upcoming premieres presented as full editorial capsules, followed by
            our complete archival grid of past records.
          </p>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Filter releases by status"
              className="inline-flex rounded-full border border-[#E5E2DC] bg-white p-1"
            >
              {(
                [
                  { id: "all", label: "All", count: counts.all },
                  { id: "upcoming", label: "Upcoming", count: counts.upcoming },
                  { id: "past", label: "Past", count: counts.past },
                ] as const
              ).map((tab) => {
                const active = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setStatusFilter(tab.id)}
                    className={`cursor-pointer rounded-full px-4 py-1.5 font-mono text-xs transition-all ${
                      active
                        ? "bg-[#141413] font-medium text-white"
                        : "text-[#666560] hover:text-[#141413]"
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                );
              })}
            </div>

            <div className="inline-flex flex-wrap items-center gap-1.5">
              {(["All", "Album", "EP", "Single"] as const).map((type) => {
                const active = typeFilter === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setTypeFilter(type)}
                    className={`cursor-pointer rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors ${
                      active
                        ? "border-[#E86A33] bg-[#E86A33]/10 font-medium text-[#E86A33]"
                        : "border-[#E5E2DC] bg-white text-[#666560] hover:border-[#141413]/30 hover:text-[#141413]"
                    }`}
                  >
                    {type === "All" ? "All Formats" : type}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[#666560]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, artist, genre..."
              aria-label="Search releases"
              className="w-full rounded-full border border-[#E5E2DC] bg-white py-2 pr-8 pl-9 text-xs text-[#141413] placeholder:text-[#666560]/60 focus:border-[#141413] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-[#666560] hover:text-[#141413]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Empty State */}
        {filtered.length === 0 ? (
          <div className="mt-14 rounded-3xl border border-dashed border-[#D6D2C9] bg-white/60 px-6 py-16 text-center">
            <p className="font-serif text-2xl text-[#141413]">
              No releases match your filter.
            </p>
            <p className="mt-2 text-sm text-[#666560]">
              Try clearing your search or switching formats.
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("all");
                setTypeFilter("All");
                setSearchQuery("");
              }}
              className="mt-6 cursor-pointer rounded-full bg-[#141413] px-5 py-2 text-xs font-medium text-white"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-14 space-y-20">
            {/* UPCOMING RELEASES — Stacked Showcase Cards (avivashishta.com/projects style) */}
            {upcomingItems.length > 0 && (
              <div>
                <div className="mb-8 flex items-baseline justify-between">
                  <h3 className="font-serif text-3xl text-[#141413] sm:text-4xl">
                    Upcoming premieres
                  </h3>
                  <span className="font-mono text-xs text-[#E86A33]">
                    {upcomingItems.length} SCHEDULED
                  </span>
                </div>

                <div className="space-y-6">
                  {upcomingItems.map((release, idx) => {
                    const links = getStreamingLinks(release);
                    return (
                      <motion.article
                        key={release.id}
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-60px" }}
                        transition={{
                          duration: 0.55,
                          delay: idx * 0.05,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="group grid grid-cols-1 overflow-hidden rounded-3xl border border-[#E5E2DC] bg-white shadow-[0_8px_30px_rgba(20,20,19,0.04)] transition-shadow hover:shadow-[0_18px_45px_rgba(20,20,19,0.08)] lg:grid-cols-12"
                      >
                        {/* Left Editorial Info */}
                        <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-7">
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] tracking-wider uppercase">
                              <span className="rounded-full bg-[#E86A33]/12 px-2.5 py-0.5 font-semibold text-[#E86A33]">
                                UPCOMING
                              </span>
                              <span className="text-[#666560]">
                                {formatReleaseDate(release.release_date)} ·{" "}
                                {release.release_type}
                              </span>
                              {release.genre && (
                                <span className="text-[#666560]">
                                  · {release.genre}
                                </span>
                              )}
                            </div>

                            <Link
                              href={`/r/${release.slug}`}
                              className="mt-4 block font-serif text-4xl leading-none tracking-tight text-[#141413] transition-colors group-hover:text-[#E86A33] sm:text-5xl"
                            >
                              {release.title}
                            </Link>
                            <p className="mt-2 text-base font-medium text-[#666560]">
                              {release.artist_name}
                            </p>

                            {release.promotional_headline && (
                              <p className="mt-5 font-serif text-xl italic text-[#141413]">
                                &ldquo;{release.promotional_headline}&rdquo;
                              </p>
                            )}

                            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#666560]">
                              {release.description}
                            </p>
                          </div>

                          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E2DC] pt-6">
                            <div className="flex flex-wrap gap-2">
                              {links.map((link) => (
                                <a
                                  key={link.key}
                                  href={link.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded-md border border-[#E5E2DC] bg-[#F7F5F0] px-2.5 py-1 font-mono text-[11px] text-[#141413] transition-colors hover:border-[#141413]"
                                >
                                  {link.label}
                                </a>
                              ))}
                            </div>

                            <Link
                              href={`/r/${release.slug}`}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#141413] px-4 py-2 font-mono text-[11px] font-medium text-white transition-transform hover:scale-[1.02]"
                            >
                              <span>OPEN CAPSULE</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </div>

                        {/* Right Visual Artwork Preview */}
                        <Link
                          href={`/r/${release.slug}`}
                          className="relative flex items-center justify-center bg-[#EFECE6] p-6 sm:p-10 lg:col-span-5"
                        >
                          <div className="aspect-square w-full max-w-[320px] overflow-hidden rounded-2xl border border-black/10 bg-white shadow-xl transition-transform duration-500 group-hover:scale-[1.03] group-hover:-rotate-1">
                            <img
                              src={release.artwork_url}
                              alt={`${release.title} by ${release.artist_name}`}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        </Link>
                      </motion.article>
                    );
                  })}
                </div>
              </div>
            )}

            {/* PAST RELEASES ARCHIVE — 3-Column Bento Grid (Side Projects grid style) */}
            {pastItems.length > 0 && (
              <div id="archive">
                <div className="mb-8 flex items-baseline justify-between">
                  <h3 className="font-serif text-3xl text-[#141413] sm:text-4xl">
                    Past releases archive
                  </h3>
                  <span className="font-mono text-xs text-[#666560]">
                    {pastItems.length} RECORDS
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {pastItems.map((release, idx) => {
                    const links = getStreamingLinks(release);
                    return (
                      <motion.article
                        key={release.id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-40px" }}
                        transition={{
                          duration: 0.45,
                          delay: idx * 0.05,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="group flex flex-col justify-between rounded-2xl border border-[#E5E2DC] bg-white p-4 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_35px_rgba(20,20,19,0.07)]"
                      >
                        <div>
                          <Link
                            href={`/r/${release.slug}`}
                            className="block aspect-[4/3] overflow-hidden rounded-xl border border-[#E5E2DC] bg-[#EFECE6]"
                          >
                            <img
                              src={release.artwork_url}
                              alt={`${release.title} by ${release.artist_name}`}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </Link>

                          <div className="mt-4 px-1">
                            <div className="flex items-center justify-between font-mono text-[10px] tracking-wider text-[#666560] uppercase">
                              <span>
                                {formatReleaseDate(release.release_date)} ·{" "}
                                {release.release_type}
                              </span>
                              {release.genre && (
                                <span className="truncate">{release.genre}</span>
                              )}
                            </div>

                            <Link
                              href={`/r/${release.slug}`}
                              className="mt-2 block font-serif text-2xl leading-tight text-[#141413] transition-colors group-hover:text-[#2563EB]"
                            >
                              {release.title}
                            </Link>
                            <p className="mt-0.5 text-xs font-medium text-[#666560]">
                              {release.artist_name}
                            </p>
                            <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#666560]">
                              {release.description}
                            </p>
                          </div>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E2DC] px-1 pt-3.5">
                          <div className="flex flex-wrap gap-1.5">
                            {links.slice(0, 3).map((link) => (
                              <a
                                key={link.key}
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-md border border-[#E5E2DC] bg-[#F7F5F0] px-2 py-0.5 font-mono text-[10px] text-[#141413] transition-colors hover:border-[#141413]"
                              >
                                {link.label}
                              </a>
                            ))}
                          </div>

                          <Link
                            href={`/r/${release.slug}`}
                            className="inline-flex items-center gap-1 font-mono text-[10px] font-medium tracking-wider text-[#141413] uppercase hover:text-[#E86A33]"
                          >
                            <span>CAPSULE</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </Link>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
