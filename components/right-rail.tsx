"use client"

import Link from "next/link"
import { Crown, Star, Sparkles, ChevronRight } from "@/components/icons"
import { getImageUrl, getBackdropUrl } from "@/lib/tmdb"
import { SafeImage } from "@/components/safe-image"
import type { Movie, TVShow } from "@/lib/tmdb"

interface RightRailProps {
    topRated: (Movie | TVShow | any)[]
}

export function RightRail({ topRated }: RightRailProps) {
    const topFive = (topRated || []).slice(0, 5)

    return (
        <aside className="w-full xl:w-[270px] flex flex-col gap-6 shrink-0" aria-label="Editorial Rail">
            {/* 1. Promotional Card (theme.md Section 3.F) */}
            <div className="relative overflow-hidden rounded-3xl p-5 bg-gradient-to-b from-[#211C35] to-[#191528] border border-white/[0.08] shadow-[0_15px_35px_-10px_rgba(0,0,0,0.7)] group">
                {/* Cinematic background artwork overlay with dark mask */}
                {topRated[0]?.backdrop_path && (
                    <div className="absolute inset-0 z-0 opacity-20 group-hover:opacity-30 transition-opacity duration-700">
                        <SafeImage
                            src={getBackdropUrl(topRated[0].backdrop_path, "w780")}
                            fallbackSrc="/placeholder-landscape.svg"
                            alt="Streamly Stories"
                            fill
                            className="object-cover scale-105 group-hover:scale-110 transition-transform duration-700"
                            sizes="270px"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#191528] via-[#191528]/80 to-transparent" />
                    </div>
                )}

                <div className="relative z-10 space-y-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#FF4D8D]/20 border border-[#FF4D8D]/30 text-[#FFB088]">
                        <Sparkles className="w-3 h-3" />
                        <span>Curated Spotlight</span>
                    </span>

                    <h3 className="display-heading text-xl text-[#FAF8FF] leading-tight tracking-wide">
                        Great stories.
                        <br />
                        <span className="text-[#FFB088]">Endless moments.</span>
                    </h3>

                    <p className="text-xs text-[#A8A2C0] leading-relaxed">
                        Stream critically-acclaimed originals, Hollywood premieres, and hidden cinema gems.
                    </p>

                    <Link
                        href="/movies"
                        className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#FF4D8D] to-[#FFB088] hover:from-[#FF6FA6] hover:to-[#FFC9AC] text-white text-xs font-semibold shadow-[0_0_18px_rgba(255,77,141,0.35)] transition-all duration-200 transform hover:-translate-y-0.5"
                    >
                        <span>Explore Now</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                </div>
            </div>

            {/* 2. Top Rated Panel (theme.md Section 3.F) */}
            <div className="rounded-3xl p-5 bg-[#191528] border border-white/[0.08] shadow-[0_15px_35px_-10px_rgba(0,0,0,0.6)] space-y-4">
                {/* Panel Header */}
                <div className="flex items-center justify-between pb-1 border-b border-white/[0.06]">
                    <div className="flex items-center gap-2">
                        <span className="text-[#FF4D8D]">
                            <Crown className="w-4 h-4" />
                        </span>
                        <h3 className="display-heading text-lg text-[#FAF8FF] tracking-wide">Top Rated</h3>
                    </div>

                    <Link
                        href="/movies"
                        className="text-[11px] font-semibold text-[#FFB088] hover:text-white transition-colors"
                    >
                        See All
                    </Link>
                </div>

                {/* Numbered List of 5 Items */}
                <div className="space-y-3">
                    {topFive.map((item, index) => {
                        const isTV = "name" in item
                        const title = item.title || item.name || "Untitled"
                        const date = item.release_date || item.first_air_date
                        const year = date ? new Date(date).getFullYear() : ""
                        const rankNumber = String(index + 1).padStart(2, "0")

                        return (
                            <Link
                                key={item.id}
                                href={`/${isTV ? "tv" : "movie"}?id=${item.id}`}
                                className="group flex items-center gap-3 p-1.5 rounded-xl hover:bg-[#211C35] transition-colors"
                            >
                                {/* Rank Number */}
                                <span className="w-5 text-center text-sm font-extrabold text-[#A8A2C0] group-hover:text-[#FFB088] transition-colors">
                                    {rankNumber}
                                </span>

                                {/* Thumbnail */}
                                <div className="relative w-10 h-14 rounded-lg overflow-hidden bg-[#211C35] border border-white/[0.08] shrink-0">
                                    <SafeImage
                                        src={getImageUrl(item.poster_path, "w500")}
                                        fallbackSrc="/placeholder.svg"
                                        alt={title}
                                        fill
                                        className="object-cover group-hover:scale-105 transition-transform"
                                        sizes="40px"
                                    />
                                </div>

                                {/* Title & Metadata */}
                                <div className="flex-1 min-w-0 space-y-0.5">
                                    <h4 className="text-xs font-semibold text-[#FAF8FF] truncate group-hover:text-[#FFB088] transition-colors">
                                        {title}
                                    </h4>
                                    <div className="flex items-center gap-2 text-[11px] text-[#A8A2C0]">
                                        <span className="inline-flex items-center gap-0.5 text-[#FDE047] font-medium">
                                            <Star className="w-3 h-3 fill-[#FDE047] text-[#FDE047]" />
                                            {item.vote_average ? item.vote_average.toFixed(1) : "—"}
                                        </span>
                                        <span>•</span>
                                        <span>{isTV ? "TV" : "Movie"}</span>
                                        {year && (
                                            <>
                                                <span>•</span>
                                                <span>{year}</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </Link>
                        )
                    })}
                </div>
            </div>
        </aside>
    )
}
