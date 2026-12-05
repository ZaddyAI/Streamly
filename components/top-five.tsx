import Link from "next/link"
import { SafeImage } from "@/components/safe-image"
import { getImageUrl } from "@/lib/tmdb"
import type { Movie } from "@/lib/tmdb"

interface TopFiveProps {
    movies: Movie[]
}

/**
 * Sculptural Top 5 Trending — giant Barlow Condensed rank numerals
 * tucked behind each poster (template Discover.html).
 */
export function TopFive({ movies }: TopFiveProps) {
    const topFive = (movies || []).slice(0, 5)
    if (topFive.length === 0) return null

    return (
        <section className="flex flex-col gap-6" aria-label="Trending Top 5">
            <div className="flex items-baseline justify-between">
                <div className="flex items-center gap-3">
                    <h2 className="display-heading text-3xl sm:text-4xl text-[#FAF8FF] tracking-wide">
                        Trending Top 5
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FF4D8D]/20 border border-[#FF4D8D]/40 badge-mono text-[#FF4D8D]">
                        HOT
                    </span>
                </div>
                <Link
                    href="/trending"
                    className="text-xs font-semibold text-[#FFB088] hover:underline"
                >
                    View All
                </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 2xl:gap-8">
                {topFive.map((movie, index) => (
                    <Link
                        key={movie.id}
                        href={`/movie?id=${movie.id}`}
                        className="group relative flex items-end pl-6"
                    >
                        {/* Sculptural rank numeral */}
                        <span className="absolute left-0 bottom-0 display-heading text-[88px] 2xl:text-[104px] leading-none text-[#FF4D8D]/30 group-hover:text-[#FF4D8D]/70 transition-colors select-none pointer-events-none">
                            {index + 1}
                        </span>

                        <div className="relative z-10 w-full aspect-[2/3] rounded-2xl overflow-hidden bg-[#191528] border border-white/10 shadow-xl">
                            <SafeImage
                                src={movie.poster_path ? getImageUrl(movie.poster_path, "w500") : "/placeholder.svg"}
                                fallbackSrc="/placeholder.svg"
                                alt={movie.title}
                                fill
                                className="object-cover group-hover:scale-105 transition-transform duration-300"
                                sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 220px"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#100E1A]/95 via-transparent to-transparent" />
                            <div className="absolute bottom-3 inset-x-3 flex items-end justify-between gap-2">
                                <span className="text-xs font-bold text-[#FAF8FF] truncate">
                                    {movie.title}
                                </span>
                                <span className="badge-mono text-[#FDE047] shrink-0 tabular-nums">
                                    {movie.vote_average > 0 ? movie.vote_average.toFixed(1) : "—"}
                                </span>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    )
}
