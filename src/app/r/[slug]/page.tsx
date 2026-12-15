import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Disc3,
  Hash,
  Sparkles,
} from "lucide-react";
import {
  formatReleaseDate,
  getAllReleases,
  getReleaseBySlug,
  getStreamingLinks,
} from "@/lib/releases";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CopyCaptionButton } from "@/components/CopyCaptionButton";
import { ReleaseStatusBadge } from "@/components/ReleaseStatusBadge";

export function generateStaticParams() {
  return getAllReleases().map((release) => ({
    slug: release.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const release = getReleaseBySlug(slug);

  if (!release) {
    return {
      title: "Release Not Found — RELEASED.",
    };
  }

  return {
    title: `${release.title} by ${release.artist_name} — RELEASED.`,
    description: release.description,
  };
}

export default async function ReleaseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const release = getReleaseBySlug(slug);

  if (!release) {
    notFound();
  }

  const allReleases = getAllReleases();
  const currentIndex = allReleases.findIndex((r) => r.slug === release.slug);
  const nextRelease =
    currentIndex >= 0
      ? allReleases[(currentIndex + 1) % allReleases.length]
      : undefined;

  const streamingLinks = getStreamingLinks(release);

  const captionWithTags = [
    release.instagram_caption,
    release.hashtags?.map((t) => `#${t}`).join(" "),
  ]
    .filter(Boolean)
    .join("\n\n");

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#141413]">
      <Navbar />

      <main className="border-b border-[#E5E2DC]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-20">
          <Link
            href="/#catalogue"
            className="inline-flex items-center gap-2 rounded-full border border-[#E5E2DC] bg-white px-4 py-1.5 font-mono text-xs text-[#666560] transition-colors hover:border-[#141413] hover:text-[#141413]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Catalogue</span>
          </Link>

          <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left Artwork Frame */}
            <div className="lg:col-span-5">
              <div className="sticky top-24 rounded-3xl border border-[#E5E2DC] bg-white p-4 shadow-[0_12px_40px_rgba(20,20,19,0.06)]">
                <div className="aspect-square overflow-hidden rounded-2xl border border-[#E5E2DC] bg-[#EFECE6]">
                  <img
                    src={release.artwork_url}
                    alt={`${release.title} by ${release.artist_name}`}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="mt-4 flex items-center justify-between px-1 font-mono text-xs text-[#666560]">
                  <span className="flex items-center gap-2">
                    <Disc3 className="h-3.5 w-3.5 text-[#E86A33]" />
                    <span>{release.release_type}</span>
                  </span>
                  <span>{formatReleaseDate(release.release_date)}</span>
                </div>
              </div>
            </div>

            {/* Right Editorial Details */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                <ReleaseStatusBadge releaseDate={release.release_date} />

                {release.genre && (
                  <span className="rounded-full border border-[#E5E2DC] bg-white px-3 py-1 font-mono text-[11px] text-[#666560]">
                    {release.genre}
                  </span>
                )}

                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2DC] bg-white px-3 py-1 font-mono text-[11px] text-[#666560]">
                  <Calendar className="h-3 w-3 text-[#E86A33]" />
                  {formatReleaseDate(release.release_date, "long")}
                </span>
              </div>

              <h1 className="mt-6 font-serif text-5xl leading-[0.95] tracking-tight text-[#141413] sm:text-7xl">
                {release.title}
              </h1>
              <p className="mt-3 text-xl font-medium text-[#666560] sm:text-2xl">
                {release.artist_name}
              </p>

              {release.promotional_headline && (
                <div className="mt-8 rounded-2xl border border-[#E86A33]/30 bg-white p-5">
                  <div className="flex items-center gap-2 font-mono text-[11px] tracking-widest text-[#E86A33] uppercase">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Editorial Note</span>
                  </div>
                  <p className="mt-2 font-serif text-2xl text-[#141413]">
                    {release.promotional_headline}
                  </p>
                  {release.promotional_description && (
                    <p className="mt-2 text-sm leading-relaxed text-[#666560]">
                      {release.promotional_description}
                    </p>
                  )}
                </div>
              )}

              <div className="mt-8 border-t border-[#E5E2DC] pt-8">
                <h2 className="font-mono text-xs tracking-[0.2em] text-[#666560] uppercase">
                  About the Release
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#141413]/90">
                  {release.description}
                </p>
              </div>

              {streamingLinks.length > 0 && (
                <div className="mt-10 border-t border-[#E5E2DC] pt-8">
                  <h2 className="font-mono text-xs tracking-[0.2em] text-[#666560] uppercase">
                    Listen &amp; Stream
                  </h2>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {streamingLinks.map((link) => (
                      <a
                        key={link.key}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-2 rounded-full border border-[#E5E2DC] bg-white px-5 py-2.5 text-sm font-medium text-[#141413] transition-all hover:border-[#141413] hover:bg-[#141413] hover:text-white"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {(release.instagram_caption ||
                (release.hashtags && release.hashtags.length > 0)) && (
                <div className="mt-10 rounded-3xl border border-[#E5E2DC] bg-white p-6">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-xs tracking-[0.2em] text-[#666560] uppercase">
                      Press &amp; Social Caption
                    </span>
                    {captionWithTags && (
                      <CopyCaptionButton text={captionWithTags} />
                    )}
                  </div>

                  {release.instagram_caption && (
                    <p className="mt-4 text-sm leading-relaxed text-[#141413]">
                      &ldquo;{release.instagram_caption}&rdquo;
                    </p>
                  )}

                  {release.hashtags && release.hashtags.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {release.hashtags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 rounded-full border border-[#E5E2DC] bg-[#F7F5F0] px-2.5 py-1 font-mono text-[11px] text-[#E86A33]"
                        >
                          <Hash className="h-3 w-3" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {nextRelease && nextRelease.slug !== release.slug && (
                <div className="mt-12 border-t border-[#E5E2DC] pt-8">
                  <Link
                    href={`/r/${nextRelease.slug}`}
                    className="group flex items-center justify-between rounded-2xl border border-[#E5E2DC] bg-white p-4 transition-colors hover:border-[#141413]"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={nextRelease.artwork_url}
                        alt={nextRelease.title}
                        className="h-14 w-14 rounded-xl object-cover"
                      />
                      <div>
                        <p className="font-mono text-[10px] tracking-widest text-[#666560] uppercase">
                          Next in Catalogue
                        </p>
                        <p className="font-serif text-xl text-[#141413] transition-colors group-hover:text-[#E86A33]">
                          {nextRelease.title}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-5 w-5 text-[#666560] transition-colors group-hover:text-[#141413]" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer releases={allReleases} />
    </div>
  );
}
