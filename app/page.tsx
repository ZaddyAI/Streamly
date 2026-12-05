import { HeroSection } from "@/components/hero-section"
import { TopFive } from "@/components/top-five"
import { SpotlightBento } from "@/components/spotlight-bento"
import { BrowseCatalog } from "@/components/browse-catalog"
import { ContinueWatching } from "@/components/continue-watching"
import {
    getTrendingMovies,
    getPopularMovies,
    getTrendingTVShows,
    getPopularTVShows,
    getMoviesByGenre,
} from "@/lib/tmdb"

export default async function HomePage() {
    // Fetch data with error resilience
    const results = await Promise.allSettled([
        getTrendingMovies(),
        getPopularMovies(),
        getTrendingTVShows(),
        getPopularTVShows(),
        getMoviesByGenre(16), // Animation (anime tab)
    ])

    const trending = results[0].status === "fulfilled" ? results[0].value : []
    const popular = results[1].status === "fulfilled" ? results[1].value : []
    const trendingTV = results[2].status === "fulfilled" ? results[2].value : []
    const popularTV = results[3].status === "fulfilled" ? results[3].value : []
    const anime = results[4].status === "fulfilled" ? results[4].value : []

    const heroMovies = trending.slice(0, 6)

    // Bento feature: first trending TV show with artwork, else first movie
    const feature =
        trendingTV.find((show: any) => show.backdrop_path) || trending.find((m: any) => m.backdrop_path) || null

    return (
        <div className="flex flex-col gap-14 md:gap-16">
            {/* Full-Bleed Hero Carousel (template Discover.html) */}
            {heroMovies.length > 0 && <HeroSection movies={heroMovies} />}

            {/* Continue Watching — directly below the hero */}
            <ContinueWatching />

            {/* Sculptural Top 5 Trending */}
            <TopFive movies={trending} />

            {/* Bento Spotlight: Feature + Continue & My List */}
            <SpotlightBento feature={feature} />

            {/* Interactive Tabbed Catalog */}
            <BrowseCatalog movies={popular} tv={popularTV} anime={anime} />
        </div>
    )
}
