"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";

const navItems = [
  { label: "Catalogue", href: "/#catalogue" },
  { label: "Calendar", href: "/#calendar" },
  { label: "Archive", href: "/#archive" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [headerHovered, setHeaderHovered] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F7F5F0]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-8">
        {/* Left: Hovering switches to "Curating sound & timeline." like Avi's header */}
        <div
          className="relative flex min-w-[280px] items-center"
          onMouseEnter={() => setHeaderHovered(true)}
          onMouseLeave={() => setHeaderHovered(false)}
        >
          <AnimatePresence mode="wait" initial={false}>
            {headerHovered ? (
              <motion.div
                key="tagline"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
              >
                <Link
                  href="/"
                  className="font-serif text-2xl tracking-tight text-[#141413]"
                >
                  Curating sound &amp; timeline.
                </Link>
              </motion.div>
            ) : (
              <motion.div
                key="brand"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="flex items-center gap-4"
              >
                <Link
                  href="/"
                  className="font-serif text-2xl tracking-tight text-[#141413]"
                >
                  RELEASED<span className="text-[#E86A33]">.</span>
                </Link>

                <nav
                  aria-label="Primary navigation"
                  className="hidden items-center gap-3 text-sm text-[#666560] md:flex"
                >
                  {navItems.map((item) => (
                    <span key={item.href} className="flex items-center gap-3">
                      <span className="text-black/20">/</span>
                      <Link
                        href={item.href}
                        className="transition-colors hover:text-[#141413]"
                      >
                        {item.label}
                      </Link>
                    </span>
                  ))}
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: Listener / Schedule */}
        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-2 text-sm sm:flex">
            <Link
              href="/#catalogue"
              className="text-[#141413] underline decoration-[#141413] underline-offset-4"
            >
              Listener
            </Link>
            <span className="text-black/25">/</span>
            <Link
              href="/#calendar"
              className="text-[#666560] transition-colors hover:text-[#141413]"
            >
              Schedule
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-[#141413] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-black/[0.06] bg-[#F7F5F0] px-4 py-3 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm text-[#141413] hover:bg-black/[0.04]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
