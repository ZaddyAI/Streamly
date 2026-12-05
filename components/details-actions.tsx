"use client"

import Link from "next/link"
import { Play, Plus, Check } from "@/components/icons"
import { useWatchlist } from "@/hooks/use-watchlist"
import { useContinueWatching } from "@/hooks/use-continue-watching"
import { TrailerButton } from "@/components/trailer-buttons"

interface DetailsActionsProps {
    id: number
    title: string
    poster_path: string | null
    backdrop_path: string | null
    vote_average: number
    release_date?: string
    type?: "movie" | "tv"
    trailerKey?: string
    firstSeasonNumber?: number
}

export function DetailsActions({
    id,
    title,
    poster_path,
    backdrop_path,
    vote_average,
    release_date,
    type = "movie",
    trailerKey,
    firstSeasonNumber = 1,
}: DetailsActionsProps) {
    const { isInWatchlist, toggleWatchlist } = useWatchlist()
    const { items: continueItems } = useContinueWatching()
    const inList = isInWatchlist(id)

    // Resume from the last watched episode if we have one saved
    const resumeEntry = continueItems.find(
        (item) => item.id === id && item.type === type,
    )
    const canResume =
        type === "tv" && Boolean(resumeEntry?.season && resumeEntry?.episode)

    const watchUrl =
        type === "tv"
            ? canResume && resumeEntry?.season && resumeEntry?.episode
                ? `/watch?id=${id}&type=tv&season=${resumeEntry.season}&episode=${resumeEntry.episode}`
                : `/watch?id=${id}&type=tv&season=${firstSeasonNumber}&episode=1`
            : `/watch?id=${id}`

    const watchLabel =
        canResume && resumeEntry?.season && resumeEntry?.episode
            ? `Resume S${resumeEntry.season} E${resumeEntry.episode}`
            : "Watch Now"

    const handleToggle = () => {
        toggleWatchlist({
            id,
            title,
            poster_path,
            backdrop_path,
            vote_average,
            release_date,
            media_type: type,
        })
    }

    return (
        <div className="flex flex-wrap items-center gap-2.5">
            {/* Primary Watch Now Button */}
            <Link
                href={watchUrl}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#FF4D8D] to-[#FFB088] hover:from-[#FF6FA6] hover:to-[#FFC9AC] text-white font-bold text-sm shadow-[0_0_24px_rgba(255,77,141,0.4)] hover:shadow-[0_0_32px_rgba(255,77,141,0.6)] transition-all duration-200"
            >
                <Play className="w-4 h-4 fill-current" />
                <span>{watchLabel}</span>
            </Link>

            {/* Interactive Add to My List Toggle */}
            <button
                type="button"
                onClick={handleToggle}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#191528] hover:bg-[#211C35] text-[#FAF8FF] border border-[#FF4D8D]/40 hover:bg-[#FF4D8D]/20 text-sm font-semibold transition-all"
            >
                {inList ? (
                    <>
                        <Check className="w-4 h-4 text-[#FFB088]" />
                        <span>In My List</span>
                    </>
                ) : (
                    <>
                        <Plus className="w-4 h-4" />
                        <span>My List</span>
                    </>
                )}
            </button>

            {/* Watch Trailer Modal Trigger */}
            {trailerKey && <TrailerButton videoKey={trailerKey} title={`${title} - Trailer`} />}
        </div>
    )
}
