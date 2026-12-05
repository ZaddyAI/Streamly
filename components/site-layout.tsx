"use client"

import type React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import {
    Home,
    Film,
    Tv,
    Compass,
    Bookmark,
    Search,
    Menu,
    X,
    Sparkles,
    StreamlyMark,
    StreamlyWordmark,
} from "@/components/icons"
import { searchMulti, getImageUrl } from "@/lib/tmdb"
import type { Movie, TVShow } from "@/lib/tmdb"
import { SafeImage } from "@/components/safe-image"
import { cn } from "@/lib/utils"
import { useWatchlist } from "@/hooks/use-watchlist"
import { Footer } from "@/components/footer"
import { CookieBanner } from "@/components/cookie-banner"

interface NavItem {
    href: string
    label: string
    icon: React.ComponentType<{ className?: string }>
}

const NAV_ITEMS: NavItem[] = [
    { href: "/", label: "Home", icon: Home },
    { href: "/movies", label: "Movies", icon: Film },
    { href: "/tv-shows", label: "TV Shows", icon: Tv },
    { href: "/anime", label: "Anime", icon: Sparkles },
    { href: "/genres", label: "Genres", icon: Compass },
    { href: "/my-list", label: "My List", icon: Bookmark },
]

function BrandLogo({ onNavigate, size = "lg" }: { onNavigate?: () => void; size?: "sm" | "lg" }) {
    return (
        <Link
            href="/"
            className="flex items-center gap-3 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D8D] rounded-xl"
            onClick={onNavigate}
        >
            <StreamlyMark size={size} />
            <StreamlyWordmark size={size} />
        </Link>
    )
}

function SidebarNav({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
    const { count } = useWatchlist()

    return (
        <nav className="flex flex-col gap-2 w-full" aria-label="Primary">
            {NAV_ITEMS.map((item) => {
                const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
                const Icon = item.icon

                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                            "group flex items-center justify-between rounded-full px-4 py-3 text-sm font-bold tracking-wide transition-all duration-200 select-none",
                            active
                                ? "text-white bg-[#FF4D8D] shadow-[0_0_18px_rgba(255,77,141,0.45)]"
                                : "text-[#A8A2C0] hover:text-[#FAF8FF] hover:bg-white/[0.05] border border-white/[0.06]",
                        )}
                    >
                        <div className="flex items-center gap-3">
                            <Icon
                                className={cn(
                                    "w-4 h-4 transition-transform duration-200 group-hover:scale-110",
                                    active ? "text-white" : "text-[#A8A2C0] group-hover:text-[#FAF8FF]",
                                )}
                            />
                            <span>{item.label}</span>
                        </div>

                        {item.href === "/my-list" && count > 0 && (
                            <span
                                className={cn(
                                    "inline-flex items-center justify-center text-[10px] font-bold px-1.5 py-0.5 rounded-full",
                                    active
                                        ? "bg-white/25 text-white"
                                        : "bg-[#FF4D8D]/20 text-[#FFB088] border border-[#FF4D8D]/30",
                                )}
                            >
                                {count}
                            </span>
                        )}
                    </Link>
                )
            })}
        </nav>
    )
}

