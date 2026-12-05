"use client"

import Link from "next/link"
import React, { useEffect, useState } from "react"
import {
    StreamlyMark,
    GitForkIcon,
    StarIcon,
    TmdbLogo,
    Github,
} from "@/components/icons"
import { Developer, DeveloperURL } from "@/lib/constants"

function GitHubStats() {
    const [stats, setStats] = useState<{ forks: number | null; stars: number | null }>({ forks: null, stars: null })
    const [loaded, setLoaded] = useState(false)

    useEffect(() => {
        let active = true

        // Counts are fetched with GITHUB_TOKEN during `npm run build` (see
        // scripts/fetch-github-stats.mjs) and written to this static file, so
        // the token never reaches the browser. The pill hides itself if the
        // file is missing or the counts failed to build.
        fetch("/github-stats.json")
            .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`GitHub responded ${r.status}`))))
            .then((data) => {
                if (!active) return
                setStats({
                    forks: typeof data.forks === "number" ? data.forks : null,
                    stars: typeof data.stars === "number" ? data.stars : null,
                })
            })
            .catch(() => { })
            .finally(() => active && setLoaded(true))
        return () => {
            active = false
        }
    }, [])

    if (loaded && stats.forks === null && stats.stars === null) return null

    return (
        <a
            href="https://github.com/ZaddyAI/streamly"
            target="_blank"
            rel="noopener noreferrer"
            title="Star Streamly on GitHub"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#100E1A] px-3 py-1.5 text-[#A8A2C0] transition-all hover:border-[#FF4D8D]/50 hover:text-[#FAF8FF]"
        >
            <Github className="h-3.5 w-3.5" />
            {!loaded ? (
                <span className="h-3 w-10 animate-pulse rounded bg-white/10" />
            ) : (
                <>
                    <span className="inline-flex items-center gap-1 badge-mono">
                        <StarIcon className="h-3 w-3 text-[#FDE047]" />
                        {stats.stars?.toLocaleString()}
                    </span>
                    <span className="inline-flex items-center gap-1 badge-mono">
                        <GitForkIcon className="h-3 w-3" />
                        {stats.forks}
                    </span>
                </>
            )}
        </a>
    )
}

const FOOTER_LINKS = [
    { href: "/movies", label: "Movies" },
    { href: "/tv-shows", label: "TV Shows" },
    { href: "/anime", label: "Anime" },
    { href: "/genres", label: "Genres" },
    { href: "/my-list", label: "My List" },
    { href: "/privacy-policy", label: "Privacy Policy" },
    { href: "/cookies-policy", label: "Cookies" },
]

export function Footer() {
    const year = new Date().getFullYear()

    return (
        <footer className="border-t border-white/10 bg-[#191528]/60 mt-auto">
            {/* Editorial single-row footer (template Discover.html) */}
            <div className="w-full px-6 md:px-10 lg:px-12 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-3">
                        <Link href="/" className="inline-flex items-center gap-2 group">
                            <StreamlyMark size="sm" />
                            <span className="display-heading text-xl text-[#FAF8FF] group-hover:text-[#FFB088] transition-colors">
                                Streamly
                            </span>
                        </Link>
                        <span className="badge-mono px-2.5 py-0.5 rounded-full bg-[#FF4D8D]/15 border border-[#FF4D8D]/30 text-[#FFB088]">
                            100% FREE · NO SIGN-UP
                        </span>
                    </div>
                    <p className="text-xs text-[#A8A2C0]">
                        © {year} Streamly Directory. All rights reserved. · Data by{" "}
                        <a
                            href="https://www.themoviedb.org/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#FFB088] hover:text-white transition-colors"
                        >
                            TMDB
                        </a>
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-[#A8A2C0]">
                    {FOOTER_LINKS.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className="hover:text-[#FAF8FF] transition-colors"
                        >
                            {link.label}
                        </Link>
                    ))}

                    <GitHubStats />

                    <a
                        href="https://www.themoviedb.org/"
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Data and imagery provided by The Movie Database"
                        className="inline-flex items-center justify-center rounded-full border border-white/10 bg-[#100E1A] px-3 py-1.5 opacity-90 transition-all hover:opacity-100 hover:border-[#FF4D8D]/40"
                    >
                        <TmdbLogo className="h-3.5 w-auto" />
                    </a>

                    <a
                        href={DeveloperURL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#FFB088] hover:text-white transition-colors"
                    >
                        {Developer}
                    </a>
                </div>
            </div>

            {/* Slim disclaimer strip */}
            <div className="border-t border-white/[0.06]">
                <div className="w-full px-6 md:px-10 lg:px-12 py-4 text-[11px] leading-relaxed text-[#A8A2C0]/80">
                    <strong className="text-[#FAF8FF] font-medium">Disclaimer:</strong> Streamly does not host, upload, or store any media files on its servers. All video streams are retrieved and embedded from third-party services. We are not responsible for the compliance, copyright, or legality of third-party hosted content.
                </div>
            </div>
        </footer>
    )
}
