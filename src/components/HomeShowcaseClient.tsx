"use client";

import { useEffect, useState } from "react";
import type { Release } from "@/types/release";
import { fetchPublishedReleasesFromSupabase } from "@/lib/supabaseReleases";
import { Preloader } from "@/components/Preloader";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { ReleaseShowcase } from "@/components/ReleaseShowcase";
import { ReleaseCalendar } from "@/components/ReleaseCalendar";
import { Footer } from "@/components/Footer";

interface HomeShowcaseClientProps {
  initialReleases: Release[];
}

const LOCAL_STORAGE_KEY = "released_custom_releases_v1";

export function HomeShowcaseClient({
  initialReleases,
}: HomeShowcaseClientProps) {
  const [releases, setReleases] = useState<Release[]>(initialReleases);

  useEffect(() => {
    let active = true;

    const hydrate = async () => {
      const merged = new Map<string, Release>();
      for (const r of initialReleases) {
        merged.set(r.slug, r);
      }

      // Load any locally created releases
      try {
        const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Release[];
          for (const r of parsed) {
            merged.set(r.slug, r);
          }
        }
      } catch {
        // Ignore storage errors
      }

      // Load published releases from Supabase
      const remote = await fetchPublishedReleasesFromSupabase();
      for (const r of remote) {
        merged.set(r.slug, r);
      }

      if (active) {
        const list = Array.from(merged.values()).sort((a, b) =>
          b.release_date.localeCompare(a.release_date)
        );
        setReleases(list);
      }
    };

    hydrate();
    return () => {
      active = false;
    };
  }, [initialReleases]);

  const handleAddRelease = (newRelease: Release) => {
    setReleases((prev) => {
      const next = [newRelease, ...prev.filter((r) => r.slug !== newRelease.slug)];
      try {
        const customOnly = next.filter(
          (r) => !initialReleases.some((init) => init.slug === r.slug)
        );
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(customOnly));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#141413]">
      <Preloader releases={releases} />
      <Navbar />
      <main>
        <HeroSection releases={releases} />
        <ReleaseShowcase releases={releases} />
        <ReleaseCalendar releases={releases} onAddRelease={handleAddRelease} />
      </main>
      <Footer releases={releases} />
    </div>
  );
}
