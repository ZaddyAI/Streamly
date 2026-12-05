// Watch History persistence (localStorage)
// Tracks every watched movie and TV episode (most recent first) separately
// from Continue Watching so users keep a full history log even as they
// advance across episodes or dismiss items from Resume Playback.

import { getContinueWatching } from "@/lib/continue-watching"

export interface WatchHistoryEntry {
    key: string
    id: number
    type: "movie" | "tv"
    title: string
    episodeTitle?: string
    poster_path: string | null
    backdrop_path: string | null
    vote_average?: number
    release_date?: string
    season?: number
    episode?: number
    progress: number // 0 to 100
    currentTime: number // seconds watched
    duration: number // total seconds (0 when unknown)
    watchedAt: number // timestamp of last watch session
}

export type WatchHistoryUpdate = {
    id: number
    type: "movie" | "tv"
    title: string
    episodeTitle?: string
    poster_path?: string | null
    backdrop_path?: string | null
    vote_average?: number
    release_date?: string
    season?: number
    episode?: number
    currentTime?: number
    duration?: number
    progress?: number
}

const STORAGE_KEY = "streamly_watch_history"
export const WATCH_HISTORY_EVENT = "streamly_watch_history_updated"
const MAX_HISTORY_ENTRIES = 50

export function makeHistoryKey(
    type: "movie" | "tv",
    id: number,
    season?: number,
    episode?: number,
): string {
    if (type === "tv" && season && episode) {
        return `${type}-${id}-s${season}-e${episode}`
    }
    return `${type}-${id}`
}

function toFiniteNumber(value: unknown, fallback = 0): number {
    const num = Number(value)
    return Number.isFinite(num) ? num : fallback
}

function clampPercent(value: number): number {
    return Math.min(100, Math.max(0, Math.round(value)))
}

function sanitizeEntry(value: unknown): WatchHistoryEntry | null {
    if (!value || typeof value !== "object") return null
    const raw = value as Record<string, unknown>

    const id = toFiniteNumber(raw.id, 0)
    if (id <= 0) return null

    const type: "movie" | "tv" = raw.type === "tv" ? "tv" : "movie"
    const duration = Math.max(toFiniteNumber(raw.duration), 0)
    let currentTime = Math.max(toFiniteNumber(raw.currentTime), 0)
    if (duration > 0) currentTime = Math.min(currentTime, duration)

    const season =
        type === "tv" && raw.season !== undefined && raw.season !== null
            ? toFiniteNumber(raw.season, 0) || undefined
            : undefined
    const episode =
        type === "tv" && raw.episode !== undefined && raw.episode !== null
            ? toFiniteNumber(raw.episode, 0) || undefined
            : undefined

    const voteAvg = toFiniteNumber(raw.vote_average, 0)

    return {
        key:
            typeof raw.key === "string" && raw.key
                ? raw.key
                : makeHistoryKey(type, id, season, episode),
        id,
        type,
        title: typeof raw.title === "string" && raw.title ? raw.title : "Untitled",
        episodeTitle:
            typeof raw.episodeTitle === "string" && raw.episodeTitle
                ? raw.episodeTitle
                : undefined,
        poster_path: typeof raw.poster_path === "string" ? raw.poster_path : null,
        backdrop_path: typeof raw.backdrop_path === "string" ? raw.backdrop_path : null,
        vote_average: voteAvg > 0 ? voteAvg : undefined,
        release_date:
            typeof raw.release_date === "string" && raw.release_date
                ? raw.release_date
                : undefined,
        season,
        episode,
        progress:
            duration > 0
                ? clampPercent((currentTime / duration) * 100)
                : clampPercent(toFiniteNumber(raw.progress)),
        currentTime,
        duration,
        watchedAt: Math.max(toFiniteNumber(raw.watchedAt), 0),
    }
}

function persist(items: WatchHistoryEntry[]) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
        window.dispatchEvent(new Event(WATCH_HISTORY_EVENT))
    } catch {
        // Ignore quota/serialization failures
    }
}

/**
 * Return stored watch history sorted by most recently watched.
 * If watch history has never been initialized, seeds once from existing
 * Continue Watching entries so prior viewing activity appears immediately.
 */
