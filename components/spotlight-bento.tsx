"use client"

import Link from "next/link"
import { PlayIcon, Bookmark, Sparkles, ChevronRight } from "@/components/icons"
import { SafeImage } from "@/components/safe-image"
import { getBackdropUrl, getImageUrl } from "@/lib/tmdb"
import type { Movie, TVShow } from "@/lib/tmdb"
import { useContinueWatching } from "@/hooks/use-continue-watching"
import { useWatchlist } from "@/hooks/use-watchlist"
import { formatRemainingTime } from "@/lib/continue-watching"

interface SpotlightBentoProps {
    feature: Movie | TVShow | null
}

/**
 * Bento Spotlight: editorial feature card (6 cols) + Continue & My List
 * panel (6 cols) — template Discover.html section "Bento Spotlight".
 */
export function SpotlightBento({ feature }: SpotlightBentoProps) {
    const { items: continueEntries, loaded } = useContinueWatching()
    const { items: watchlist } = useWatchlist()

    const isTV = feature ? "name" in feature : false
    const featureTitle = feature ? (feature.title || (feature as any).name) : ""
    const featureDesc = (feature as any)?.overview || ""
    const featureHref = feature ? `/${isTV ? "tv" : "movie"}?id=${feature.id}` : "/movies"

    const continueItems = continueEntries.slice(0, 2)
    const listItems = watchlist.slice(0, Math.max(0, 3 - continueItems.length))

    return (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch" aria-label="Spotlight">
            {/* Feature Card */}
            <Link
                href={featureHref}
                className="lg:col-span-6 group relative rounded-3xl overflow-hidden bg-[#191528] border border-white/10 min-h-[340px] xl:min-h-[400px] flex items-end p-7"
            >
                {feature && (feature as any).backdrop_path && (
                    <>
                        <SafeImage
                            src={getBackdropUrl((feature as any).backdrop_path, "w780")}
                            fallbackSrc="/placeholder-landscape.svg"
                            alt={featureTitle}
                            fill
                            className="absolute inset-0 object-cover group-hover:scale-105 transition-transform duration-500"
                            sizes="(max-width: 1024px) 100vw, 50vw"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#100E1A] via-[#100E1A]/50 to-transparent" />
                    </>
                )}

                <div className="relative z-10 flex flex-col gap-2.5">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-3 py-1 rounded-full gradient-rose badge-mono text-[#100E1A]">
                            {isTV ? "Series Spotlight" : "Movie Spotlight"}
                        </span>
                        <span className="badge-mono text-[#FFB088]">
                            {(feature as any)?.vote_average > 0
                                ? `★ ${(feature as any).vote_average.toFixed(1)} · 4K`
                                : "4K · FREE"}
                        </span>
                    </div>
                    <h2 className="display-title text-3xl sm:text-4xl text-[#FAF8FF] tracking-wide leading-none">
                        {featureTitle || "Stream Everything Free"}
                    </h2>
                    <p className="text-xs md:text-sm text-[#A8A2C0] max-w-md line-clamp-3">
                        {featureDesc || "Thousands of blockbusters and series in 4K — no sign-up, no authorization, no strings."}
                    </p>
                </div>
            </Link>

            {/* Continue & My List Panel */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-4 rounded-3xl bg-[#191528] border border-white/10 p-6">
                <div className="flex items-center justify-between">
                    <h2 className="display-heading text-2xl text-[#FAF8FF] tracking-wide">
                        Continue &amp; My List
                    </h2>
                    <Link
                        href="/my-list"
                        className="badge-mono text-[#FF4D8D] hover:underline"
                    >
                        View All ({watchlist.length + continueEntries.length})
                    </Link>
                </div>

                <div className="flex flex-col gap-3">
                    {!loaded ? (
                        <>
                            {[0, 1, 2].map((i) => (
                                <div key={i} className="h-[74px] rounded-2xl bg-[#211C35] border border-white/5 animate-pulse" />
                            ))}
                        </>
                    ) : continueItems.length === 0 && listItems.length === 0 ? (
                        <div className="flex items-center justify-between p-4 rounded-2xl bg-[#211C35]/80 border border-white/5">
                            <div className="flex items-center gap-3.5">
                                <div className="w-11 h-11 rounded-full bg-[#FF4D8D]/15 border border-[#FF4D8D]/30 flex items-center justify-center text-[#FF4D8D]">
                                    <Sparkles className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-[#FAF8FF]">Nothing saved yet</h3>
                                    <p className="text-xs text-[#A8A2C0]">Add titles to My List to see them here</p>
                                </div>
                            </div>
                            <Link
                                href="/movies"
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF8FF] text-[#100E1A] text-xs font-bold hover:bg-[#FFB088] transition-colors"
                            >
                                <PlayIcon className="w-3 h-3 fill-current" />
                                Browse
                            </Link>
                        </div>
                    ) : (
                        <>
                            {continueItems.map((entry) => (
                                <Link
                                    key={`cw-${entry.type}-${entry.id}`}
                                    href={
                                        entry.type === "tv" && entry.season && entry.episode
                                            ? `/watch?id=${entry.id}&type=tv&season=${entry.season}&episode=${entry.episode}`
                                            : `/watch?id=${entry.id}&type=${entry.type}`
                                    }
                                    className="flex items-center justify-between p-3 rounded-2xl bg-[#211C35]/80 hover:bg-[#211C35] transition-colors border border-white/5 group"
                                >
                                    <div className="flex items-center gap-3.5 min-w-0">
                                        <div className="relative w-20 aspect-video rounded-xl overflow-hidden bg-[#2B2544] shrink-0">
                                            <SafeImage
                                                src={entry.backdrop_path ? getBackdropUrl(entry.backdrop_path, "w300") : "/placeholder-landscape.svg"}
                                                fallbackSrc="/placeholder-landscape.svg"
                                                alt={entry.title}
                                                fill
                                                className="object-cover"
                                                sizes="80px"
                                            />
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="text-sm font-bold text-[#FAF8FF] truncate group-hover:text-[#FFB088] transition-colors">
                                                {entry.title}
                                            </h3>
                                            <p className="text-xs text-[#A8A2C0] truncate">
                                                {entry.type === "tv" && entry.season && entry.episode
                                                    ? `S${entry.season} E${entry.episode} · ${formatRemainingTime(entry.currentTime, entry.duration)} left`
                                                    : `${formatRemainingTime(entry.currentTime, entry.duration)} left`}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FAF8FF] text-[#100E1A] text-xs font-bold shrink-0 group-hover:bg-[#FFB088] transition-colors">
                                        <PlayIcon className="w-3 h-3 fill-current" />
                                        Resume
                                    </span>
                                </Link>
                            ))}

                            {listItems.map((item) => (
                                <Link
                                    key={`wl-${item.id}`}
                                    href={`/${item.media_type === "tv" ? "tv" : "movie"}?id=${item.id}`}
                                    className="flex items-center justify-between p-3 rounded-2xl bg-[#211C35]/80 hover:bg-[#211C35] transition-colors border border-white/5 group"
                                >
                                    <div className="flex items-center gap-3.5 min-w-0">
                                        <div className="relative w-20 aspect-video rounded-xl overflow-hidden bg-[#2B2544] shrink-0">
                                            <SafeImage
                                                src={item.backdrop_path ? getBackdropUrl(item.backdrop_path, "w300") : (item.poster_path ? getImageUrl(item.poster_path, "w300") : "/placeholder-landscape.svg")}
                                                fallbackSrc="/placeholder-landscape.svg"
                                                alt={item.title}
                                                fill
                                                className="object-cover"
                                                sizes="80px"
                                            />
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="text-sm font-bold text-[#FAF8FF] truncate group-hover:text-[#FFB088] transition-colors">
                                                {item.title}
                                            </h3>
                                            <p className="text-xs text-[#A8A2C0] truncate">
                                                Saved in My List{item.media_type === "tv" ? " · TV" : " · Movie"}
                                            </p>
                                        </div>
                                    </div>
                                    <Bookmark className="w-5 h-5 text-[#FF4D8D] fill-[#FF4D8D] shrink-0" />
                                </Link>
                            ))}
                        </>
                    )}
                </div>

                <Link
                    href="/my-list"
                    className="inline-flex items-center gap-1 self-end text-xs font-semibold text-[#FFB088] hover:text-white transition-colors"
                >
                    Manage My List
                    <ChevronRight className="w-3.5 h-3.5" />
                </Link>
            </div>
        </section>
    )
}
