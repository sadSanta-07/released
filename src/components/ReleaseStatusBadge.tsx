"use client";

import { useSyncExternalStore } from "react";
import { getLocalTodayString } from "@/lib/releases";

interface ReleaseStatusBadgeProps {
  releaseDate: string;
}

const emptySubscribe = () => () => {};

export function ReleaseStatusBadge({ releaseDate }: ReleaseStatusBadgeProps) {
  const today = useSyncExternalStore(
    emptySubscribe,
    () => getLocalTodayString(),
    () => "2026-12-16"
  );

  const upcoming = Boolean(releaseDate && releaseDate >= today);

  return (
    <span
      className={`rounded-full px-3 py-1 font-mono text-[11px] font-semibold tracking-wider uppercase ${
        upcoming
          ? "bg-[#E86A33]/12 text-[#E86A33]"
          : "border border-[#E5E2DC] bg-white text-[#141413]"
      }`}
    >
      {upcoming ? "Upcoming Premiere" : "Released Archive"}
    </span>
  );
}
