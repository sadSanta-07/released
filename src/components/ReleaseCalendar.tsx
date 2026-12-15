"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Plus,
  X,
} from "lucide-react";
import type { Release } from "@/types/release";
import {
  formatReleaseDate,
  getLocalTodayString,
  getStreamingLinks,
  isUpcomingRelease,
} from "@/lib/releases";
import { createReleaseInSupabase } from "@/lib/supabaseReleases";

interface ReleaseCalendarProps {
  releases: Release[];
  onAddRelease?: (release: Release) => void;
}

const emptySubscribe = () => () => {};

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const SHORT_MONTHS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

export function ReleaseCalendar({
  releases,
  onAddRelease,
}: ReleaseCalendarProps) {
  const today = useSyncExternalStore(
    emptySubscribe,
    () => getLocalTodayString(),
    () => "2026-12-16"
  );
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11);
  const [selectedDate, setSelectedDate] = useState<string>("2026-12-26");

  // Add Release Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [artistName, setArtistName] = useState("");
  const [releaseType, setReleaseType] = useState<"Single" | "EP" | "Album">(
    "Single"
  );
  const [genre, setGenre] = useState("");
  const [venue, setVenue] = useState("");
  const [description, setDescription] = useState("");
  const [artworkUrl, setArtworkUrl] = useState("/releases/show me love.jpg");
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const releasesByDate = useMemo(() => {
    const map = new Map<string, Release[]>();
    for (const release of releases) {
      const existing = map.get(release.release_date) ?? [];
      existing.push(release);
      map.set(release.release_date, existing);
    }
    return map;
  }, [releases]);

  const activeMonths = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ year: number; month: number; label: string }> = [];
    const sorted = [...releases].sort((a, b) =>
      a.release_date.localeCompare(b.release_date)
    );
    for (const r of sorted) {
      const [yStr, mStr] = r.release_date.split("-");
      const key = `${yStr}-${mStr}`;
      if (!seen.has(key)) {
        seen.add(key);
        const y = Number(yStr);
        const m = Number(mStr) - 1;
        list.push({
          year: y,
          month: m,
          label: `${SHORT_MONTHS[m]} ${y}`,
        });
      }
    }
    return list;
  }, [releases]);

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null; dateStr: string | null }> = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ day: null, dateStr: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      cells.push({ day: d, dateStr });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const selectMonthAndFirstRelease = (year: number, month: number) => {
    setViewYear(year);
    setViewMonth(month);
    const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
    const firstInMonth = [...releases]
      .sort((a, b) => a.release_date.localeCompare(b.release_date))
      .find((r) => r.release_date.startsWith(prefix));
    if (firstInMonth) {
      setSelectedDate(firstInMonth.release_date);
    }
  };

  const selectedReleases = releasesByDate.get(selectedDate) ?? [];
  const activeRelease = selectedReleases[0] ?? releases[0];

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      selectMonthAndFirstRelease(viewYear - 1, 11);
    } else {
      selectMonthAndFirstRelease(viewYear, viewMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      selectMonthAndFirstRelease(viewYear + 1, 0);
    } else {
      selectMonthAndFirstRelease(viewYear, viewMonth + 1);
    }
  };

  const timelineReleases = useMemo(
    () =>
      [...releases].sort((a, b) =>
        a.release_date.localeCompare(b.release_date)
      ),
    [releases]
  );

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setArtworkUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateRelease = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !artistName.trim()) return;
    setSubmitting(true);
    setStatusMessage(null);

    const { release, persistedToSupabase } = await createReleaseInSupabase({
      title: title.trim(),
      artist_name: artistName.trim(),
      release_type: releaseType,
      genre: genre.trim() || undefined,
      release_date: selectedDate,
      description:
        description.trim() ||
        `Scheduled ${releaseType.toLowerCase()} premiere by ${artistName.trim()}.`,
      artwork_url: artworkUrl.trim() || "/releases/banner.jpg",
      venue: venue.trim() || undefined,
    });

    onAddRelease?.(release);
    setSubmitting(false);
    setModalOpen(false);
    setTitle("");
    setArtistName("");
    setGenre("");
    setVenue("");
    setDescription("");
    setStatusMessage(
      persistedToSupabase
        ? `Published "${release.title}" to Supabase & showcase.`
        : `Added "${release.title}" to ${formatReleaseDate(selectedDate)} (saved locally).`
    );
  };

  return (
    <section
      id="calendar"
      className="border-b border-[#E5E2DC] bg-[#F7F5F0] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* Painterly Sunset Banner Card using comet-x-banner.jpg */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl border border-[#E5E2DC] p-8 sm:p-12"
        >
          <img
            src="/releases/comet-x-banner.jpg"
            alt="Sunset coastal banner"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#F7F5F0]/90 via-[#F7F5F0]/40 to-transparent"
          />
          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[11px] tracking-[0.22em] text-[#141413]/75 uppercase">
                SCHEDULE · DROP TIMELINE
              </p>
              <h2 className="mt-2 font-serif text-5xl tracking-tight text-[#141413] sm:text-7xl">
                Calendar<span className="text-[#E86A33]">.</span>
              </h2>
            </div>
            <div className="flex flex-col items-start gap-3 md:items-end">
              <p className="max-w-md text-sm leading-relaxed text-[#141413]/85 md:text-right">
                Click any date to inspect scheduled drops or add your own
                release cover, venue, and description directly to the calendar.
              </p>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#141413] px-5 py-2.5 font-mono text-xs font-medium text-white shadow-md transition-transform hover:scale-[1.02]"
              >
                <Plus className="h-3.5 w-3.5 text-[#E86A33]" />
                <span>ADD RELEASE ON {formatReleaseDate(selectedDate)}</span>
              </button>
            </div>
          </div>
        </motion.div>

        {statusMessage && (
          <div className="mt-5 flex items-center justify-between rounded-2xl border border-[#E86A33]/35 bg-white px-4 py-3 text-xs text-[#141413]">
            <span>{statusMessage}</span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="cursor-pointer text-[#666560] hover:text-[#141413]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Quick-Jump Month Pills */}
        <div className="mt-8 flex flex-wrap items-center gap-2">
          <span className="mr-1 font-mono text-[11px] tracking-wider text-[#666560] uppercase">
            Active Months:
          </span>
          {activeMonths.map((m) => {
            const isCurrent = m.year === viewYear && m.month === viewMonth;
            return (
              <button
                key={m.label}
                type="button"
                onClick={() => selectMonthAndFirstRelease(m.year, m.month)}
                className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                  isCurrent
                    ? "border-[#141413] bg-[#141413] font-medium text-white"
                    : "border-[#E5E2DC] bg-white text-[#666560] hover:border-[#141413]/30 hover:text-[#141413]"
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        {/* Main 12-Col Grid: Calendar + Selected Date Capsule */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Calendar Grid (7 cols) */}
          <div className="rounded-3xl border border-[#E5E2DC] bg-white p-5 shadow-xs sm:p-7 lg:col-span-7">
            <div className="flex items-center justify-between pb-6">
              <div className="flex items-center gap-2.5">
                <CalendarIcon className="h-4 w-4 text-[#E86A33]" />
                <h3 className="font-serif text-2xl text-[#141413] sm:text-3xl">
                  {MONTH_NAMES[viewMonth]}{" "}
                  <span className="font-mono text-base text-[#666560]">
                    {viewYear}
                  </span>
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="Previous month"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E5E2DC] bg-[#F7F5F0] text-[#141413] transition-colors hover:border-[#141413]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="Next month"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E5E2DC] bg-[#F7F5F0] text-[#141413] transition-colors hover:border-[#141413]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 pb-2 text-center font-mono text-[10px] tracking-widest text-[#666560]">
              {WEEKDAYS.map((day) => (
                <div key={day} className="py-1">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {calendarCells.map((cell, idx) => {
                if (!cell.day || !cell.dateStr) {
                  return <div key={`empty-${idx}`} className="aspect-square" />;
                }

                const dayReleases = releasesByDate.get(cell.dateStr) ?? [];
                const hasRelease = dayReleases.length > 0;
                const isSelected = cell.dateStr === selectedDate;
                const isToday = cell.dateStr === today;

                return (
                  <button
                    key={cell.dateStr}
                    type="button"
                    onClick={() => setSelectedDate(cell.dateStr!)}
                    className={`relative flex aspect-square cursor-pointer flex-col items-start justify-between rounded-2xl border p-2 text-left transition-all ${
                      isSelected
                        ? "border-[#E86A33] bg-[#E86A33]/10"
                        : hasRelease
                          ? "border-[#E86A33]/40 bg-[#F7F5F0] hover:border-[#E86A33]"
                          : isToday
                            ? "border-[#141413]/40 bg-[#F7F5F0]/80"
                            : "border-[#E5E2DC]/80 bg-white hover:border-[#141413]/25"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          isSelected || hasRelease
                            ? "font-semibold text-[#141413]"
                            : "text-[#666560]"
                        }`}
                      >
                        {String(cell.day).padStart(2, "0")}
                      </span>
                      {isToday && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#141413]" />
                      )}
                    </div>

                    {hasRelease && (
                      <div className="flex w-full items-center justify-between gap-1">
                        <img
                          src={dayReleases[0].artwork_url}
                          alt={dayReleases[0].title}
                          className="h-5 w-5 rounded-md object-cover sm:h-6 sm:w-6"
                        />
                        <span className="h-2 w-2 shrink-0 rounded-full bg-[#E86A33]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Date Capsule (5 cols) */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#E5E2DC] bg-white p-6 shadow-xs lg:col-span-5">
            {releasesByDate.has(selectedDate) && activeRelease ? (
              <div>
                <div className="flex items-center justify-between border-b border-[#E5E2DC] pb-4">
                  <span className="font-mono text-xs tracking-wider text-[#666560] uppercase">
                    {formatReleaseDate(selectedDate, "long")}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider uppercase ${
                      isUpcomingRelease(activeRelease, today)
                        ? "bg-[#E86A33]/12 text-[#E86A33]"
                        : "bg-[#EFECE6] text-[#666560]"
                    }`}
                  >
                    {isUpcomingRelease(activeRelease, today)
                      ? "Upcoming"
                      : "Released"}
                  </span>
                </div>

                <Link
                  href={`/r/${activeRelease.slug}`}
                  className="group mt-5 block overflow-hidden rounded-2xl border border-[#E5E2DC] bg-[#EFECE6]"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    <img
                      src={activeRelease.artwork_url}
                      alt={`${activeRelease.title} cover`}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </Link>

                <div className="mt-5">
                  <p className="font-mono text-[11px] text-[#E86A33]">
                    {activeRelease.release_type}
                    {activeRelease.genre ? ` · ${activeRelease.genre}` : ""}
                    {activeRelease.venue ? ` · ${activeRelease.venue}` : ""}
                  </p>
                  <h3 className="mt-1.5 font-serif text-3xl leading-tight text-[#141413]">
                    {activeRelease.title}
                  </h3>
                  <p className="mt-0.5 text-sm font-medium text-[#666560]">
                    {activeRelease.artist_name}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#666560]">
                    {activeRelease.description}
                  </p>
                </div>

                {getStreamingLinks(activeRelease).length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {getStreamingLinks(activeRelease).map((link) => (
                      <a
                        key={link.key}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-md border border-[#E5E2DC] bg-[#F7F5F0] px-2.5 py-1 font-mono text-[10px] text-[#141413] uppercase transition-colors hover:border-[#141413]"
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                <p className="font-mono text-xs tracking-wider text-[#666560] uppercase">
                  {formatReleaseDate(selectedDate, "long")}
                </p>
                <h3 className="mt-2 font-serif text-3xl text-[#141413]">
                  Open drop slot
                </h3>
                <p className="mt-2 max-w-xs text-sm text-[#666560]">
                  No release scheduled for this date yet. Add a cover, venue,
                  and description to publish it on this date.
                </p>
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#141413] px-5 py-2.5 font-mono text-xs font-medium text-white"
                >
                  <Plus className="h-3.5 w-3.5 text-[#E86A33]" />
                  <span>ADD COVER &amp; DETAILS</span>
                </button>
              </div>
            )}

            {releasesByDate.has(selectedDate) && activeRelease && (
              <div className="mt-6 flex flex-col gap-2.5 border-t border-[#E5E2DC] pt-5">
                <Link
                  href={`/r/${activeRelease.slug}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#141413] px-5 py-3 font-mono text-xs font-medium text-white transition-transform hover:scale-[1.01]"
                >
                  <span>OPEN RELEASE CAPSULE</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#E5E2DC] bg-[#F7F5F0] px-5 py-2 font-mono text-[11px] text-[#141413] transition-colors hover:border-[#141413]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>ADD ANOTHER ON THIS DATE</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Chronological Timeline Strip */}
        <div className="mt-8 rounded-3xl border border-[#E5E2DC] bg-white p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-mono text-[11px] tracking-[0.2em] text-[#666560] uppercase">
              CHRONOLOGICAL DROP TIMELINE
            </span>
            <span className="font-mono text-[11px] text-[#E86A33]">
              CLICK TO INSPECT
            </span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {timelineReleases.map((r) => {
              const upcoming = isUpcomingRelease(r, today);
              const isSelected = r.release_date === selectedDate;
              const [yStr, mStr] = r.release_date.split("-");

              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setViewYear(Number(yStr));
                    setViewMonth(Number(mStr) - 1);
                    setSelectedDate(r.release_date);
                  }}
                  className={`flex min-w-[205px] shrink-0 cursor-pointer items-center gap-3 rounded-2xl border p-2.5 text-left transition-all ${
                    isSelected
                      ? "border-[#E86A33] bg-[#E86A33]/8"
                      : "border-[#E5E2DC] bg-[#F7F5F0] hover:border-[#141413]/30"
                  }`}
                >
                  <img
                    src={r.artwork_url}
                    alt={r.title}
                    className="h-11 w-11 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0">
                    <p
                      className={`font-mono text-[10px] ${
                        upcoming ? "font-semibold text-[#E86A33]" : "text-[#666560]"
                      }`}
                    >
                      {formatReleaseDate(r.release_date)}
                    </p>
                    <p className="truncate font-serif text-base text-[#141413]">
                      {r.title}
                    </p>
                    <p className="truncate text-[11px] text-[#666560]">
                      {r.artist_name}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Add Release on Date Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              className="w-full max-w-lg rounded-3xl border border-[#E5E2DC] bg-[#F7F5F0] p-6 shadow-2xl sm:p-8"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#E5E2DC] pb-4">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] text-[#E86A33] uppercase">
                    SCHEDULE NEW RELEASE
                  </p>
                  <h3 className="mt-1 font-serif text-3xl text-[#141413]">
                    Add to {formatReleaseDate(selectedDate, "long")}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close modal"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#E5E2DC] bg-white text-[#141413]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleCreateRelease} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[10px] tracking-wider text-[#666560] uppercase">
                      Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Velvet Horizon"
                      className="mt-1 w-full rounded-xl border border-[#E5E2DC] bg-white px-3.5 py-2 text-sm text-[#141413] focus:border-[#141413] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] tracking-wider text-[#666560] uppercase">
                      Artist *
                    </label>
                    <input
                      type="text"
                      required
                      value={artistName}
                      onChange={(e) => setArtistName(e.target.value)}
                      placeholder="e.g. Aria & The Echo"
                      className="mt-1 w-full rounded-xl border border-[#E5E2DC] bg-white px-3.5 py-2 text-sm text-[#141413] focus:border-[#141413] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block font-mono text-[10px] tracking-wider text-[#666560] uppercase">
                      Format
                    </label>
                    <select
                      value={releaseType}
                      onChange={(e) =>
                        setReleaseType(
                          e.target.value as "Single" | "EP" | "Album"
                        )
                      }
                      className="mt-1 w-full rounded-xl border border-[#E5E2DC] bg-white px-3 py-2 text-sm text-[#141413] focus:border-[#141413] focus:outline-none"
                    >
                      <option value="Single">Single</option>
                      <option value="EP">EP</option>
                      <option value="Album">Album</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] tracking-wider text-[#666560] uppercase">
                      Date
                    </label>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#E5E2DC] bg-white px-3 py-2 text-sm text-[#141413] focus:border-[#141413] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] tracking-wider text-[#666560] uppercase">
                      Genre
                    </label>
                    <input
                      type="text"
                      value={genre}
                      onChange={(e) => setGenre(e.target.value)}
                      placeholder="Alt R&B"
                      className="mt-1 w-full rounded-xl border border-[#E5E2DC] bg-white px-3 py-2 text-sm text-[#141413] focus:border-[#141413] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] tracking-wider text-[#666560] uppercase">
                    Launch Venue / Listening Session
                  </label>
                  <input
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="e.g. Warehouse 04, Mumbai"
                    className="mt-1 w-full rounded-xl border border-[#E5E2DC] bg-white px-3.5 py-2 text-sm text-[#141413] focus:border-[#141413] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] tracking-wider text-[#666560] uppercase">
                    Cover Artwork (URL or Upload)
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="text"
                      value={artworkUrl}
                      onChange={(e) => setArtworkUrl(e.target.value)}
                      placeholder="/releases/..."
                      className="flex-1 rounded-xl border border-[#E5E2DC] bg-white px-3.5 py-2 text-sm text-[#141413] focus:border-[#141413] focus:outline-none"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E5E2DC] bg-white px-3 py-2 font-mono text-xs text-[#141413] hover:border-[#141413]">
                      <ImagePlus className="h-4 w-4 text-[#E86A33]" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] tracking-wider text-[#666560] uppercase">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Short editorial note about this drop..."
                    className="mt-1 w-full rounded-xl border border-[#E5E2DC] bg-white px-3.5 py-2 text-sm text-[#141413] focus:border-[#141413] focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="cursor-pointer rounded-full border border-[#E5E2DC] bg-white px-5 py-2 font-mono text-xs text-[#666560]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="cursor-pointer rounded-full bg-[#141413] px-6 py-2 font-mono text-xs font-medium text-white disabled:opacity-50"
                  >
                    {submitting ? "SAVING..." : "PUBLISH TO CALENDAR"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
