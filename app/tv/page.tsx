"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { getTVShowDetails, getSimilarTVShows, getBackdropUrl, getImageUrl, getTVShowVideos } from "@/lib/tmdb"
import { SafeImage } from "@/components/safe-image"
import { Star, Calendar, ArrowLeft, Tv } from "@/components/icons"
import { MovieRow } from "@/components/movie-row"
import { DetailsActions } from "@/components/details-actions"
import { SeasonEpisodes } from "@/components/season-episodes"
import TVShowLoading from "./loading"

function TitleMissing({ backHref, backLabel }: { backHref: string; backLabel: string }) {
    return (
        <div className="glass-card rounded-3xl p-10 sm:p-14 text-center space-y-5 max-w-xl mx-auto my-10">
            <div className="w-14 h-14 rounded-2xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center mx-auto text-[#A8A2C0]">
                <Tv className="w-7 h-7" />
            </div>
            <div className="space-y-2">
                <h1 className="display-heading text-2xl text-[#FAF8FF] tracking-wide">Series not found</h1>
                <p className="text-sm text-[#A8A2C0] leading-relaxed">
                    We couldn&apos;t load this series. The link may be broken, or the title is no longer available in
                    the catalogue.
                </p>
            </div>
            <Link
                href={backHref}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#FF4D8D] to-[#FFB088] text-white font-semibold text-sm shadow-[0_0_24px_rgba(255,77,141,0.4)] transition-all hover:-translate-y-0.5"
            >
                <ArrowLeft className="w-4 h-4" />
                <span>{backLabel}</span>
            </Link>
        </div>
    )
}

