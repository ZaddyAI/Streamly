"use client"

import { useState } from "react"
import Link from "next/link"
import { SafeImage } from "@/components/safe-image"
import { getBackdropUrl } from "@/lib/tmdb"
import type { Movie, TVShow } from "@/lib/tmdb"
import { cn } from "@/lib/utils"

interface BrowseCatalogProps {
    movies: (Movie | TVShow | any)[]
    tv: (Movie | TVShow | any)[]
    anime: (Movie | TVShow | any)[]
}

type TabKey = "movies" | "tv" | "anime"

const TABS: { key: TabKey; label: string }[] = [
    { key: "movies", label: "Popular Movies" },
    { key: "tv", label: "TV Shows" },
    { key: "anime", label: "Anime" },
]

/**
 * Interactive Tabbed Catalog — pill tab switcher + landscape backdrop grid
 * (template Discover.html "Browse Catalog").
 */
export function BrowseCatalog({ movies, tv, anime }: BrowseCatalogProps) {
    const [active, setActive] = useState<TabKey>("movies")

    const panels: Record<TabKey, (Movie | TVShow | any)[]> = {
        movies: (movies || []).slice(0, 8),
        tv: (tv || []).slice(0, 8),
        anime: (anime || []).slice(0, 8),
    }
    const items = panels[active]

    if (items.length === 0) return null

    return (
        <section id="catalog" className="flex flex-col gap-6" aria-label="Browse Catalog">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <h2 className="display-heading text-3xl sm:text-4xl text-[#FAF8FF] tracking-wide">
                        Browse Catalog
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FF4D8D]/20 border border-[#FF4D8D]/40 badge-mono text-[#FF4D8D] tabular-nums">
                        {items.length} TITLES
                    </span>
                </div>

                <div className="flex items-center gap-1 p-1 rounded-full bg-[#191528] border border-white/10">
                    {TABS.map((tab) => (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setActive(tab.key)}
                            aria-pressed={active === tab.key}
                            className={cn(
                                "px-4 py-1.5 rounded-full text-xs transition-colors",
                                active === tab.key
                                    ? "bg-[#FF4D8D] text-white font-bold shadow-[0_0_14px_rgba(255,77,141,0.4)]"
                                    : "text-[#A8A2C0] hover:text-[#FAF8FF] font-medium",
                            )}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 2xl:grid-cols-8 gap-5">
                {items.map((item, index) => {
                    const isTV = "name" in item
                    const title = item.title || item.name || "Untitled"
                    const badge = isTV ? "TV" : index % 3 === 1 ? "HDR" : "4K"

                    return (
                        <Link
                            key={`${active}-${item.id}-${index}`}
                            href={`/${isTV ? "tv" : "movie"}?id=${item.id}`}
                            className="group relative aspect-video rounded-2xl overflow-hidden bg-[#191528] border border-white/10"
                        >
                            <SafeImage
                                src={item.backdrop_path ? getBackdropUrl(item.backdrop_path, "w500") : "/placeholder-landscape.svg"}
                                fallbackSrc="/placeholder-landscape.svg"
                                alt={title}
                                fill
                                className="object-cover group-hover:scale-105 transition-transform duration-300"
                                sizes="(max-width: 768px) 50vw, 25vw"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#100E1A]/95 via-transparent to-transparent" />
                            <div className="absolute bottom-3 inset-x-4 flex items-center justify-between gap-2">
                                <span className="text-sm font-bold text-[#FAF8FF] truncate">
                                    {title}
                                </span>
                                <span className="badge-mono text-[#FFB088] shrink-0">{badge}</span>
                            </div>
                        </Link>
                    )
                })}
            </div>
        </section>
    )
}