export function getWatchHistory(): WatchHistoryEntry[] {
    if (typeof window === "undefined") return []
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw === null) {
            const seeded: WatchHistoryEntry[] = getContinueWatching().map((entry) => ({
                key: makeHistoryKey(entry.type, entry.id, entry.season, entry.episode),
                id: entry.id,
                type: entry.type,
                title: entry.title,
                poster_path: entry.poster_path,
                backdrop_path: entry.backdrop_path,
                season: entry.season,
                episode: entry.episode,
                progress: entry.progress,
                currentTime: entry.currentTime,
                duration: entry.duration,
                watchedAt: entry.updatedAt || Date.now(),
            }))
            if (seeded.length > 0) {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
            }
            return seeded
        }

        const parsed = JSON.parse(raw)
        if (!Array.isArray(parsed)) return []

        return parsed
            .map(sanitizeEntry)
            .filter((entry): entry is WatchHistoryEntry => entry !== null)
            .sort((a, b) => b.watchedAt - a.watchedAt)
            .slice(0, MAX_HISTORY_ENTRIES)
    } catch {
        return []
    }
}

/** Record or update a watch history entry for a movie or specific TV episode. */
export function recordWatchHistory(update: WatchHistoryUpdate): void {
    if (typeof window === "undefined") return
    if (!update.id || !update.title) return

    const items = getWatchHistory()
    const key = makeHistoryKey(update.type, update.id, update.season, update.episode)
    const existingIndex = items.findIndex((item) => item.key === key)
    const existing = existingIndex >= 0 ? items[existingIndex] : null

    const updateCurrentTime = Math.max(toFiniteNumber(update.currentTime), 0)
    const updateDuration = Math.max(toFiniteNumber(update.duration), 0)

    const currentTime = existing
        ? Math.max(existing.currentTime, updateCurrentTime)
        : updateCurrentTime
    const duration =
        updateDuration > 0 ? updateDuration : existing?.duration ?? 0
    const clampedTime = duration > 0 ? Math.min(currentTime, duration) : currentTime

    const progress =
        duration > 0
            ? clampPercent((clampedTime / duration) * 100)
            : clampPercent(toFiniteNumber(update.progress, existing?.progress ?? 0))

    const entry: WatchHistoryEntry = {
        key,
        id: update.id,
        type: update.type,
        title: update.title || existing?.title || "Untitled",
        episodeTitle: update.episodeTitle ?? existing?.episodeTitle,
        poster_path: update.poster_path ?? existing?.poster_path ?? null,
        backdrop_path: update.backdrop_path ?? existing?.backdrop_path ?? null,
        vote_average: update.vote_average ?? existing?.vote_average,
        release_date: update.release_date ?? existing?.release_date,
        season: update.type === "tv" ? update.season ?? existing?.season : undefined,
        episode: update.type === "tv" ? update.episode ?? existing?.episode : undefined,
        progress,
        currentTime: clampedTime,
        duration,
        watchedAt: Date.now(),
    }

    const next = items.filter((_, index) => index !== existingIndex)
    next.unshift(entry)
    persist(next.slice(0, MAX_HISTORY_ENTRIES))
}

export function removeWatchHistoryEntry(key: string): void {
    if (typeof window === "undefined") return
    const next = getWatchHistory().filter((item) => item.key !== key)
    persist(next)
}

export function clearWatchHistory(): void {
    if (typeof window === "undefined") return
    persist([])
}

/** Human-readable relative watch timestamp, e.g. "Just now", "2h ago", "Dec 5". */
export function formatWatchedAgo(timestamp: number): string {
    if (!Number.isFinite(timestamp) || timestamp <= 0) return "Recently"
    const diffMs = Math.max(0, Date.now() - timestamp)
    const minutes = Math.floor(diffMs / 60_000)
    if (minutes < 1) return "Just now"
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`
    const days = Math.floor(hours / 24)
    if (days === 1) return "Yesterday"
    if (days < 7) return `${days}d ago`
    return new Date(timestamp).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
    })
}
