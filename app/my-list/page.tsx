"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useWatchlist } from "@/hooks/use-watchlist"
import { useWatchHistory } from "@/hooks/use-watch-history"
import { formatWatchedAgo } from "@/lib/watch-history"
import { getBackdropUrl, getImageUrl } from "@/lib/tmdb"
import { MovieCard } from "@/components/movie-card"
import { SafeImage } from "@/components/safe-image"
import {
    Bookmark,
    BookmarkCheck,
    Film,
    Flame,
    History,
    PlayIcon,
    Star,
    Trash2,
    X,
} from "@/components/icons"
import { cn } from "@/lib/utils"

type PageView = "all" | "saved" | "history"
type HistoryFilter = "all" | "movie" | "tv"

function buildWatchHref(entry: {
    id: number
    type: "movie" | "tv"
    season?: number
    episode?: number
}): string {
    if (entry.type === "tv" && entry.season && entry.episode) {
        return `/watch?id=${entry.id}&type=tv&season=${entry.season}&episode=${entry.episode}`
    }
    return `/watch?id=${entry.id}&type=${entry.type}`
}

function MyListLoading() {
    return (
        <div className="flex flex-col gap-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-6">
                <div className="flex flex-col gap-2">
                    <div className="h-6 w-32 rounded-full bg-[#191528] animate-pulse" />
                    <div className="h-12 w-72 rounded-2xl bg-[#191528] animate-pulse" />
                </div>
                <div className="h-10 w-72 rounded-full bg-[#191528] animate-pulse" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
                {[0, 1, 2, 3, 4].map((i) => (
                    <div
                        key={i}
                        className="aspect-[2/3] rounded-2xl bg-[#191528] border border-white/10 animate-pulse"
                    />
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[0, 1, 2, 3].map((i) => (
                    <div
                        key={i}
                        className="h-24 rounded-2xl bg-[#191528] border border-white/10 animate-pulse"
                    />
                ))}
            </div>
        </div>
    )
}

function MyListAndHistoryContent() {
    const searchParams = useSearchParams()
    const initialViewParam = searchParams.get("view")
    const [view, setView] = useState<PageView>(
        initialViewParam === "saved" || initialViewParam === "history"
            ? initialViewParam
            : "all",
    )
    const [historyFilter, setHistoryFilter] = useState<HistoryFilter>("all")

    useEffect(() => {
        if (
            initialViewParam === "saved" ||
            initialViewParam === "history" ||
            initialViewParam === "all"
        ) {
            setView(initialViewParam)
        }
    }, [initialViewParam])

    const {
        items: savedItems,
        loaded: watchlistLoaded,
        count: watchlistCount,
        isInWatchlist,
        toggleWatchlist,
    } = useWatchlist()

    const {
        items: historyItems,
        loaded: historyLoaded,
        removeEntry: removeHistoryEntry,
        clearAll: clearHistoryAll,
        count: historyCount,
    } = useWatchHistory()

    const filteredHistory = historyItems.filter((entry) => {
        if (historyFilter === "all") return true
        return entry.type === historyFilter
    })

    const showSaved = view === "all" || view === "saved"
    const showHistory = view === "all" || view === "history"

    return (
        <div className="flex flex-col gap-10 pb-8">
            {/* Page Header (template mylistandhistory.html) */}
            <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-6">
                <div className="flex flex-col gap-2">
                    <span className="px-3 py-1 rounded-full bg-gradient-to-r from-[#FF4D8D] to-[#FFB088] text-[#100E1A] font-mono text-[11px] font-bold uppercase tracking-wider w-fit">
                        Personal Queue
                    </span>
                    <h1 className="display-title text-5xl md:text-6xl text-[#FAF8FF] tracking-tight leading-[0.95]">
                        My List &amp; Watched History
                    </h1>
                </div>

                {/* View Switcher Pill */}
                <div
                    role="tablist"
                    aria-label="Library sections"
                    className="flex flex-wrap items-center gap-1 p-1.5 rounded-full bg-[#191528] border border-white/10 w-fit"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={view === "all"}
                        onClick={() => setView("all")}
                        className={cn(
                            "px-4 py-1.5 rounded-full text-xs transition-all cursor-pointer tabular-nums",
                            view === "all"
                                ? "bg-[#FF4D8D] text-[#FAF8FF] font-bold shadow-[0_0_16px_rgba(255,77,141,0.4)]"
                                : "text-[#A8A2C0] hover:text-[#FAF8FF] font-medium",
                        )}
                    >
                        All ({watchlistCount + historyCount})
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={view === "saved"}
                        onClick={() => setView("saved")}
                        className={cn(
                            "px-4 py-1.5 rounded-full text-xs transition-all cursor-pointer tabular-nums",
                            view === "saved"
                                ? "bg-[#FF4D8D] text-[#FAF8FF] font-bold shadow-[0_0_16px_rgba(255,77,141,0.4)]"
                                : "text-[#A8A2C0] hover:text-[#FAF8FF] font-medium",
                        )}
                    >
                        Saved Watchlist ({watchlistCount})
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={view === "history"}
                        onClick={() => setView("history")}
                        className={cn(
                            "px-4 py-1.5 rounded-full text-xs transition-all cursor-pointer tabular-nums",
                            view === "history"
                                ? "bg-[#FF4D8D] text-[#FAF8FF] font-bold shadow-[0_0_16px_rgba(255,77,141,0.4)]"
                                : "text-[#A8A2C0] hover:text-[#FAF8FF] font-medium",
                        )}
                    >
                        Watched History ({historyCount})
                    </button>
                </div>
            </section>

            {/* Saved Watchlist Grid (Saved Titles) */}
            {showSaved && (
                <section className="flex flex-col gap-5" aria-label="Saved Titles">
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <h2 className="display-heading text-3xl text-[#FAF8FF] tracking-wide">
                                Saved Titles
                            </h2>
                            {watchlistLoaded && watchlistCount > 0 && (
                                <span className="px-2.5 py-0.5 rounded-full bg-[#FF4D8D]/20 border border-[#FF4D8D]/40 badge-mono text-[#FF4D8D] tabular-nums">
                                    {watchlistCount}
                                </span>
                            )}
                        </div>
                        <Link
                            href="/movies"
                            className="text-xs font-semibold text-[#FFB088] hover:underline"
                        >
                            Browse More
                        </Link>
                    </div>

                    {!watchlistLoaded ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 2xl:grid-cols-6 gap-5">
                            {[0, 1, 2, 3, 4].map((i) => (
                                <div
                                    key={i}
                                    className="aspect-[2/3] rounded-2xl bg-[#191528] border border-white/10 animate-pulse"
                                />
                            ))}
                        </div>
                    ) : savedItems.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 2xl:grid-cols-6 gap-5">
                            {savedItems.map((item) => (
                                <MovieCard
                                    key={`${item.media_type || "movie"}-${item.id}`}
                                    movie={item}
                                    type={item.media_type || "movie"}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="glass-card rounded-3xl p-10 md:p-12 text-center space-y-5 max-w-xl mx-auto w-full my-4">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#FF4D8D] to-[#FFB088] flex items-center justify-center mx-auto shadow-[0_0_25px_rgba(255,77,141,0.4)]">
                                <Bookmark className="w-8 h-8 text-white" />
                            </div>

                            <div className="space-y-2">
                                <h3 className="display-heading text-2xl text-[#FAF8FF] tracking-wide">
                                    Your saved watchlist is empty
                                </h3>
                                <p className="text-sm text-[#A8A2C0] leading-relaxed">
                                    Explore popular movies, trending series, and anime. Click the bookmark or &quot;+ My List&quot; button on any title to save it here.
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                                <Link
                                    href="/trending"
                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#FF4D8D] to-[#FFB088] hover:from-[#FF6FA6] hover:to-[#FFC9AC] text-[#100E1A] text-xs font-bold shadow-[0_0_18px_rgba(255,77,141,0.35)] transition-all"
                                >
                                    <Flame className="w-4 h-4" />
                                    <span>Explore Trending</span>
                                </Link>
                                <Link
                                    href="/movies"
                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#191528] hover:bg-[#211C35] text-[#FAF8FF] border border-white/10 text-xs font-semibold transition-all"
                                >
                                    <Film className="w-4 h-4" />
                                    <span>Browse Movies</span>
                                </Link>
                            </div>
                        </div>
                    )}
                </section>
            )}

            {/* Watched History Section */}
            {showHistory && (
                <section className="flex flex-col gap-5" aria-label="Watched History">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <h2 className="display-heading text-3xl text-[#FAF8FF] tracking-wide">
                                Watched History
                            </h2>
                            {historyLoaded && historyCount > 0 && (
                                <span className="px-2.5 py-0.5 rounded-full bg-[#211C35] border border-white/10 badge-mono text-[#FFB088] tabular-nums">
                                    {historyCount} WATCHED
                                </span>
                            )}
                            <span className="hidden sm:inline-block font-mono text-xs text-[#A8A2C0] uppercase tracking-wider">
                                · SYNCED TO BROWSER
                            </span>
                        </div>

                        {historyLoaded && historyCount > 0 && (
                            <div className="flex flex-wrap items-center gap-2">
                                <div className="flex items-center gap-1 p-1 rounded-full bg-[#191528] border border-white/10">
                                    {(["all", "movie", "tv"] as const).map((filterKey) => (
                                        <button
                                            key={filterKey}
                                            type="button"
                                            onClick={() => setHistoryFilter(filterKey)}
                                            className={cn(
                                                "px-3 py-1 rounded-full text-[11px] transition-colors cursor-pointer",
                                                historyFilter === filterKey
                                                    ? "bg-[#FF4D8D] text-[#FAF8FF] font-bold"
                                                    : "text-[#A8A2C0] hover:text-[#FAF8FF] font-medium",
                                            )}
                                        >
                                            {filterKey === "all"
                                                ? "All"
                                                : filterKey === "movie"
                                                  ? "Movies"
                                                  : "TV Shows"}
                                        </button>
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    onClick={clearHistoryAll}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#191528] border border-white/10 hover:border-[#FF4D8D]/50 text-xs font-semibold text-[#A8A2C0] hover:text-[#FAF8FF] transition-colors cursor-pointer"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Clear History</span>
                                </button>
                            </div>
                        )}
                    </div>

                    {!historyLoaded ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[0, 1, 2, 3].map((i) => (
                                <div
                                    key={i}
                                    className="h-24 rounded-2xl bg-[#191528] border border-white/10 animate-pulse"
                                />
                            ))}
                        </div>
                    ) : filteredHistory.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filteredHistory.map((entry) => {
                                const inList = isInWatchlist(entry.id)
                                const detailHref = `/${entry.type === "tv" ? "tv" : "movie"}?id=${entry.id}`
                                const watchHref = buildWatchHref(entry)
                                const typeBadge =
                                    entry.type === "tv" && entry.season && entry.episode
                                        ? `S${entry.season} E${entry.episode}`
                                        : entry.type === "tv"
                                          ? "TV SHOW"
                                          : "MOVIE"
                                const hasRating = (entry.vote_average ?? 0) > 0

                                return (
                                    <div
                                        key={entry.key}
                                        className="group flex items-center gap-4 p-3 rounded-2xl bg-[#191528] border border-white/10 hover:border-[#FF4D8D]/50 transition-colors"
                                    >
                                        <Link
                                            href={watchHref}
                                            className="relative w-28 sm:w-36 aspect-video rounded-xl overflow-hidden bg-[#211C35] shrink-0"
                                            aria-label={`Watch ${entry.title}`}
                                        >
                                            <SafeImage
                                                src={
                                                    entry.backdrop_path
                                                        ? getBackdropUrl(entry.backdrop_path, "w500")
                                                        : entry.poster_path
                                                          ? getImageUrl(entry.poster_path, "w500")
                                                          : "/placeholder-landscape.svg"
                                                }
                                                fallbackSrc="/placeholder-landscape.svg"
                                                alt={entry.title}
                                                fill
                                                className="object-cover group-hover:scale-105 transition-transform duration-300"
                                                sizes="144px"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-[#100E1A]/90 via-transparent to-transparent" />
                                            <div className="absolute inset-0 m-auto w-8 h-8 rounded-full bg-[#FF4D8D] text-white flex items-center justify-center opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 shadow-[0_0_14px_rgba(255,77,141,0.7)]">
                                                <PlayIcon className="w-3 h-3 ml-0.5 fill-current" />
                                            </div>
                                            {entry.progress > 0 && (
                                                <div className="absolute bottom-0 inset-x-0 h-1 bg-white/15">
                                                    <div
                                                        className="h-full bg-gradient-to-r from-[#FF4D8D] to-[#FFB088]"
                                                        style={{ width: `${entry.progress}%` }}
                                                    />
                                                </div>
                                            )}
                                        </Link>

                                        <div className="flex-1 min-w-0 space-y-1">
                                            <div className="flex items-center gap-2 text-[11px]">
                                                <span className="px-2 py-0.5 rounded-full bg-[#211C35] border border-white/10 font-mono text-[10px] font-bold text-[#FFB088] uppercase">
                                                    {typeBadge}
                                                </span>
                                                <span className="font-mono text-[11px] text-[#A8A2C0]">
                                                    {formatWatchedAgo(entry.watchedAt)}
                                                </span>
                                            </div>

                                            <Link href={detailHref} className="block">
                                                <h3 className="text-sm font-bold text-[#FAF8FF] truncate hover:text-[#FFB088] transition-colors">
                                                    {entry.title}
                                                </h3>
                                            </Link>

                                            <div className="flex items-center gap-2 text-xs text-[#A8A2C0] truncate">
                                                {entry.episodeTitle ? (
                                                    <span className="truncate">{entry.episodeTitle}</span>
                                                ) : (
                                                    <span>
                                                        {entry.progress > 0
                                                            ? `${entry.progress}% watched`
                                                            : "Watched"}
                                                    </span>
                                                )}
                                                {hasRating && (
                                                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#FDE047] shrink-0">
                                                        <Star className="w-3 h-3 fill-[#FDE047] text-[#FDE047]" />
                                                        {entry.vote_average!.toFixed(1)}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    toggleWatchlist({
                                                        id: entry.id,
                                                        title: entry.title,
                                                        poster_path: entry.poster_path,
                                                        backdrop_path: entry.backdrop_path,
                                                        vote_average: entry.vote_average || 0,
                                                        release_date: entry.release_date,
                                                        media_type: entry.type,
                                                    })
                                                }
                                                aria-label={
                                                    inList
                                                        ? `Remove ${entry.title} from My List`
                                                        : `Add ${entry.title} to My List`
                                                }
                                                title={inList ? "In My List" : "Save to My List"}
                                                className={cn(
                                                    "w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer",
                                                    inList
                                                        ? "bg-[#FF4D8D]/20 border-[#FF4D8D]/50 text-[#FF4D8D]"
                                                        : "bg-[#211C35] border-white/10 text-[#A8A2C0] hover:text-[#FAF8FF] hover:border-white/25",
                                                )}
                                            >
                                                {inList ? (
                                                    <BookmarkCheck className="w-3.5 h-3.5" />
                                                ) : (
                                                    <Bookmark className="w-3.5 h-3.5" />
                                                )}
                                            </button>

                                            <Link
                                                href={watchHref}
                                                aria-label={`Watch ${entry.title}`}
                                                title="Watch"
                                                className="w-8 h-8 rounded-full bg-[#FAF8FF] text-[#100E1A] hover:bg-[#FFB088] flex items-center justify-center transition-colors"
                                            >
                                                <PlayIcon className="w-3 h-3 ml-0.5 fill-current" />
                                            </Link>

                                            <button
                                                type="button"
                                                onClick={() => removeHistoryEntry(entry.key)}
                                                aria-label={`Remove ${entry.title} from Watched History`}
                                                title="Remove from history"
                                                className="w-8 h-8 rounded-full bg-[#211C35] border border-white/10 text-[#A8A2C0] hover:bg-[#FF4D8D] hover:text-white hover:border-[#FF4D8D] flex items-center justify-center transition-colors cursor-pointer"
                                            >
                                                <X className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    ) : (
                        <div className="rounded-3xl bg-[#191528] border border-white/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div className="w-11 h-11 rounded-2xl bg-[#211C35] border border-white/10 flex items-center justify-center text-[#FFB088] shrink-0">
                                    <History className="w-5 h-5" />
                                </div>
                                <div className="space-y-0.5">
                                    <h3 className="text-sm font-bold text-[#FAF8FF]">
                                        {historyItems.length > 0
                                            ? "No matching history for this filter"
                                            : "No watched history recorded yet"}
                                    </h3>
                                    <p className="text-xs text-[#A8A2C0]">
                                        {historyItems.length > 0
                                            ? "Switch the filter above to view all watched titles."
                                            : "Every movie and TV episode you play is logged here in chronological order."}
                                    </p>
                                </div>
                            </div>
                            {historyItems.length > 0 ? (
                                <button
                                    type="button"
                                    onClick={() => setHistoryFilter("all")}
                                    className="px-4 py-2 rounded-full bg-[#211C35] border border-white/10 text-xs font-semibold text-[#FAF8FF] hover:border-[#FF4D8D]/50 transition-colors cursor-pointer shrink-0"
                                >
                                    Show All History
                                </button>
                            ) : (
                                <Link
                                    href="/trending"
                                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#211C35] border border-white/10 hover:border-[#FF4D8D]/50 text-xs font-semibold text-[#FAF8FF] transition-colors shrink-0"
                                >
                                    <Flame className="w-3.5 h-3.5 text-[#FF4D8D]" />
                                    <span>Explore Trending</span>
                                </Link>
                            )}
                        </div>
                    )}
                </section>
            )}
        </div>
    )
}

export default function MyListPage() {
    return (
        <Suspense fallback={<MyListLoading />}>
            <MyListAndHistoryContent />
        </Suspense>
    )
}
