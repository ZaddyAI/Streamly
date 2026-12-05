"use client"

import { useCallback, useEffect, useState } from "react"
import {
    WATCH_HISTORY_EVENT,
    clearWatchHistory,
    getWatchHistory,
    removeWatchHistoryEntry,
    type WatchHistoryEntry,
} from "@/lib/watch-history"

export function useWatchHistory() {
    const [items, setItems] = useState<WatchHistoryEntry[]>([])
    const [loaded, setLoaded] = useState(false)

    const syncFromStorage = useCallback(() => {
        setItems(getWatchHistory())
        setLoaded(true)
    }, [])

    useEffect(() => {
        syncFromStorage()

        const handleUpdate = () => {
            syncFromStorage()
        }

        window.addEventListener("storage", handleUpdate)
        window.addEventListener(WATCH_HISTORY_EVENT, handleUpdate)

        return () => {
            window.removeEventListener("storage", handleUpdate)
            window.removeEventListener(WATCH_HISTORY_EVENT, handleUpdate)
        }
    }, [syncFromStorage])

    const removeEntry = useCallback((key: string) => {
        removeWatchHistoryEntry(key)
    }, [])

    const clearAll = useCallback(() => {
        clearWatchHistory()
    }, [])

    return {
        items,
        loaded,
        removeEntry,
        clearAll,
        count: items.length,
    }
}
