import Link from "next/link"
import { Home, Search, Film, Tv, Compass, ArrowLeft, Sparkles } from "@/components/icons"

const QUICK_LINKS = [
    { href: "/movies", label: "Movies", icon: Film },
    { href: "/tv-shows", label: "TV Shows", icon: Tv },
    { href: "/anime", label: "Anime", icon: Sparkles },
    { href: "/genres", label: "Genres", icon: Compass },
]

export default function NotFound() {
    return (
        <div className="relative min-h-[75vh] flex items-center justify-center py-10 overflow-hidden">
            {/* Ambient Vice glows */}
            <div className="pointer-events-none absolute -top-32 -left-24 w-[26rem] h-[26rem] rounded-full bg-[#FF4D8D]/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-40 -right-24 w-[30rem] h-[30rem] rounded-full bg-[#FFB088]/10 blur-3xl" />
            <div className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 w-[36rem] h-[20rem] rounded-full bg-[#FF4D8D]/[0.07] blur-3xl" />

            {/* Decorative filmstrip edges */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-8 flex items-center justify-between px-4 opacity-40 overflow-hidden" aria-hidden="true">
                {Array.from({ length: 40 }).map((_, i) => (
                    <span key={i} className="w-3.5 h-2 rounded-[3px] bg-[#211C35] border border-white/10 shrink-0" />
                ))}
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 flex items-center justify-between px-4 opacity-40 overflow-hidden" aria-hidden="true">
                {Array.from({ length: 40 }).map((_, i) => (
                    <span key={i} className="w-3.5 h-2 rounded-[3px] bg-[#211C35] border border-white/10 shrink-0" />
                ))}
            </div>

            <div className="relative z-10 w-full max-w-3xl mx-auto text-center flex flex-col items-center gap-7 px-2">
                {/* Mono status badge */}
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full frosted-pill badge-mono text-[#FFB088]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D8D] shadow-[0_0_8px_#FF4D8D] animate-pulse" />
                    Error 404 · Reel Not Found
                </span>

                {/* Giant gradient numeral */}
                <div className="relative select-none leading-none" aria-hidden="true">
                    <span className="display-title text-[120px] sm:text-[180px] xl:text-[220px] leading-[0.8] gradient-rose bg-clip-text text-transparent drop-shadow-[0_0_60px_rgba(255,77,141,0.35)]">
                        404
                    </span>
                    <span className="absolute inset-0 display-title text-[120px] sm:text-[180px] xl:text-[220px] leading-[0.8] text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.12)]">
                        404
                    </span>
                </div>

                {/* Headline + copy */}
                <div className="flex flex-col items-center gap-3">
                    <h1 className="display-title text-3xl sm:text-4xl md:text-5xl text-[#FAF8FF] tracking-tight text-balance">
                        This Reel Went Missing
                    </h1>
                    <p className="text-sm md:text-base text-[#A8A2C0] leading-relaxed max-w-lg text-balance">
                        The page you&apos;re looking for was pulled from the vault, moved to another screening room, or
                        never existed. Let&apos;s get you back to the feature presentation.
                    </p>
                </div>

                {/* Primary actions */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#FF4D8D] to-[#FFB088] hover:from-[#FF6FA6] hover:to-[#FFC9AC] text-white font-bold text-sm shadow-[0_0_24px_rgba(255,77,141,0.4)] hover:shadow-[0_0_32px_rgba(255,77,141,0.6)] transition-all"
                    >
                        <Home className="w-4 h-4" />
                        <span>Back to Home</span>
                    </Link>

                    <Link
                        href="/search"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full frosted-pill border-[#FF4D8D]/40 text-[#FAF8FF] font-semibold text-sm hover:bg-[#FF4D8D]/20 transition-colors"
                    >
                        <Search className="w-4 h-4" />
                        <span>Search Titles</span>
                    </Link>

                    <Link
                        href="/movies"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full frosted-pill text-[#A8A2C0] hover:text-[#FAF8FF] font-semibold text-sm transition-colors"
                    >
                        <Film className="w-4 h-4" />
                        <span>Browse Movies</span>
                    </Link>
                </div>

                {/* Quick doors */}
                <div className="flex flex-col items-center gap-3 pt-2">
                    <span className="badge-mono text-[#A8A2C0]">Or Pick A Screening Room</span>
                    <div className="flex flex-wrap items-center justify-center gap-2.5">
                        {QUICK_LINKS.map((link) => {
                            const Icon = link.icon
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#191528] hover:bg-[#211C35] border border-white/10 hover:border-[#FF4D8D]/40 text-xs font-semibold text-[#FAF8FF] transition-all"
                                >
                                    <Icon className="w-3.5 h-3.5 text-[#FFB088]" />
                                    <span>{link.label}</span>
                                </Link>
                            )
                        })}
                    </div>
                </div>

                {/* Breadcrumb-style escape hatch */}
                <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A8A2C0] hover:text-[#FFB088] transition-colors pt-1"
                >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Return to the lobby</span>
                </Link>
            </div>
        </div>
    )
}
