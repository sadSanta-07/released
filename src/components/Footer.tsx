"use client";

import Link from "next/link";
import { ArrowRight, ArrowUp } from "lucide-react";
import type { Release } from "@/types/release";

interface FooterProps {
  releases: Release[];
}

export function Footer({ releases }: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer
      id="colophon"
      className="bg-[#F7F5F0] pt-20 pb-10 text-[#141413]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* Top Row: Exact "Have something to build?" + "TELL ME ABOUT IT ->" */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#E5E2DC] pb-16 sm:flex-row sm:items-end">
          <h2 className="font-serif text-4xl tracking-tight text-[#141413] sm:text-6xl">
            Have a record to{" "}
            <span className="italic text-[#666560]">release?</span>
          </h2>

          <Link
            href="/#catalogue"
            className="group inline-flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-[#141413] uppercase transition-colors hover:text-[#E86A33]"
          >
            <span>EXPLORE THE CATALOGUE</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Bottom Links Row (matching 00:21–00:22) */}
        <div className="flex flex-col justify-between gap-6 pt-8 text-xs text-[#666560] sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/#overview" className="hover:text-[#141413]">
              Overview
            </Link>
            <Link href="/#catalogue" className="hover:text-[#141413]">
              Catalogue
            </Link>
            <Link href="/#calendar" className="hover:text-[#141413]">
              Calendar
            </Link>
            <Link href="/#archive" className="hover:text-[#141413]">
              Archive
            </Link>
            {releases.slice(0, 4).map((r) => (
              <Link
                key={r.id}
                href={`/r/${r.slug}`}
                className="hover:text-[#E86A33]"
              >
                {r.title}
              </Link>
            ))}
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex w-fit cursor-pointer items-center gap-1.5 font-mono text-[11px] text-[#141413] uppercase transition-colors hover:text-[#E86A33]"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
