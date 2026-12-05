import Link from "next/link"
import { getMoviesByGenre, getTVShowsByGenre } from "@/lib/tmdb"
import { MovieCard } from "@/components/movie-card"
import { Sparkles } from "@/components/icons"

const ANIME_GENRE_ID = 16 // Animation

export default async function AnimePage() {
    const results = await Promise.allSettled([
        getMoviesByGenre(ANIME_GENRE_ID),
        getTVShowsByGenre(ANIME_GENRE_ID),
    ])

    const movies = results[0].status === "fulfilled" ? results[0].value : []
    const shows = results[1].status === "fulfilled" ? results[1].value : []

    const tvShows = shows.map((show: any) => ({
        ...show,
        title: show.name,
        release_date: show.first_air_date,
    }))

    return (
        <div className="flex flex-col gap-12">
            {/* Editorial Header */}
            <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-6">
                <div className="flex flex-col gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full gradient-rose badge-mono text-[#100E1A] w-fit">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Animation Vault</span>
                    </span>
                    <h1 className="display-title text-5xl md:text-6xl text-[#FAF8FF] tracking-tight leading-[0.95]">
                        Anime
                    </h1>
                    <p className="text-sm text-[#A8A2C0] max-w-2xl">
                        Sub &amp; dub anime movies and series — streamed free in 4K, no sign-up required.
                    </p>
                </div>

                <div className="flex items-center gap-2 badge-mono text-[#FFB088] tabular-nums">
                    {movies.length + tvShows.length} TITLES SHOWN
                </div>
            </section>

            {/* Anime Movies */}
            {movies.length > 0 && (
                <section className="flex flex-col gap-5" aria-label="Anime Movies">
                    <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
                        <h2 className="display-heading text-2xl text-[#FAF8FF] tracking-wide">Anime Movies</h2>
                        <Link href="/genres?id=16&name=Animation" className="text-xs font-semibold text-[#FFB088] hover:underline">
                            View All
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4 sm:gap-5">
                        {movies.slice(0, 18).map((movie) => (
                            <MovieCard key={`m-${movie.id}`} movie={movie} type="movie" />
                        ))}
                    </div>
                </section>
            )}

            {/* Anime Series */}
            {tvShows.length > 0 && (
                <section className="flex flex-col gap-5" aria-label="Anime Series">
                    <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
                        <h2 className="display-heading text-2xl text-[#FAF8FF] tracking-wide">Anime Series</h2>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4 sm:gap-5">
                        {tvShows.slice(0, 18).map((show) => (
                            <MovieCard key={`t-${show.id}`} movie={show} type="tv" />
                        ))}
                    </div>
                </section>
            )}

            {movies.length === 0 && tvShows.length === 0 && (
                <div className="glass-card rounded-2xl p-8 text-center text-sm text-[#A8A2C0]">
                    No anime titles available right now. Please check back later.
                </div>
            )}
        </div>
    )
}
