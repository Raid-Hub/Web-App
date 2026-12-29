"use client"

import { Command as CommandPrimitive } from "cmdk"
import { Loader2, Search } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { HomeRecentlyVisited } from "~/components/home/HomeRecentlyVisited"
import { useTranslations } from "~/components/providers/SiteLanguageProvider"
import { PlayerCommandItem } from "~/components/search/PlayerCommandItem"
import { FULL_CLEARS_RESULT_LIMIT } from "~/components/search/PlayerSearchFullClears"
import {
    useRecentPlayerSearches,
    type RecentPlayerSearch
} from "~/components/search/useRecentPlayerSearches"
import { usePlayerSearch } from "~/hooks/usePlayerSearch"
import search from "~/messages/en/search.json"
import { Command, CommandEmpty, CommandGroup, CommandList } from "~/shad/command"

export function PlayerSearch() {
    const { t } = useTranslations("search", search)
    const { value, setValue, results, isLoading, debouncedQuery } = usePlayerSearch()
    const { recentSearches, rememberPlayer } = useRecentPlayerSearches()
    const [hydrated, setHydrated] = useState(false)
    const router = useRouter()

    useEffect(() => {
        setValue(new URLSearchParams(window.location.search).get("q") ?? "")
        setHydrated(true)
    }, [setValue])

    useEffect(() => {
        if (!hydrated) return
        const url = new URL(window.location.href)
        if (value) url.searchParams.set("q", value)
        else url.searchParams.delete("q")
        window.history.replaceState(window.history.state, "", url)
    }, [hydrated, value])

    const select = (player: Omit<RecentPlayerSearch, "searchDate">) => () => {
        rememberPlayer(player)
        router.push(`/profile/${player.membershipId}`)
    }

    const players = value
        ? [...results.values()].map(player => ({
              player,
              date: player.lastSeen ? new Date(player.lastSeen) : null
          }))
        : hydrated
          ? recentSearches.map(player => ({ player, date: new Date(player.searchDate) }))
          : []

    return (
        <div className="flex w-full max-w-2xl flex-col gap-8">
            <Command shouldFilter={false} className="h-auto gap-3 overflow-visible bg-transparent">
                <div className="bg-panel border-line-strong focus-within:border-ring flex items-center gap-3 border px-4 transition-colors">
                    {isLoading ? (
                        <Loader2 className="text-muted-foreground size-6 shrink-0 animate-spin" />
                    ) : (
                        <Search className="text-muted-foreground size-6 shrink-0" />
                    )}
                    <CommandPrimitive.Input
                        autoFocus
                        aria-label={t("title")}
                        placeholder={t("placeholder")}
                        value={value}
                        onValueChange={setValue}
                        className="placeholder:text-subtle h-16 w-full bg-transparent text-lg outline-hidden"
                    />
                </div>
                <CommandList className="max-h-none">
                    {!isLoading && !!value && value === debouncedQuery && (
                        <CommandEmpty>{t("empty")}</CommandEmpty>
                    )}
                    {!!players.length && (
                        <CommandGroup
                            heading={t(value ? "results" : "recentSearches")}
                            className="bg-panel border-line border p-1">
                            {players.map(({ player, date }, index) => (
                                <PlayerCommandItem
                                    key={player.membershipId}
                                    size="large"
                                    showFullClears={index < FULL_CLEARS_RESULT_LIMIT}
                                    player={player}
                                    date={date}
                                    handleSelect={select(player)}
                                />
                            ))}
                        </CommandGroup>
                    )}
                </CommandList>
            </Command>
            {!value && (
                <div className="flex justify-center">
                    <HomeRecentlyVisited />
                </div>
            )}
        </div>
    )
}