function SearchBar({ className }: { className?: string }) {
    const router = useRouter()
    const [searchQuery, setSearchQuery] = useState("")
    const [suggestions, setSuggestions] = useState<(Movie | TVShow)[]>([])
    const [showSuggestions, setShowSuggestions] = useState(false)
    const [loading, setLoading] = useState(false)
    const searchRef = useRef<HTMLDivElement>(null)
    useEffect(() => {
        const fetchSuggestions = async () => {
            if (searchQuery.trim().length > 1) {
                setLoading(true)
                try {
                    const results = await searchMulti(searchQuery)
                    setSuggestions(results.slice(0, 5))
                    setShowSuggestions(true)
                } catch (error) {
                    console.error("[streamly] Error fetching suggestions:", error)
                } finally {
                    setLoading(false)
                }
            } else {
                setSuggestions([])
                setShowSuggestions(false)
            }
        }

        const timer = setTimeout(fetchSuggestions, 300)
        return () => clearTimeout(timer)
    }, [searchQuery])

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setShowSuggestions(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (searchQuery.trim()) {
            setShowSuggestions(false)
            router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
        }
    }

    const handleSuggestionClick = (item: Movie | TVShow) => {
        const isTV = "name" in item
        setShowSuggestions(false)
        setSearchQuery("")
        router.push(`/${isTV ? "tv" : "movie"}?id=${item.id}`)
    }

    return (
        <div ref={searchRef} className={cn("relative w-full", className)}>
            <form onSubmit={handleSearchSubmit}>
                <div className="relative flex items-center rounded-full frosted-pill px-3.5 py-2 transition-colors focus-within:border-[#FF4D8D]/70">
                    <Search className="w-4 h-4 text-[#A8A2C0] mr-2 shrink-0" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onFocus={() => searchQuery.trim().length > 1 && setShowSuggestions(true)}
                        placeholder="Search titles..."
                        className="w-full bg-transparent border-0 p-0 text-xs text-[#FAF8FF] placeholder:text-[#A8A2C0] focus:outline-none focus:ring-0"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery("")}
                            className="ml-2 text-[#A8A2C0] hover:text-[#FAF8FF] p-0.5 shrink-0"
                            aria-label="Clear search"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            </form>

            {/* Live Search Suggestions Dropdown */}
            {showSuggestions && (
                <div className="absolute top-full left-0 right-0 mt-2 z-50 rounded-2xl bg-[#191528]/95 backdrop-blur-xl border border-white/[0.08] shadow-[0_20px_40px_rgba(0,0,0,0.8)] overflow-hidden">
                    {loading && (
                        <div className="p-4 text-center text-xs text-[#A8A2C0] animate-pulse">
                            Searching catalog...
                        </div>
                    )}

                    {!loading && suggestions.length > 0 && (
                        <div className="py-1">
                            {suggestions.map((item) => {
                                const isTV = "name" in item
                                const title = (isTV ? item.name : item.title) || "Untitled"
                                const date = isTV ? item.first_air_date : item.release_date
                                const year = date ? new Date(date).getFullYear() : ""

                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => handleSuggestionClick(item)}
                                        className="w-full flex items-center gap-3 p-2.5 hover:bg-[#211C35] transition-colors text-left border-b border-white/[0.04] last:border-b-0 group"
                                    >
                                        <div className="relative w-9 h-12 flex-shrink-0 rounded-lg overflow-hidden bg-[#211C35] border border-white/[0.06]">
                                            <SafeImage
                                                src={item.poster_path ? getImageUrl(item.poster_path, "w500") : "/placeholder.svg"}
                                                fallbackSrc="/placeholder.svg"
                                                alt={title}
                                                fill
                                                className="object-cover group-hover:scale-105 transition-transform"
                                                sizes="36px"
                                            />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs sm:text-sm font-semibold text-[#FAF8FF] truncate group-hover:text-[#FFB088] transition-colors">
                                                {title}
                                            </p>
                                            <div className="flex items-center gap-2 text-[11px] text-[#A8A2C0]">
                                                <span className="uppercase text-[10px] font-bold text-[#FFB088] px-1.5 py-0.2 rounded bg-[#FF4D8D]/10">
                                                    {isTV ? "TV" : "Movie"}
                                                </span>
                                                {year && <span>{year}</span>}
                                            </div>
                                        </div>
                                    </button>
                                )
                            })}

                            <div className="p-2 border-t border-white/[0.04] bg-white/[0.02]">
                                <button
                                    type="button"
                                    onClick={handleSearchSubmit}
                                    className="w-full py-1.5 text-center text-xs font-semibold text-[#FFB088] hover:text-white transition-colors"
                                >
                                    View all results for &ldquo;{searchQuery}&rdquo; →
                                </button>
                            </div>
                        </div>
                    )}

                    {!loading && suggestions.length === 0 && searchQuery.trim().length > 1 && (
                        <div className="p-4 text-center text-xs text-[#A8A2C0]">
                            No matching titles found for &ldquo;{searchQuery}&rdquo;
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

export function SiteLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
    const { count: watchlistCount } = useWatchlist()

    return (
        <div className="min-h-screen flex flex-col bg-[#100E1A] text-[#FAF8FF] overflow-x-hidden">
            {/* Floating Frosted Vice Header (template Discover.html) */}
            <header className="fixed top-3 sm:top-5 inset-x-0 z-50 px-6 pointer-events-none">
                <div className="w-full flex items-center justify-between gap-3">
                    {/* Logo Pill */}
                    <Link
                        href="/"
                        className="pointer-events-auto inline-flex items-center gap-2.5 px-4 py-2 rounded-full frosted-pill shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D8D]"
                    >
                        <StreamlyMark size="sm" />
                        <span className="display-heading text-lg tracking-wide text-[#FAF8FF] group-hover:text-[#FFB088] transition-colors">
                            Streamly
                        </span>
                    </Link>

                    {/* Primary Nav Pill */}
                    <nav
                        aria-label="Primary"
                        className="pointer-events-auto hidden lg:flex items-center gap-1 p-1.5 rounded-full frosted-pill"
                    >
                        {NAV_ITEMS.map((item) => {
                            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
                            const Icon = item.icon

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    aria-current={active ? "page" : undefined}
                                    className={cn(
                                        "relative inline-flex items-center gap-1.5 px-3.5 xl:px-4 py-1.5 rounded-full text-xs font-bold tracking-wide transition-colors",
                                        active
                                            ? "bg-[#FF4D8D] text-white shadow-[0_0_16px_rgba(255,77,141,0.45)]"
                                            : "text-[#A8A2C0] hover:text-[#FAF8FF]",
                                    )}
                                >
                                    <Icon className="w-3.5 h-3.5" />
                                    <span>{item.label}</span>
                                    {item.href === "/my-list" && watchlistCount > 0 && (
                                        <span className="inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-white/20 text-[10px] font-bold">
                                            {watchlistCount}
                                        </span>
                                    )}
                                </Link>
                            )
                        })}
                    </nav>

                    {/* Search + Status Pills */}
                    <div className="pointer-events-auto flex items-center gap-2">
                        <div className="hidden sm:block w-40 xl:w-56">
                            <SearchBar />
                        </div>

                        <span className="hidden xl:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full frosted-pill badge-mono text-[#FFB088]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FF4D8D] shadow-[0_0_8px_#FF4D8D]" />
                            FREE 4K
                        </span>

                        {/* Search icon for extra-small screens */}
                        <Link
                            href="/search"
                            className="sm:hidden p-2 rounded-full frosted-pill text-[#A8A2C0] hover:text-white flex items-center justify-center"
                            aria-label="Search"
                        >
                            <Search className="w-4 h-4" />
                        </Link>

                        {/* Mobile menu toggle (nav pill hidden below lg) */}
                        <button
                            type="button"
                            onClick={() => setMobileDrawerOpen(true)}
                            className="lg:hidden p-2 rounded-full frosted-pill text-[#A8A2C0] hover:text-white"
                            aria-label="Open navigation menu"
                        >
                            <Menu className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </header>

            {/* Mobile Drawer (When Opened) */}
            {mobileDrawerOpen && (
                <div className="lg:hidden fixed inset-0 z-50 flex">
                    <div
                        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
                        onClick={() => setMobileDrawerOpen(false)}
                        aria-hidden="true"
                    />
                    <div className="relative z-50 w-72 max-w-[80vw] bg-[#100E1A]/95 backdrop-blur-2xl border-r border-white/10 p-5 flex flex-col justify-between h-full shadow-2xl rounded-r-3xl animate-in slide-in-from-left duration-200">
                        <div className="space-y-6">
                            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                                <BrandLogo onNavigate={() => setMobileDrawerOpen(false)} />
                                <button
                                    type="button"
                                    onClick={() => setMobileDrawerOpen(false)}
                                    className="p-1.5 rounded-lg text-[#A8A2C0] hover:text-white hover:bg-white/[0.05]"
                                    aria-label="Close menu"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="pt-1">
                                <SearchBar />
                            </div>

                            <SidebarNav pathname={pathname} onNavigate={() => setMobileDrawerOpen(false)} />
                        </div>

                        <div className="pt-4 border-t border-white/[0.08] text-[11px] text-[#A8A2C0] space-y-1">
                            <div className="flex items-center gap-1.5 badge-mono text-[#FDE047]">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#FDE047]" />
                                <span>Free Stream Access</span>
                            </div>
                            <p className="text-[10px] text-[#A8A2C0]/70">No account required</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Application Area */}
            <div className="flex flex-col flex-1 min-h-screen min-w-0">
                {/* Main Content Body (clears the fixed floating header) */}
                <main className="flex-1 w-full px-6 md:px-10 lg:px-12 pt-24 sm:pt-28 pb-20 md:pb-12">
                    {children}
                </main>

                {/* Redesigned Footer (Always at Bottom) */}
                <Footer />
            </div>

            {/* Startup Cookie Acceptance Banner (Bottom Right) */}
            <CookieBanner />

            {/* Mobile Bottom Navigation Bar (Section 8. Mobile requirement) */}
            <nav
                className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#191528]/95 backdrop-blur-xl border-t border-white/[0.08] px-3 py-2 flex items-center justify-around"
                aria-label="Mobile Bottom Navigation"
            >
                {NAV_ITEMS.map((item) => {
                    const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
                    const Icon = item.icon

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex-1 min-w-0 flex flex-col items-center gap-1 py-1 px-1 rounded-xl text-[10px] font-medium transition-colors relative",
                                active ? "text-[#FFB088]" : "text-[#A8A2C0] hover:text-white",
                            )}
                        >
                            <Icon className={cn("w-4 h-4 shrink-0", active && "text-[#FFB088]")} />
                            <span className="truncate max-w-full">{item.label}</span>
                            {item.href === "/my-list" && watchlistCount > 0 && (
                                <span className="absolute top-0 right-1 w-2 h-2 rounded-full bg-[#FF4D8D] ring-2 ring-[#191528]" />
                            )}
                        </Link>
                    )
                })}
            </nav>
        </div>
    )
}