function TVShowContent() {
    const searchParams = useSearchParams()
    const rawId = searchParams.get("id") ?? ""
    const tvId = Number.parseInt(rawId, 10)
    const isValidId = Number.isInteger(tvId) && tvId > 0

    const [tvShow, setTVShow] = useState<any>(null)
    const [similarShows, setSimilarShows] = useState<any[]>([])
    const [videos, setVideos] = useState<any[]>([])
    const [status, setStatus] = useState<"loading" | "ready" | "missing">("loading")

    useEffect(() => {
        if (!isValidId) {
            setTVShow(null)
            setStatus("missing")
            return
        }

        let cancelled = false
        setStatus("loading")
        setTVShow(null)
        setSimilarShows([])
        setVideos([])

        ;(async () => {
            try {
                const [tvData, similarData, videosData] = await Promise.all([
                    getTVShowDetails(tvId),
                    getSimilarTVShows(tvId),
                    getTVShowVideos(tvId),
                ])
                if (cancelled) return
                setTVShow(tvData)
                setSimilarShows(similarData || [])
                setVideos(videosData || [])
                setStatus("ready")
            } catch (e) {
                console.error("Failed to load TV show details", e)
                if (!cancelled) setStatus("missing")
            }
        })()

        return () => {
            cancelled = true
        }
    }, [tvId, isValidId])

    if (status === "missing") {
        return <TitleMissing backHref="/tv-shows" backLabel="Back to TV Shows" />
    }

    if (status === "loading" || !tvShow) {
        return <TVShowLoading />
    }

    const trailer =
        videos.find((v: any) => v.type === "Trailer" && v.official) ||
        videos.find((v: any) => v.type === "Trailer") ||
        videos[0]

    const releaseYear = tvShow.first_air_date ? new Date(tvShow.first_air_date).getFullYear() : null
    const firstSeason = tvShow.seasons.find((s: any) => s.season_number > 0) || tvShow.seasons[0]

    return (
        <div className="space-y-8 md:space-y-10">
            {/* Breadcrumb / Back Link */}
            <div className="flex items-center">
                <Link
                    href="/tv-shows"
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#A8A2C0] hover:text-[#FAF8FF] transition-colors bg-[#191528] border border-white/[0.08] hover:border-[#FF4D8D]/40 px-3.5 py-1.5 rounded-xl"
                >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to TV Shows</span>
                </Link>
            </div>

            {/* Cinematic Backdrop Banner */}
            <section className="relative rounded-3xl overflow-hidden h-[260px] sm:h-[320px] md:h-[400px] border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.85)] group">
                <SafeImage
                    src={tvShow.backdrop_path ? getBackdropUrl(tvShow.backdrop_path, "original") : "/placeholder-landscape.svg"}
                    fallbackSrc="/placeholder-landscape.svg"
                    alt={tvShow.name}
                    fill
                    className="object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    priority
                    sizes="100vw"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#100E1A] via-[#100E1A]/75 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#100E1A] via-[#100E1A]/30 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-transparent" />
            </section>

            {/* TV Show Details Floating Presentation */}
            <section className="relative -mt-24 sm:-mt-32 md:-mt-44 z-10 flex flex-col md:flex-row gap-6 md:gap-8 items-start">
                {/* Poster */}
                <div className="flex-none w-44 sm:w-52 md:w-64 mx-auto md:mx-0">
                    <div className="relative aspect-[2/3] rounded-2xl overflow-hidden border border-white/[0.1] shadow-[0_15px_35px_rgba(0,0,0,0.8)] bg-[#191528]">
                        <SafeImage
                            src={tvShow.poster_path ? getImageUrl(tvShow.poster_path, "w500") : "/placeholder.svg"}
                            fallbackSrc="/placeholder.svg"
                            alt={tvShow.name}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 176px, 256px"
                            priority
                        />
                    </div>
                </div>

                {/* Info Block */}
                <div className="flex-1 space-y-5 min-w-0 w-full">
                    <div className="space-y-3">
                        {/* Badges Row */}
                        <div className="flex items-center gap-2.5 flex-wrap">
                            {tvShow.vote_average > 0 && (
                                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-[#FDE047]/15 border border-[#FDE047]/30 text-[#FDE047]">
                                    <Star className="w-3.5 h-3.5 fill-[#FDE047] text-[#FDE047]" />
                                    <span>{tvShow.vote_average.toFixed(1)} / 10</span>
                                </span>
                            )}
                            {releaseYear && (
                                <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/[0.08] border border-white/[0.08] text-[#FAF8FF]">
                                    {releaseYear}
                                </span>
                            )}
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/[0.08] border border-white/[0.08] text-[#FFB088]">
                                <Calendar className="w-3.5 h-3.5 text-[#FFB088]" />
                                <span>{tvShow.number_of_seasons} Seasons</span>
                            </span>
                            <span className="px-2.5 py-0.5 rounded text-[10px] font-bold tracking-wider bg-[#FF4D8D]/20 text-[#FFB088] border border-[#FF4D8D]/30">
                                4K ULTRA HD
                            </span>
                        </div>

                        {/* Title & Tagline */}
                        <h1 className="display-title text-4xl sm:text-5xl md:text-6xl 2xl:text-7xl text-[#FAF8FF] tracking-tight leading-[0.95] text-balance">
                            {tvShow.name}
                        </h1>
                        {tvShow.tagline && (
                            <p className="text-sm md:text-base text-[#A8A2C0] italic leading-relaxed">
                                &ldquo;{tvShow.tagline}&rdquo;
                            </p>
                        )}
                    </div>

                    {/* Genres */}
                    {tvShow.genres && tvShow.genres.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {tvShow.genres.map((genre: any) => (
                                <span
                                    key={genre.id}
                                    className="px-3 py-1 rounded-xl text-xs font-medium bg-[#191528] border border-white/[0.08] text-[#FAF8FF]"
                                >
                                    {genre.name}
                                </span>
                            ))}
                        </div>
                    )}

                    {/* Overview Glass Card */}
                    <div className="glass-card rounded-2xl p-5 space-y-2 max-w-4xl">
                        <h2 className="badge-mono text-[#FFB088]">
                            Overview
                        </h2>
                        <p className="text-sm text-[#FAF8FF]/90 leading-relaxed text-pretty">
                            {tvShow.overview || "No overview available for this series."}
                        </p>
                    </div>

                    {/* Interactive Action Controls */}
                    <DetailsActions
                        id={tvShow.id}
                        title={tvShow.name}
                        poster_path={tvShow.poster_path}
                        backdrop_path={tvShow.backdrop_path}
                        vote_average={tvShow.vote_average}
                        release_date={tvShow.first_air_date}
                        type="tv"
                        trailerKey={trailer?.key}
                        firstSeasonNumber={firstSeason?.season_number || 1}
                    />
                </div>
            </section>

            {/* Seasons & Episodes Explorer (Section 5) */}
            <SeasonEpisodes
                tvId={tvShow.id}
                totalSeasonsCount={tvShow.number_of_seasons}
                seasons={tvShow.seasons.map((season: any) => ({
                    id: season.id,
                    name: season.name,
                    season_number: season.season_number,
                    episode_count: season.episode_count,
                    poster_path: season.poster_path,
                }))}
            />

            {/* Similar Shows Rail */}
            {similarShows.length > 0 && (
                <div className="pt-6 border-t border-white/[0.06]">
                    <MovieRow
                        title="More Like This"
                        movies={similarShows.map((show: any) => ({
                            ...show,
                            title: show.name,
                            release_date: show.first_air_date,
                        }))}
                        type="tv"
                        icon={<Tv className="w-5 h-5 text-[#FFB088]" />}
                    />
                </div>
            )}
        </div>
    )
}

export default function TVShowPage() {
    return (
        <Suspense fallback={<TVShowLoading />}>
            <TVShowContent />
        </Suspense>
    )
}
