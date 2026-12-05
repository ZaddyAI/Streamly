"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { searchMulti } from "@/lib/tmdb"
import { MovieCard } from "@/components/movie-card"
import { Search, X } from "@/components/icons"
import SearchLoading from "./loading"

const TRENDING_QUERIES = [
    { label: "Action", q: "Action" },
    { label: "Sci-Fi", q: "Science Fiction" },
    { label: "Comedy", q: "Comedy" },
    { label: "Drama", q: "Drama" },
    { label: "Horror", q: "Horror" },
    { label: "Animation", q: "Animation" },
]

const POPULAR_GENRES = [
    { name: "Action", id: 28 },
    { name: "Sci-Fi", id: 878 },
    { name: "Comedy", id: 35 },
    { name: "Drama", id: 18 },
    { name: "Thriller", id: 53 },
    { name: "Horror", id: 27 },
    { name: "Animation", id: 16 },
    { name: "Adventure", id: 12 },
]

type TypeFilter = "all" | "movie" | "tv"

function SearchContent() {
    const searchParams = useSearchParams()
    const router = useRouter()
    const query = (searchParams.get("q") ?? "").trim()

    const [results, setResults] = useState<any[]>([])
    const [searching, setSearching] = useState(false)
    const [input, setInput] = useState(query)
    const [typeFilter, setTypeFilter] = useState<TypeFilter>("all")

    useEffect(() => {
        setInput(query)
    }, [query])

    useEffect(() => {
        if (!query) {
            setResults([])
            setSearching(false)
            return
        }

        let cancelled = false
        setSearching(true)

        ;(async () => {
            try {
                const data = await searchMulti(query)
                if (!cancelled) setResults(data || [])
            } catch (e) {
                console.error("Search multi failed", e)
                if (!cancelled) setResults([])
            } finally {
                if (!cancelled) setSearching(false)
            }
        })()

        return () => {
            cancelled = true
        }
    }, [query])

    const filtered = results.filter((item: any) => {
        if (typeFilter === "all") return true
        if (typeFilter === "movie") return item.media_type === "movie" || !!item.title
        return item.media_type === "tv" || !!item.name
    })

    const submit = (value: string) => {
        const q = value.trim()
        if (q) router.push(`/search?q=${encodeURIComponent(q)}`)
    }

    return (
        <div className="flex flex-col gap-10">
            {/* Search Hero Input (template searchandresult.html) */}
            <section className="flex flex-col gap-5 rounded-3xl bg-[#191528] border border-white/10 p-6 md:p-8 shadow-2xl">
                <div className="flex flex-col gap-2">
                    <span className="badge-mono uppercase tracking-widest text-[#FFB088]">
                        Search Vault · Movies · TV · Anime · Cast
                    </span>
                    <h1 className="display-title text-4xl sm:text-5xl md:text-6xl text-[#FAF8FF] tracking-tight leading-[0.95]">
                        {query ? (
                            <>Results for <span className="text-[#FFB088]">&quot;{query}&quot;</span></>
                        ) : (
                            "Find Anything To Stream"
                        )}
                    </h1>
                </div>

                <form
                    role="search"
                    onSubmit={(e) => {
                        e.preventDefault()
                        submit(input)
                    }}
                    className="flex items-center gap-3 rounded-2xl bg-[#100E1A] border border-[#FF4D8D]/40 px-5 py-3.5 focus-within:border-[#FF4D8D] transition-colors"
                >
                    <Search className="w-5 h-5 text-[#FF4D8D] shrink-0" />
                    <input
                        type="search"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Search titles, actors, anime arcs, or 4K releases..."
                        className="w-full bg-transparent border-0 p-0 text-base text-[#FAF8FF] placeholder:text-[#A8A2C0] focus:ring-0 focus:outline-none"
                    />
                    {input && (
                        <button
                            type="button"
                            onClick={() => {
                                setInput("")
                                router.push("/search")
                            }}
                            className="px-3 py-1 rounded-full bg-[#191528] border border-white/10 text-xs font-medium text-[#A8A2C0] hover:text-[#FAF8FF] shrink-0"
                        >
                            Clear
                        </button>
                    )}
                </form>

                {/* Trending Search Chips */}
                <div className="flex flex-wrap items-center gap-2">
                    <span className="badge-mono uppercase text-[#A8A2C0] mr-1">Trending Queries:</span>
                    {TRENDING_QUERIES.map((chip) => (
                        <button
                            key={chip.q}
                            type="button"
                            onClick={() => submit(chip.q)}
                            className="px-3 py-1 rounded-full bg-[#211C35] border border-white/10 text-xs text-[#FAF8FF] hover:border-[#FF4D8D]/60 transition-colors"
                        >
                            {chip.label}
                        </button>
                    ))}
                    <button
                        type="button"
                        onClick={() => submit(input)}
                        className="px-3 py-1 rounded-full bg-[#FF4D8D]/20 border border-[#FF4D8D]/40 text-xs text-[#FFB088] font-semibold hover:bg-[#FF4D8D]/30 transition-colors"
                    >
                        Show All Results
                    </button>
                </div>
            </section>

            {/* Results Header + Type Filter */}
            {query && (
                <section className="flex flex-col gap-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <h2 className="display-heading text-3xl text-[#FAF8FF] tracking-wide">
                                Search Results
                            </h2>
                            <span className="px-2.5 py-0.5 rounded-full bg-[#FF4D8D]/20 border border-[#FF4D8D]/40 badge-mono text-[#FF4D8D] tabular-nums">
                                {searching ? "SEARCHING" : `${filtered.length} MATCHES`}
                            </span>
                        </div>

                        <div className="flex items-center gap-1 p-1 rounded-full bg-[#191528] border border-white/10">
                            {([
                                { key: "all", label: "All" },
                                { key: "movie", label: "Movies" },
                                { key: "tv", label: "TV Shows" },
                            ] as const).map((tab) => (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setTypeFilter(tab.key)}
                                    aria-pressed={typeFilter === tab.key}
                                    className={`px-4 py-1.5 rounded-full text-xs transition-colors ${typeFilter === tab.key
                                        ? "bg-[#FF4D8D] text-white font-bold shadow-[0_0_14px_rgba(255,77,141,0.4)]"
                                        : "text-[#A8A2C0] hover:text-[#FAF8FF] font-medium"
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Grid / States */}
                    {searching ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 2xl:grid-cols-6 gap-5">
                            {Array.from({ length: 12 }).map((_, i) => (
                                <div key={i} className="aspect-[2/3] bg-[#211C35] animate-pulse rounded-2xl" />
                            ))}
                        </div>
                    ) : filtered.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 2xl:grid-cols-6 gap-5">
                            {filtered.map((item: any) => (
                                <MovieCard
                                    key={`${item.media_type || "item"}-${item.id}`}
                                    movie={{
                                        ...item,
                                        title: item.title || item.name,
                                        release_date: item.release_date || item.first_air_date,
                                    }}
                                    type={item.media_type || (item.title ? "movie" : "tv")}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-3xl bg-[#191528] border border-white/10 p-12 text-center space-y-4 max-w-lg mx-auto">
                            <div className="w-12 h-12 rounded-xl bg-[#211C35] border border-white/10 flex items-center justify-center mx-auto text-[#A8A2C0]">
                                <Search className="w-6 h-6" />
                            </div>
                            <h2 className="display-heading text-xl text-[#FAF8FF] tracking-wide">No titles found</h2>
                            <p className="text-sm text-[#A8A2C0] leading-relaxed">
                                We couldn&apos;t find anything matching &quot;{query}&quot;. Try checking for typos or searching with different keywords.
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    setInput("")
                                    router.push("/search")
                                }}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FF4D8D] text-white text-xs font-bold shadow-[0_0_14px_rgba(255,77,141,0.4)]"
                            >
                                <X className="w-3.5 h-3.5" />
                                Clear Search
                            </button>
                        </div>
                    )}
                </section>
            )}

            {/* Empty discovery hub (no query) */}
            {!query && (
                <div className="flex flex-col gap-4">
                    <h2 className="display-heading text-2xl text-[#FAF8FF] tracking-wide">
                        Browse Popular Genres
                    </h2>
                    <div className="flex flex-wrap items-center gap-2.5">
                        {POPULAR_GENRES.map((genre) => (
                            <Link
                                key={genre.id}
                                href={`/genres?id=${genre.id}&name=${encodeURIComponent(genre.name)}`}
                                className="px-4 py-2 rounded-full text-xs font-semibold bg-[#191528] hover:bg-[#211C35] border border-white/10 hover:border-[#FF4D8D]/40 text-[#FAF8FF] transition-all"
                            >
                                {genre.name}
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

export default function SearchPage() {
    return (
        <Suspense fallback={<SearchLoading />}>
            <SearchContent />
        </Suspense>
    )
}
