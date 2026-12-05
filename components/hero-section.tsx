"use client"

import Link from "next/link"
import { SafeImage } from "@/components/safe-image"
import { PlayIcon, Info, Crown, Plus, Check } from "@/components/icons"
import { getBackdropUrl } from "@/lib/tmdb"
import type { Movie } from "@/lib/tmdb"
import { useState, useEffect, useCallback, useRef } from "react"
import { useWatchlist } from "@/hooks/use-watchlist"

interface HeroSectionProps {
    movies: Movie[]
}

export function HeroSection({ movies }: HeroSectionProps) {
    const [currentIndex, setCurrentIndex] = useState(0)
    const [isHovered, setIsHovered] = useState(false)
    const movie = movies[currentIndex]

    const { isInWatchlist, toggleWatchlist } = useWatchlist()
    const inList = movie ? isInWatchlist(movie.id) : false

    const nextSlide = useCallback(() => {
        setCurrentIndex((prev) => (prev + 1) % movies.length)
    }, [movies.length])

    const prevSlide = useCallback(() => {
        setCurrentIndex((prev) => (prev - 1 + movies.length) % movies.length)
    }, [movies.length])

    useEffect(() => {
        if (isHovered || movies.length <= 1) return
        const interval = setInterval(nextSlide, 6500)
        return () => clearInterval(interval)
    }, [isHovered, movies.length, nextSlide])

    // Keep the active thumbnail visible inside the filmstrip
    const stripRef = useRef<HTMLDivElement>(null)
    useEffect(() => {
        const strip = stripRef.current
        if (!strip) return
        const active = strip.querySelector<HTMLElement>('[data-active="true"]')
        active?.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" })
    }, [currentIndex])

    if (!movie) return null

    const year = movie.release_date ? new Date(movie.release_date).getFullYear() : null

    const handleToggleList = (e: React.MouseEvent) => {
        e.preventDefault()
        toggleWatchlist({
            id: movie.id,
            title: movie.title,
            poster_path: movie.poster_path,
            backdrop_path: movie.backdrop_path,
            vote_average: movie.vote_average,
            release_date: movie.release_date,
            media_type: "movie",
        })
    }

    return (
        <section
            className="relative min-h-[520px] sm:min-h-[560px] xl:min-h-[620px] flex items-end overflow-hidden -mx-6 md:-mx-10 lg:-mx-12 -mt-24 sm:-mt-28 group select-none"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            aria-label="Featured Spotlight"
        >
            {/* Cinematic Backdrop Image */}
            <div className="absolute inset-0 z-0">
                <SafeImage
                    key={movie.id}
                    src={movie.backdrop_path ? getBackdropUrl(movie.backdrop_path, "original") : "/placeholder-landscape.svg"}
                    fallbackSrc="/placeholder-landscape.svg"
                    alt={movie.title}
                    fill
                    className="object-cover object-center transform scale-100 group-hover:scale-[1.02] transition-transform duration-1000 ease-out"
                    priority
                    sizes="(max-width: 1440px) 100vw, 1440px"
                />

                {/* Vice City midnight-violet + sunset vignette (template gradients) */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#100E1A] via-[#100E1A]/55 to-[#100E1A]/30" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#100E1A]/95 via-[#100E1A]/50 to-transparent" />
                {/* Top fade so the banner melts into the page background under the floating header */}
                <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#100E1A] via-[#100E1A]/45 to-transparent" />
            </div>

            {/* Content: bottom-left block + filmstrip selector bottom-right */}
            <div className="relative z-10 w-full px-6 md:px-10 lg:px-12 pt-28 pb-10 flex flex-col xl:flex-row xl:items-end justify-between gap-8">
                <div className="max-w-xl 2xl:max-w-2xl flex flex-col gap-3.5">
                    {/* Gradient badge + mono meta row */}
                    <div className="flex items-center gap-3 flex-wrap">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full gradient-rose badge-mono text-[#100E1A] shadow-[0_0_20px_rgba(255,77,141,0.4)]">
                            <Crown className="w-3 h-3" />
                            Now Available
                        </span>
                        <span className="badge-mono text-[#FFB088]">
                            {year ?? "—"} · {movie.vote_average > 0 ? `★ ${movie.vote_average.toFixed(1)}` : "UNRATED"} · 4K ULTRA HD
                        </span>
                    </div>

                    {/* Display uppercase title */}
                    <h1 className="display-title text-5xl sm:text-6xl xl:text-7xl text-[#FAF8FF] tracking-tight leading-[0.95] text-balance drop-shadow-md">
                        {movie.title}
                    </h1>

                    <p className="text-sm md:text-base text-[#A8A2C0] leading-relaxed max-w-lg 2xl:max-w-xl line-clamp-3 drop-shadow">
                        {movie.overview}
                    </p>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                        <Link
                            href={`/watch?id=${movie.id}`}
                            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#FAF8FF] text-[#100E1A] font-bold text-sm hover:bg-[#FFB088] transition-colors shadow-2xl"
                        >
                            <PlayIcon className="w-4 h-4 fill-current" />
                            <span>Watch Now</span>
                        </Link>

                        <button
                            type="button"
                            onClick={handleToggleList}
                            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full frosted-pill border-[#FF4D8D]/40 text-[#FAF8FF] font-semibold text-sm hover:bg-[#FF4D8D]/20 transition-colors"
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

                        <Link
                            href={`/movie?id=${movie.id}`}
                            aria-label="View movie details"
                            className="p-3.5 rounded-full frosted-pill text-[#FAF8FF] hover:bg-white/[0.12] transition-colors"
                        >
                            <Info className="w-4 h-4" />
                        </Link>
                    </div>
                </div>

                {/* Filmstrip Carousel Selector */}
                <div className="w-full xl:w-auto flex flex-col gap-2.5 xl:shrink-0">
                    <span className="badge-mono text-[#FFB088]">Featured Trailers &amp; Premieres</span>
                    <div ref={stripRef} className="flex items-center gap-2.5 p-2 rounded-2xl frosted-pill overflow-x-auto scrollbar-hide">
                        {movies.map((slide, index) => (
                            <button
                                key={slide.id}
                                type="button"
                                onClick={() => setCurrentIndex(index)}
                                aria-label={`Go to slide ${index + 1}: ${slide.title}`}
                                data-active={index === currentIndex}
                                className={`relative w-24 h-14 sm:w-28 sm:h-16 2xl:w-32 2xl:h-[74px] rounded-xl overflow-hidden shrink-0 transition-all ${index === currentIndex
                                        ? "ring-2 ring-[#FF4D8D] shadow-[0_0_14px_rgba(255,77,141,0.5)]"
                                        : "opacity-55 hover:opacity-100"
                                    }`}
                            >
                                <SafeImage
                                    src={slide.backdrop_path ? getBackdropUrl(slide.backdrop_path, "w300") : "/placeholder-landscape.svg"}
                                    fallbackSrc="/placeholder-landscape.svg"
                                    alt={slide.title}
                                    fill
                                    className="object-cover"
                                    sizes="96px"
                                />
                            </button>
                        ))}
                    </div>

                    {/* Prev / Next */}
                    <div className="flex items-center gap-2 self-end">
                        <button
                            type="button"
                            onClick={prevSlide}
                            aria-label="Previous slide"
                            className="w-9 h-9 rounded-full frosted-pill text-white hover:bg-[#FF4D8D] hover:border-[#FF4D8D] transition-all flex items-center justify-center"
                        >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                        </button>
                        <button
                            type="button"
                            onClick={nextSlide}
                            aria-label="Next slide"
                            className="w-9 h-9 rounded-full frosted-pill text-white hover:bg-[#FF4D8D] hover:border-[#FF4D8D] transition-all flex items-center justify-center"
                        >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                        </button>
                    </div>
                </div>
            </div>
        </section>
    )
}
